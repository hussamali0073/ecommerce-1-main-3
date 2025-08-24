import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// GET endpoint to fetch language settings
export async function GET() {
  try {
    const settings = await prisma.setting.findMany({
      where: {
        key: {
          in: ["english_enabled", "arabic_enabled", "default_language"],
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

    return NextResponse.json({
      englishEnabled: settingsMap["english_enabled"] === "true" || false,
      arabicEnabled: settingsMap["arabic_enabled"] !== "false",
      defaultLanguage: settingsMap["default_language"] || "ar",
    });
  } catch (error) {
    console.error("Error fetching language settings:", error);
    return NextResponse.json(
      { error: "Failed to fetch language settings" },
      { status: 500 }
    );
  }
}

// PUT endpoint to update language settings
export async function PUT(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json(
        { error: "Unauthorized - Admin access required" },
        { status: 401 }
      );
    }

    const { englishEnabled, arabicEnabled, defaultLanguage } =
      await request.json();

    // Ensure at least one language is enabled
    if (!englishEnabled && !arabicEnabled) {
      return NextResponse.json(
        { error: "At least one language must be enabled" },
        { status: 400 }
      );
    }

    // Ensure default language is enabled
    if (
      (defaultLanguage === "en" && !englishEnabled) ||
      (defaultLanguage === "ar" && !arabicEnabled)
    ) {
      return NextResponse.json(
        { error: "Default language must be enabled" },
        { status: 400 }
      );
    }

    // Update all language settings
    await Promise.all([
      prisma.setting.upsert({
        where: { key: "english_enabled" },
        update: { value: englishEnabled.toString() },
        create: { key: "english_enabled", value: englishEnabled.toString() },
      }),
      prisma.setting.upsert({
        where: { key: "arabic_enabled" },
        update: { value: arabicEnabled.toString() },
        create: { key: "arabic_enabled", value: arabicEnabled.toString() },
      }),
      prisma.setting.upsert({
        where: { key: "default_language" },
        update: { value: defaultLanguage },
        create: { key: "default_language", value: defaultLanguage },
      }),
    ]);

    return NextResponse.json({
      success: true,
      englishEnabled,
      arabicEnabled,
      defaultLanguage,
    });
  } catch (error) {
    console.error("Error updating language settings:", error);
    return NextResponse.json(
      { error: "Failed to update language settings" },
      { status: 500 }
    );
  }
}
