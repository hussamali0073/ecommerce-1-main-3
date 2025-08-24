import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// Define country codes directly in the API route
const countryCodes = [
  {
    name: "Kuwait",
    code: "KW",
    flag: "🇰🇼",
    phoneCode: "965",
    maxLength: 8,
  },
  {
    name: "UAE",
    code: "AE",
    flag: "🇦🇪",
    phoneCode: "971",
    maxLength: 9,
  },
  {
    name: "Qatar",
    code: "QA",
    flag: "🇶🇦",
    phoneCode: "974",
    maxLength: 8,
  },
  {
    name: "Saudi Arabia",
    code: "SA",
    flag: "🇸🇦",
    phoneCode: "966",
    maxLength: 9,
  },
  {
    name: "Oman",
    code: "OM",
    flag: "🇴🇲",
    phoneCode: "968",
    maxLength: 8,
  },
];

// GET endpoint to fetch all country codes and their status
export async function GET() {
  try {
    // Get all country code settings
    const countryCodeSettings = await prisma.setting.findMany({
      where: {
        key: {
          startsWith: "country_code_",
        },
      },
      select: {
        key: true,
        value: true,
      },
    });

    // Create a map of country code settings
    const countryCodeMap = countryCodeSettings.reduce((acc, setting) => {
      const countryCode = setting.key.replace("country_code_", "");
      acc[countryCode] = setting.value === "true";
      return acc;
    }, {} as Record<string, boolean>);

    // Map country codes with their active status
    const countryCodesWithStatus = countryCodes.map((country) => ({
      ...country,
      isActive: countryCodeMap[country.code] ?? true, // Default to true if not set
    }));

    return NextResponse.json({ countryCodes: countryCodesWithStatus });
  } catch (error) {
    console.error("Error fetching country codes:", error);
    return NextResponse.json(
      { error: "Failed to fetch country code settings" },
      { status: 500 }
    );
  }
}

// PUT endpoint to update country code statuses
export async function PUT(request: NextRequest) {
  try {
    // Get current user from auth token
    const user = await getCurrentUser();

    // Check if user is authenticated and is an admin
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const { countryCodes: updatedCountryCodes } = await request.json();

    if (!Array.isArray(updatedCountryCodes)) {
      return NextResponse.json(
        { error: "Country codes array is required" },
        { status: 400 }
      );
    }

    // Update each country code's status in the database
    for (const country of updatedCountryCodes) {
      await prisma.setting.upsert({
        where: { key: `country_code_${country.code}` },
        update: { value: country.isActive ? "true" : "false" },
        create: {
          key: `country_code_${country.code}`,
          value: country.isActive ? "true" : "false",
        },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating country codes:", error);
    return NextResponse.json(
      { error: "Failed to update country code settings" },
      { status: 500 }
    );
  }
}
