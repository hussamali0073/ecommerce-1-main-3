import { UAParser } from "ua-parser-js";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { cookies } from "next/headers";

function normalizeReferrer(referer: string): string {
  if (!referer) return "";
  try {
    // Try to parse and normalize the URL
    const url = new URL(referer);
    return url.origin;
  } catch (e) {
    // If URL parsing fails, return the original string
    return referer;
  }
}

export async function trackVisit(
  request: Request,
  userId?: string,
  country?: string,
  ip?: string
) {
  const headersList = await headers();
  const userAgent = headersList.get("user-agent") || "";

  // Enhanced referrer detection
  const rawReferer =
    headersList.get("referer") || headersList.get("referrer") || "";
  const secFetchSite = headersList.get("sec-fetch-site") || "";
  const normalizedReferer = normalizeReferrer(rawReferer);

  // Log all potential referrer information for debugging
  console.log("📍 Referrer Debug:", {
    rawReferer,
    normalizedReferer,
    secFetchSite,
  });

  // Get original path from headers if available, otherwise use current URL path
  const originalPath = headersList.get("x-original-path");

  const url = new URL(request.url);
  // Use the original path if available, otherwise fallback to the current path
  const path = originalPath || url.pathname;
  const queryParams = Object.fromEntries(url.searchParams.entries());

  console.log("path", path);

  const isUserVistedBefore = await prisma.visitor.findFirst({
    where: {
      userId,
    },
  });

  // Only track if not a dashboard path
  if (
    path.startsWith("/dashboard") ||
    normalizedReferer.includes("dashboard") ||
    isUserVistedBefore
  ) {
    return;
  }

  // Parse user agent for device details
  const parser = new UAParser(userAgent);
  const browser = parser.getBrowser();
  const os = parser.getOS();
  const device = parser.getDevice();

  // Output debug info
  console.log("[Visit Tracking]", {
    path,
    ip,
    normalizedReferer,
    userAgent:
      userAgent.substring(0, 50) + (userAgent.length > 50 ? "..." : ""),
  });

  // Store visitor data
  try {
    await prisma.visitor.create({
      data: {
        ip: ip.split(",")[0].trim(), // Get first IP if multiple
        userAgent,
        browser: `${browser.name || ""} ${browser.version || ""}`.trim(),
        os: `${os.name || ""} ${os.version || ""}`.trim(),
        device: device.type || "desktop",
        referrer: normalizedReferer,
        path: "home",
        queryParams: queryParams as any,
        userId,
        country,
      },
    });
    console.log(`✅ Visit tracked: ${path}`);
  } catch (error) {
    console.error("Failed to track visitor:", error);
  }
}

export async function getVisitorStats(
  period: "day" | "week" | "month" | "year" = "day"
) {
  let dateFilter: any = {};
  const now = new Date();

  switch (period) {
    case "day":
      dateFilter = { gte: new Date(now.setHours(0, 0, 0, 0)) };
      break;
    case "week":
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - now.getDay());
      weekStart.setHours(0, 0, 0, 0);
      dateFilter = { gte: weekStart };
      break;
    case "month":
      dateFilter = { gte: new Date(now.getFullYear(), now.getMonth(), 1) };
      break;
    case "year":
      dateFilter = { gte: new Date(now.getFullYear(), 0, 1) };
      break;
  }

  // Exclude dashboard visits from all queries
  const whereCondition = {
    visitedAt: dateFilter,
    NOT: {
      path: {
        startsWith: "/dashboard",
      },
    },
  };

  console.log(`Getting visitor stats for period: ${period}`);
  console.log("Date filter:", JSON.stringify(dateFilter));

  try {
    // Force a connection to make sure database is accessible
    await prisma.$connect();

    const [
      totalVisits,
      uniqueVisitors,
      popularPages,
      visitorsByCountry,
      visitorsByBrowser,
    ] = await Promise.all([
      prisma.visitor.count({
        where: whereCondition,
      }),
      prisma.visitor.groupBy({
        by: ["ip"],
        where: whereCondition,
      }),
      prisma.visitor.groupBy({
        by: ["path"],
        where: whereCondition,
        _count: {
          path: true,
        },
        orderBy: {
          _count: {
            path: "desc",
          },
        },
        take: 10,
      }),
      prisma.visitor.groupBy({
        by: ["country"],
        where: {
          ...whereCondition,
          country: {
            not: null,
          },
        },
        _count: {
          country: true,
        },
        orderBy: {
          _count: {
            country: "desc",
          },
        },
      }),
      prisma.visitor.groupBy({
        by: ["browser"],
        where: {
          ...whereCondition,
          browser: {
            not: null,
          },
        },
        _count: {
          browser: true,
        },
        orderBy: {
          _count: {
            browser: "desc",
          },
        },
      }),
    ]);

    console.log(
      `Stats retrieved: ${totalVisits} visits, ${uniqueVisitors.length} unique visitors, ${popularPages.length} popular pages, ${visitorsByCountry.length} countries, ${visitorsByBrowser.length} browsers`
    );

    // Combine browsers by name (ignore version)
    const browserCounts: Record<string, number> = {};
    for (const browser of visitorsByBrowser) {
      // Take only the first word (browser name) before the first space
      const name = browser.browser?.split(" ")[0] || "Unknown";
      browserCounts[name] = (browserCounts[name] || 0) + browser._count.browser;
    }
    const combinedVisitorsByBrowser = Object.entries(browserCounts).map(
      ([name, visits]) => ({ name, visits })
    );

    return {
      totalVisits,
      uniqueVisitors: uniqueVisitors.length,
      popularPages,
      visitorsByCountry: visitorsByCountry.map((country) => ({
        name: country.country || "Unknown",
        visits: country._count.country,
      })),
      visitorsByBrowser: combinedVisitorsByBrowser,
    };
  } catch (error) {
    console.error("Error in getVisitorStats:", error);
    throw new Error(
      `Database error: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  } finally {
    // Best practice to disconnect after operations
    try {
      await prisma.$disconnect();
    } catch (e) {
      console.error("Error disconnecting from database:", e);
    }
  }
}
