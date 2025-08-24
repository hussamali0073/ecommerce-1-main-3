import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { uploadFavicon } from "@/lib/favicon";

export const revalidate = 3600; // 1 hour

// GET endpoint to fetch the current logo URL
export async function GET() {
  try {
    // Fetch both logo and favicon settings in a single query
    const settings = await prisma.setting.findMany({
      where: {
        key: {
          in: ["site_logo", "site_favicon"],
        },
      },
      select: {
        key: true,
        value: true,
      },
    });

    const settingsMap = settings.reduce((acc, setting) => {
      acc[setting.key] = setting.value;
      return acc;
    }, {} as Record<string, string>);

    return NextResponse.json(
      {
        logo: settingsMap["site_logo"] || "/images/logo.png", // Fallback to default logo
        favicon: settingsMap["site_favicon"] || "/favicon.ico", // Fallback to default favicon
      },
      {
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=3600",
        },
      }
    );
  } catch (error) {
    console.error("Error fetching logo:", error);
    return NextResponse.json(
      { error: "Failed to fetch logo settings" },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-cache, no-store, must-revalidate",
        },
      }
    );
  }
}

// PUT endpoint to update the logo
export async function PUT(request: NextRequest) {
  try {
    // Get current user from auth token
    const user = await getCurrentUser();

    // Check if user is authenticated and is an admin
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const { logo } = await request.json();

    if (!logo) {
      return NextResponse.json(
        { error: "Logo URL is required" },
        { status: 400 }
      );
    }

    // Update or create logo setting
    await prisma.setting.upsert({
      where: { key: "site_logo" },
      update: { value: logo },
      create: { key: "site_logo", value: logo },
    });

    // Generate favicon from the logo
    const faviconUrl = await uploadFavicon(logo);

    // Also update the favicon setting
    await prisma.setting.upsert({
      where: { key: "site_favicon" },
      update: { value: faviconUrl },
      create: { key: "site_favicon", value: faviconUrl },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating logo:", error);
    return NextResponse.json(
      { error: "Failed to update logo settings" },
      { status: 500 }
    );
  }
}
