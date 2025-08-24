import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const revalidate = 300; // 5 minutes

// Define currencies directly in the API route
const currencies = [
  { code: "kd", name: "Kuwaiti Dinar", symbol: "د.ك" },
  { code: "usd", name: "US Dollar", symbol: "$" },
  { code: "eur", name: "Euro", symbol: "€" },
  { code: "gbp", name: "British Pound", symbol: "£" },
  { code: "aed", name: "UAE Dirham", symbol: "د.إ" },
  { code: "qar", name: "Qatari Riyal", symbol: "ر.ق" },
  { code: "sar", name: "Saudi Riyal", symbol: "ر.س" },
  { code: "bhd", name: "Bahraini Dinar", symbol: "د.ب" },
  { code: "omr", name: "Omani Rial", symbol: "ر.ع" },
];

// GET endpoint to fetch all currencies and their status
export async function GET() {
  try {
    // Get all currency settings
    const currencySettings = await prisma.setting.findMany({
      where: {
        key: {
          startsWith: "currency_",
        },
      },
      select: {
        key: true,
        value: true,
      },
    });

    // Create a map of currency settings
    const currencyMap = currencySettings.reduce((acc, setting) => {
      const currencyCode = setting.key.replace("currency_", "");
      acc[currencyCode] = setting.value === "true";
      return acc;
    }, {} as Record<string, boolean>);

    // Map currencies with their active status
    const currenciesWithStatus = currencies.map((currency) => ({
      ...currency,
      isActive: currencyMap[currency.code] ?? true, // Default to true if not set
    }));

    return NextResponse.json(
      { currencies: currenciesWithStatus },
      {
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=300",
        },
      }
    );
  } catch (error) {
    console.error("Error fetching currencies:", error);
    return NextResponse.json(
      { error: "Failed to fetch currency settings" },
      { status: 500 }
    );
  }
}

// PUT endpoint to update currency statuses
export async function PUT(request: NextRequest) {
  try {
    // Get current user from auth token
    const user = await getCurrentUser();

    // Check if user is authenticated and is an admin
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const { currencies: updatedCurrencies } = await request.json();

    if (!Array.isArray(updatedCurrencies)) {
      return NextResponse.json(
        { error: "Currencies array is required" },
        { status: 400 }
      );
    }

    // Update each currency's status in the database
    for (const currency of updatedCurrencies) {
      await prisma.setting.upsert({
        where: { key: `currency_${currency.code}` },
        update: { value: currency.isActive ? "true" : "false" },
        create: {
          key: `currency_${currency.code}`,
          value: currency.isActive ? "true" : "false",
        },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating currencies:", error);
    return NextResponse.json(
      { error: "Failed to update currency settings" },
      { status: 500 }
    );
  }
}
