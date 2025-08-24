export interface GeolocationData {
  ipAddress: string;
  countryName: string;
  countryCode: string;
  cityName?: string;
  regionName?: string;
  latitude?: number;
  longitude?: number;
}

export interface GeolocationOptions {
  maxRetries?: number;
  retryDelay?: number;
  timeout?: number;
}

// Default fallback data
const DEFAULT_FALLBACK: GeolocationData = {
  ipAddress: "Unknown",
  countryName: "Unknown",
  countryCode: "XX",
  cityName: "Unknown",
  regionName: "Unknown",
  latitude: 0,
  longitude: 0,
};

class GeolocationError extends Error {
  constructor(message: string, public readonly isRateLimit: boolean = false) {
    super(message);
    this.name = "GeolocationError";
  }
}

export async function getGeolocation(
  options: GeolocationOptions = {}
): Promise<GeolocationData> {
  const { maxRetries = 3, retryDelay = 1000, timeout = 10000 } = options;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);

      const response = await fetch("/api/geolocation", {
        signal: controller.signal,
        headers: {
          "Cache-Control": "no-cache",
        },
      });

      clearTimeout(timeoutId);

      if (response.status === 429) {
        throw new GeolocationError("Rate limit exceeded", true);
      }

      if (!response.ok) {
        throw new GeolocationError(
          `HTTP ${response.status}: ${response.statusText}`
        );
      }

      const data = await response.json();

      // Validate the response has required fields
      if (!data.ipAddress || !data.countryName) {
        throw new GeolocationError("Invalid response format");
      }

      return data as GeolocationData;
    } catch (error) {
      console.warn(`Geolocation attempt ${attempt + 1} failed:`, error);

      // If it's the last attempt, return fallback data
      if (attempt === maxRetries) {
        console.error("All geolocation attempts failed, using fallback data");
        return DEFAULT_FALLBACK;
      }

      // If it's a rate limit error, wait longer before retrying
      const delay =
        error instanceof GeolocationError && error.isRateLimit
          ? retryDelay * 3
          : retryDelay * Math.pow(2, attempt); // Exponential backoff

      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  // This should never be reached, but just in case
  return DEFAULT_FALLBACK;
}

// Cached version for better performance
let cachedData: GeolocationData | null = null;
let cacheTimestamp = 0;
const CACHE_DURATION = 1000 * 60 * 60; // 1 hour

export async function getCachedGeolocation(
  options: GeolocationOptions = {}
): Promise<GeolocationData> {
  const now = Date.now();

  // Return cached data if it's still valid
  if (cachedData && now - cacheTimestamp < CACHE_DURATION) {
    return cachedData;
  }

  // Fetch new data
  const data = await getGeolocation(options);

  // Cache the result
  cachedData = data;
  cacheTimestamp = now;

  return data;
}

// Helper to get just the IP address quickly
export async function getCurrentIP(): Promise<string> {
  try {
    const data = await getCachedGeolocation({ timeout: 5000 });
    return data.ipAddress;
  } catch (error) {
    console.error("Error getting IP:", error);
    return "Unknown";
  }
}
