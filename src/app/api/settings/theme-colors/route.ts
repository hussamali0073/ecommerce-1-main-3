import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getThemeColors } from "@/lib/getThemeColors";

export const revalidate = 300; // 5 minutes

// GET endpoint to fetch theme colors
export async function GET() {
  try {
    // Use the shared getThemeColors function
    const themeColors = await getThemeColors();

    return NextResponse.json(themeColors);
  } catch (error) {
    console.error("Error fetching theme colors:", error);
    return NextResponse.json(
      { error: "Failed to fetch theme color settings" },
      { status: 500 }
    );
  }
}

// PUT endpoint to update theme colors
export async function PUT(request: NextRequest) {
  try {
    // Get current user from auth token
    const user = await getCurrentUser();

    // Check if user is authenticated and is an admin
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const { main, primary, light } = await request.json();

    if (!main && !primary && !light) {
      return NextResponse.json(
        { error: "At least one color is required" },
        { status: 400 }
      );
    }

    // Update main color if provided
    if (main) {
      await prisma.setting.upsert({
        where: { key: "theme_main_color" },
        update: { value: main },
        create: { key: "theme_main_color", value: main },
      });
    }

    // Update primary color if provided
    if (primary) {
      await prisma.setting.upsert({
        where: { key: "theme_primary_color" },
        update: { value: primary },
        create: { key: "theme_primary_color", value: primary },
      });
    }

    // Update light color if provided
    if (light) {
      await prisma.setting.upsert({
        where: { key: "theme_light_color" },
        update: { value: light },
        create: { key: "theme_light_color", value: light },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating theme colors:", error);
    return NextResponse.json(
      { error: "Failed to update theme color settings" },
      { status: 500 }
    );
  }
}
