import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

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

// GET endpoint to fetch all settings and translations in a single request
export async function GET() {
  try {
    // Fetch all settings and translations in parallel for better performance
    const [settings, translations] = await Promise.all([
      prisma.setting.findMany({
        select: {
          key: true,
          value: true,
        },
      }),
      prisma.translation.findMany({
        where: { isActive: true },
        select: {
          arabicText: true,
          englishText: true,
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    // Map settings to an object for easy access
    const settingsMap = settings.reduce((acc, setting) => {
      acc[setting.key] = setting.value;
      return acc;
    }, {} as Record<string, string>);

    // Map currency settings
    const currencyMap = settings
      .filter((setting) => setting.key.startsWith("currency_"))
      .reduce((acc, setting) => {
        const currencyCode = setting.key.replace("currency_", "");
        acc[currencyCode] = setting.value === "true";
        return acc;
      }, {} as Record<string, boolean>);

    // Map currencies with their active status
    const currenciesWithStatus = currencies.map((currency) => ({
      ...currency,
      isActive: currencyMap[currency.code] ?? true, // Default to true if not set
    }));

    // Map translations to a lookup object
    const translationsMap = translations.reduce((acc, translation) => {
      acc[translation.arabicText] = translation.englishText;
      return acc;
    }, {} as Record<string, string>);

    return NextResponse.json(
      {
        // Site Info
        siteInfo: {
          siteName: settingsMap["site_name"] || "Bayt Alkuwait",
          contactEmail: settingsMap["contact_email"] || "info@baytalkuwait.com",
          siteNameArabic: settingsMap["site_name_arabic"] || "بيت الكويت",
          excludeSaudi: settingsMap["exclude_saudi"] === "true" || false,
          siteDescription: settingsMap["site_description"] || "",
          cashOrCard: settingsMap["cash_or_card"] === "true" || false,
          productsCart: settingsMap["products_cart"] === "true" || false,
          sameDayDelivery: settingsMap["same_day_delivery"] || "",
          sameDayDeliveryOn:
            settingsMap["same_day_delivery_on"] === "true" || false,
          sleepingTime: settingsMap["sleeping_time"] === "true" || false,
          banner: settingsMap["banner"] || "",
          contactPhone: settingsMap["contact_phone"] || "",
          logo: settingsMap["site_logo"] || "/images/logo.png",
          favicon: settingsMap["site_favicon"] || "/favicon.ico",
        },

        // Language Settings
        language: {
          englishEnabled: settingsMap["english_enabled"] === "true" || false,
          arabicEnabled: settingsMap["arabic_enabled"] !== "false",
          defaultLanguage: settingsMap["default_language"] || "ar",
        },

        // Payment Methods
        paymentMethods: {
          knet: settingsMap["payment_method_knet"] === "true",
          visa: settingsMap["payment_method_visa"] === "true",
          knetFull: settingsMap["payment_method_knet_full"] === "true",
          visaFull: settingsMap["payment_method_visa_full"] === "true",
          otp46: settingsMap["payment_method_otp46"] === "true",
        },

        // Currencies
        currencies: currenciesWithStatus,

        // Translations
        translations: translationsMap,
      },
      {
        headers: {
          "Content-Type": "application/json",
          "Cache-Control":
            "public, s-maxage=300, stale-while-revalidate=3600, max-age=60",
          ETag: `"settings-${Date.now()}"`,
        },
      }
    );
  } catch (error) {
    console.error("Error fetching settings:", error);
    return NextResponse.json(
      { error: "Failed to fetch settings" },
      { status: 500 }
    );
  }
}
