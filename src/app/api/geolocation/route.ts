import { NextRequest, NextResponse } from "next/server";

// API keys from environment variables
const IPGEOLOCATION_API_KEY = process.env.IPGEOLOCATION_API_KEY;
const IPIFY_API_KEY = process.env.IPIFY_API_KEY;
// Add more as needed
const USE_MOCK = process.env.NODE_ENV === "development";

// In-memory cache for IP data (in production, use Redis or database)
const ipCache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL = 1000 * 60 * 60; // 1 hour cache

// Rate limiting per IP
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW = 1000 * 60; // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 10; // Max 10 requests per minute per IP

// List of geolocation services, ordered by preference
const geoLocationServices = [
  {
    name: "ipgeolocation",
    url: (ip: string) =>
      `https://api.ipgeolocation.io/ipgeo?apiKey=${IPGEOLOCATION_API_KEY}&ip=${ip}`,
    transform: (data: any) => ({
      ipAddress: data.ip,
      countryName: data.country_name,
      countryCode: data.country_code2,
      cityName: data.city,
      regionName: data.state_prov,
      latitude: parseFloat(data.latitude),
      longitude: parseFloat(data.longitude),
    }),
    isEnabled: () => !!IPGEOLOCATION_API_KEY,
    isQuotaError: (data: any) =>
      data.message && data.message.toLowerCase().includes("quota"),
  },
  {
    name: "ipify",
    url: (ip: string) =>
      `https://geo.ipify.org/api/v2/country,city?apiKey=${IPIFY_API_KEY}&ip=${ip}`,
    transform: (data: any) => ({
      ipAddress: data.ip,
      countryName: data.location?.country,
      countryCode: data.location?.country,
      cityName: data.location?.city,
      regionName: data.location?.region,
      latitude: data.location?.lat,
      longitude: data.location?.lng,
    }),
    isEnabled: () => !!IPIFY_API_KEY,
    isQuotaError: (data: any) =>
      data.code === 402 ||
      (data.messages &&
        data.messages.some((m: string) => m.toLowerCase().includes("quota"))),
  },
  {
    name: "ipapi",
    url: (ip: string) => `http://ip-api.com/json/${ip}`,
    transform: (data: any) => ({
      ipAddress: data.query,
      countryName: data.country,
      countryCode: data.countryCode,
      cityName: data.city,
      regionName: data.regionName,
      latitude: data.lat,
      longitude: data.lon,
    }),
    isEnabled: () => true,
    isQuotaError: (data: any) =>
      data.message && data.message.toLowerCase().includes("limit reached"),
  },
  {
    name: "freeipapi",
    url: (_ip: string) => `https://freeipapi.com/api/json`, // Doesn't support custom IP
    transform: (data: any) => ({
      ipAddress: data.ipAddress,
      countryName: data.countryName,
      countryCode: data.countryCode,
      cityName: data.cityName,
      regionName: data.regionName,
      latitude: data.latitude,
      longitude: data.longitude,
    }),
    isEnabled: () => true,
    isQuotaError: (data: any) => false, // No quota error handling for this free API
  },
];

function getClientIP(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const real = request.headers.get("x-real-ip");
  const cfConnectingIp = request.headers.get("cf-connecting-ip");
  const xClientIp = request.headers.get("x-client-ip");
  const xForwardedFor = request.headers.get("x-forwarded-for");
  let ip =
    cfConnectingIp ||
    real ||
    xClientIp ||
    (forwarded && forwarded.split(",")[0]) ||
    (xForwardedFor && xForwardedFor.split(",")[0]) ||
    "127.0.0.1";
  ip = ip.split(":")[0].trim();
  return ip;
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const rateLimitData = rateLimitMap.get(ip);
  if (!rateLimitData) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return false;
  }
  if (now > rateLimitData.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return false;
  }
  if (rateLimitData.count >= RATE_LIMIT_MAX_REQUESTS) {
    return true;
  }
  rateLimitData.count++;
  return false;
}

async function fetchWithTimeout(url: string, timeout = 10000): Promise<any> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; GeolocationService/1.0)",
      },
    });
    clearTimeout(timeoutId);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

async function getGeolocationWithFallback(ip?: string): Promise<any> {
  // if (USE_MOCK || ip === "127.0.0.1" || ip === "::1") {
  //   // Return mock data for local/dev
  //   return {
  //     ipAddress: ip || "127.0.0.1",
  //     countryName: "Kuwait",
  //     countryCode: "KW",
  //     cityName: "Kuwait City",
  //     regionName: "Al Asimah",
  //     latitude: 29.3759,
  //     longitude: 47.9774,
  //     mock: true,
  //   };
  // }
  const errors: string[] = [];
  for (let i = 0; i < geoLocationServices.length; i++) {
    const service = geoLocationServices[i];
    if (!service.isEnabled()) continue;
    try {
      const url = service.url(ip || "");
      const data = await fetchWithTimeout(url, 8000);
      // Check for quota/credit errors
      if (service.isQuotaError(data)) {
        errors.push(`${service.name}: quota/credit error`);
        continue;
      }
      // Transform and validate
      let transformedData;
      try {
        transformedData = service.transform(data);
      } catch (transformError) {
        throw new Error(
          `Data transformation failed: ${
            transformError instanceof Error
              ? transformError.message
              : String(transformError)
          }`
        );
      }
      if (
        !transformedData.ipAddress ||
        transformedData.ipAddress === "undefined" ||
        !transformedData.countryName ||
        transformedData.countryName === "undefined"
      ) {
        throw new Error("Invalid or missing required data in response");
      }
      return transformedData;
    } catch (error) {
      const errorMsg = `${service.name}: ${
        error instanceof Error ? error.message : String(error)
      }`;
      errors.push(errorMsg);
      continue;
    }
  }
  throw new Error(
    `All ${
      geoLocationServices.length
    } geolocation services failed: ${errors.join(", ")}`
  );
}

export async function GET(request: NextRequest) {
  try {
    const ip = getClientIP(request);
    const searchParams = request.nextUrl.searchParams;
    const targetIP = searchParams.get("ip") || ip;
    if (isRateLimited(ip)) {
      return NextResponse.json(
        {
          error: "Rate limit exceeded. Please try again later.",
          ipAddress: targetIP,
          countryName: "Unknown",
          countryCode: "XX",
        },
        {
          status: 429,
          headers: {
            "Cache-Control": "public, max-age=60",
          },
        }
      );
    }
    const cached = ipCache.get(targetIP);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      return NextResponse.json(cached.data, {
        headers: {
          "Cache-Control": "public, max-age=3600",
          "X-Cache": "HIT",
        },
      });
    }
    const geoData = await getGeolocationWithFallback(targetIP);
    ipCache.set(targetIP, {
      data: geoData,
      timestamp: Date.now(),
    });
    return NextResponse.json(geoData, {
      headers: {
        "Cache-Control": "public, max-age=3600",
        "X-Cache": "MISS",
      },
    });
  } catch (error) {
    console.error("Geolocation API error:", error);
    const fallbackData = {
      ipAddress: getClientIP(request),
      countryName: "Unknown",
      countryCode: "XX",
      cityName: "Unknown",
      regionName: "Unknown",
      latitude: 0,
      longitude: 0,
      error: error instanceof Error ? error.message : String(error),
    };
    return NextResponse.json(fallbackData, {
      status: 200,
      headers: {
        "Cache-Control": "public, max-age=300",
        "X-Cache": "FALLBACK",
      },
    });
  }
}

// To use this route, set API keys in your .env file as needed:
// IPGEOLOCATION_API_KEY=your_key_here
// IPIFY_API_KEY=your_key_here
