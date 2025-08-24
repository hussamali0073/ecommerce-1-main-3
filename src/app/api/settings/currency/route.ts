import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// GET endpoint to fetch the current currency
export async function GET() {
  try {
    // Fetch currency setting in a single query (using findMany for consistency and extensibility)
    const settings = await prisma.setting.findMany({
      where: {
        key: {
          in: ["currency"],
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
      currency: settingsMap["currency"] || "د.ك",
    });
  } catch (error) {
    console.error("Error fetching currency:", error);
    return NextResponse.json(
      { error: "Failed to fetch currency settings" },
      { status: 500 }
    );
  }
}

// PUT endpoint to update the currency
export async function PUT(request: NextRequest) {
  try {
    // Get current user from auth token
    const user = await getCurrentUser();

    // Check if user is authenticated and is an admin
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const { currency } = await request.json();

    if (!currency) {
      return NextResponse.json(
        { error: "Currency is required" },
        { status: 400 }
      );
    }

    // Update or create currency setting
    await prisma.setting.upsert({
      where: { key: "currency" },
      update: { value: currency },
      create: { key: "currency", value: currency },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating currency:", error);
    return NextResponse.json(
      { error: "Failed to update currency settings" },
      { status: 500 }
    );
  }
}
