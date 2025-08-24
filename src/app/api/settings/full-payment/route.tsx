import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// GET endpoint to fetch the full payment settings
export async function GET() {
  try {
    // Fetch both full and partial payment settings in a single query
    const settings = await prisma.setting.findMany({
      where: {
        key: {
          in: ["full_payment", "partial_payment"],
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
      full: settingsMap["full_payment"] === "true",
      partial: settingsMap["partial_payment"] === "true",
    });
  } catch (error) {
    console.error("Error fetching full payment settings:", error);
    return NextResponse.json(
      { error: "Failed to fetch full payment settings" },
      { status: 500 }
    );
  }
}

// PUT endpoint to update the full payment settings
export async function PUT(request: NextRequest) {
  try {
    // Get current user from auth token
    const user = await getCurrentUser();

    // Check if user is authenticated and is an admin
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const { full, partial } = await request.json();

    if (full === undefined || partial === undefined) {
      return NextResponse.json(
        { error: "Payment method settings are required" },
        { status: 400 }
      );
    }

    // Update or create full payment setting
    await prisma.setting.upsert({
      where: { key: "full_payment" },
      update: { value: full ? "true" : "false" },
      create: { key: "full_payment", value: full ? "true" : "false" },
    });

    // Update or create partial payment setting
    await prisma.setting.upsert({
      where: { key: "partial_payment" },
      update: { value: partial ? "true" : "false" },
      create: { key: "partial_payment", value: partial ? "true" : "false" },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating full payment settings:", error);
    return NextResponse.json(
      { error: "Failed to update full payment settings" },
      { status: 500 }
    );
  }
}
