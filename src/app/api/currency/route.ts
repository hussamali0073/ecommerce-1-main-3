import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const revalidate = 5000; // 5 minutes

// Helper function to check if we need to fetch new rates
const shouldFetchNewRates = async (): Promise<boolean> => {
  try {
    const lastFetchSetting = await prisma.setting.findUnique({
      where: { key: "exchange_rates_date" },
    });

    if (!lastFetchSetting) return true;

    const lastFetchDate = lastFetchSetting.value;
    const today = new Date().toISOString().split("T")[0]; // Get YYYY-MM-DD format

    return lastFetchDate !== today;
  } catch (error) {
    console.error("Error checking exchange rates date:", error);
    return true; // Default to fetching new rates on error
  }
};

// Helper function to save exchange rates to database
const saveExchangeRates = async (rates: any, date: string) => {
  try {
    await Promise.all([
      prisma.setting.upsert({
        where: { key: "exchange_rates_data" },
        update: { value: JSON.stringify(rates) },
        create: { key: "exchange_rates_data", value: JSON.stringify(rates) },
      }),
      prisma.setting.upsert({
        where: { key: "exchange_rates_date" },
        update: { value: date },
        create: { key: "exchange_rates_date", value: date },
      }),
    ]);
  } catch (error) {
    console.error("Error saving exchange rates:", error);
    throw error;
  }
};

// Helper function to get stored exchange rates
const getStoredExchangeRates = async () => {
  try {
    const ratesSetting = await prisma.setting.findUnique({
      where: { key: "exchange_rates_data" },
    });

    if (!ratesSetting) return null;

    return JSON.parse(ratesSetting.value);
  } catch (error) {
    console.error("Error getting stored exchange rates:", error);
    return null;
  }
};

// Exchange rates with KWD as base currency
const fetchExchangeRatesFromAPI = async () => {
  const response = await fetch(
    "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/kwd.json"
  );
  const data = await response.json();
  return data;
};

export async function GET(request: NextRequest) {
  try {
    const today = new Date().toISOString().split("T")[0]; // Get YYYY-MM-DD format
    let exchangeRates;
    let ratesDate;

    // Check if we need to fetch new rates
    if (await shouldFetchNewRates()) {
      console.log("Fetching new exchange rates from API...");

      // Fetch new rates from API
      const apiData = await fetchExchangeRatesFromAPI();
      exchangeRates = apiData.kwd;
      ratesDate = apiData.date || today;

      // Save to database
      await saveExchangeRates(exchangeRates, today);
    } else {
      console.log("Using stored exchange rates...");

      // Get stored rates
      exchangeRates = await getStoredExchangeRates();
      ratesDate = today;

      // If stored rates are null, fetch from API as fallback
      if (!exchangeRates) {
        console.log("No stored rates found, fetching from API...");
        const apiData = await fetchExchangeRatesFromAPI();
        exchangeRates = apiData.kwd;
        ratesDate = apiData.date || today;
        await saveExchangeRates(exchangeRates, today);
      }
    }

    // Always return KWD-based exchange rates since our prices are in KWD
    return NextResponse.json(
      {
        base: "KWD",
        rates: exchangeRates,
        date: ratesDate,
        timestamp: new Date().toISOString(),
      },
      {
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "public, s-maxage=5000, stale-while-revalidate=5000",
        },
      }
    );
  } catch (error) {
    console.error("Error fetching exchange rates:", error);

    // Try to return stored rates as fallback
    try {
      const storedRates = await getStoredExchangeRates();
      if (storedRates) {
        console.log("Returning stored rates as fallback...");
        return NextResponse.json(
          {
            base: "KWD",
            rates: storedRates,
            date: new Date().toISOString().split("T")[0],
            timestamp: new Date().toISOString(),
            fallback: true,
          },
          {
            headers: {
              "Content-Type": "application/json",
              "Cache-Control":
                "public, s-maxage=300, stale-while-revalidate=300",
            },
          }
        );
      }
    } catch (fallbackError) {
      console.error("Error getting fallback rates:", fallbackError);
    }

    return NextResponse.json(
      { error: "Failed to fetch exchange rates", message: error },
      { status: 500 }
    );
  }
}
