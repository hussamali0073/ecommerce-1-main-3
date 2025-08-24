import { prisma } from "@/lib/prisma";

export type SiteInfo = {
  siteName: string;
  contactEmail: string;
  siteNameArabic: string;
  excludeSaudi: boolean;
  siteDescription: string;
  cashOrCard: boolean;
  productsCart: boolean;
  sameDayDelivery: string;
  sameDayDeliveryOn: boolean;
  logo?: string;
  favicon?: string;
};

export async function getSiteData(): Promise<SiteInfo> {
  try {
    // Fetch all relevant settings in a single query
    const settings = await prisma.setting.findMany({
      where: {
        key: {
          in: [
            "site_name",
            "contact_email",
            "site_name_arabic",
            "exclude_saudi",
            "site_description",
            "cash_or_card",
            "products_cart",
            "same_day_delivery",
            "same_day_delivery_on",
            "site_logo",
            "site_favicon",
          ],
        },
      },
    });

    // Map settings to an object for easy access
    const settingsMap = settings.reduce((acc, setting) => {
      acc[setting.key] = setting.value;
      return acc;
    }, {} as Record<string, string>);

    return {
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
      logo: settingsMap["site_logo"] || "/images/logo.png",
      favicon: settingsMap["site_favicon"] || "/favicon.ico",
    };
  } catch (error) {
    console.error("Error fetching site data:", error);
    // Return defaults on error
    return {
      siteName: "Bayt Alkuwait",
      contactEmail: "info@baytalkuwait.com",
      siteNameArabic: "بيت الكويت",
      excludeSaudi: false,
      siteDescription: "",
      cashOrCard: false,
      productsCart: false,
      sameDayDelivery: "",
      sameDayDeliveryOn: false,
      logo: "/images/logo.png",
      favicon: "/favicon.ico",
    };
  }
}
