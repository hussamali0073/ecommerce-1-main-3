import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const revalidate = 300; // 5 minutes

// GET endpoint to fetch the current site info
export async function GET() {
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
            "sleeping_time",
            "banner",
            "contact_phone",
          ],
        },
      },
      select: {
        key: true,
        value: true,
      },
    });

    // Map settings to an object for easy access
    const settingsMap = settings.reduce((acc, setting) => {
      acc[setting.key] = setting.value;
      return acc;
    }, {} as Record<string, string>);

    return NextResponse.json(
      {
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
      },
      {
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=300",
        },
      }
    );
  } catch (error) {
    console.error("Error fetching site info:", error);
    return NextResponse.json(
      { error: "Failed to fetch site info settings" },
      { status: 500 }
    );
  }
}

// PUT endpoint to update the site info
export async function PUT(request: NextRequest) {
  try {
    // Get current user from auth token
    const user = await getCurrentUser();

    // Check if user is authenticated and is an admin
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const {
      siteName,
      contactEmail,
      siteNameArabic,
      excludeSaudi,
      siteDescription,
      cashOrCard,
      productsCart,
      sameDayDelivery,
      sameDayDeliveryOn,
      sleepingTime,
      banner,
      contactPhone,
    } = await request.json();

    if (
      !siteName &&
      !contactEmail &&
      !siteNameArabic &&
      !excludeSaudi &&
      !siteDescription &&
      !cashOrCard &&
      !productsCart &&
      !sameDayDelivery &&
      !sameDayDeliveryOn &&
      !sleepingTime &&
      !banner &&
      !contactPhone
    ) {
      return NextResponse.json(
        { error: "At least one setting is required" },
        { status: 400 }
      );
    }

    // Update site name if provided
    if (siteName) {
      await prisma.setting.upsert({
        where: { key: "site_name" },
        update: { value: siteName },
        create: { key: "site_name", value: siteName },
      });
    }

    // Update contact email if provided
    if (contactEmail) {
      await prisma.setting.upsert({
        where: { key: "contact_email" },
        update: { value: contactEmail },
        create: { key: "contact_email", value: contactEmail },
      });
    }

    if (siteNameArabic) {
      await prisma.setting.upsert({
        where: { key: "site_name_arabic" },
        update: { value: siteNameArabic },
        create: { key: "site_name_arabic", value: siteNameArabic },
      });
    }

    if (excludeSaudi !== undefined) {
      await prisma.setting.upsert({
        where: { key: "exclude_saudi" },
        update: { value: excludeSaudi ? "true" : "false" },
        create: {
          key: "exclude_saudi",
          value: excludeSaudi ? "true" : "false",
        },
      });
    }

    if (siteDescription) {
      await prisma.setting.upsert({
        where: { key: "site_description" },
        update: { value: siteDescription },
        create: { key: "site_description", value: siteDescription },
      });
    }

    if (cashOrCard !== undefined) {
      await prisma.setting.upsert({
        where: { key: "cash_or_card" },
        update: { value: cashOrCard ? "true" : "false" },
        create: { key: "cash_or_card", value: cashOrCard ? "true" : "false" },
      });
    }

    if (productsCart !== undefined) {
      await prisma.setting.upsert({
        where: { key: "products_cart" },
        update: { value: productsCart ? "true" : "false" },
        create: {
          key: "products_cart",
          value: productsCart ? "true" : "false",
        },
      });
    }

    if (sameDayDelivery) {
      await prisma.setting.upsert({
        where: { key: "same_day_delivery" },
        update: { value: sameDayDelivery },
        create: {
          key: "same_day_delivery",
          value: sameDayDelivery,
        },
      });
    }

    if (sameDayDeliveryOn !== undefined) {
      await prisma.setting.upsert({
        where: { key: "same_day_delivery_on" },
        update: { value: sameDayDeliveryOn ? "true" : "false" },
        create: {
          key: "same_day_delivery_on",
          value: sameDayDeliveryOn ? "true" : "false",
        },
      });
    }

    if (sleepingTime !== undefined) {
      await prisma.setting.upsert({
        where: { key: "sleeping_time" },
        update: { value: sleepingTime ? "true" : "false" },
        create: {
          key: "sleeping_time",
          value: sleepingTime ? "true" : "false",
        },
      });
    }

    if (banner) {
      await prisma.setting.upsert({
        where: { key: "banner" },
        update: { value: banner },
        create: { key: "banner", value: banner },
      });
    }

    if (contactPhone) {
      await prisma.setting.upsert({
        where: { key: "contact_phone" },
        update: { value: contactPhone },
        create: { key: "contact_phone", value: contactPhone },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating site info:", error);
    return NextResponse.json(
      { error: "Failed to update site info settings" },
      { status: 500 }
    );
  }
}
