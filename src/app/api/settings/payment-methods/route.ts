import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const revalidate = 300; // 5 minutes

// GET endpoint to fetch the available payment methods
export async function GET() {
  try {
    // Fetch all payment method settings in a single query
    const settings = await prisma.setting.findMany({
      where: {
        key: {
          in: [
            "payment_method_knet",
            "payment_method_visa",
            "payment_method_knet_full",
            "payment_method_visa_full",
            "payment_method_otp46",
          ],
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

    return NextResponse.json(
      {
        knet: settingsMap["payment_method_knet"] === "true",
        visa: settingsMap["payment_method_visa"] === "true",
        knetFull: settingsMap["payment_method_knet_full"] === "true",
        visaFull: settingsMap["payment_method_visa_full"] === "true",
        otp46: settingsMap["payment_method_otp46"] === "true",
      },
      {
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=300",
        },
      }
    );
  } catch (error) {
    console.error("Error fetching payment methods:", error);
    return NextResponse.json(
      { error: "Failed to fetch payment methods settings" },
      { status: 500 }
    );
  }
}

// PUT endpoint to update the payment methods
export async function PUT(request: NextRequest) {
  try {
    // Get current user from auth token
    const user = await getCurrentUser();

    // Check if user is authenticated and is an admin
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const { knet, visa, knetFull, visaFull, otp46 } = await request.json();

    if (
      knet === undefined ||
      visa === undefined ||
      knetFull === undefined ||
      visaFull === undefined ||
      otp46 === undefined
    ) {
      return NextResponse.json(
        { error: "Payment method settings are required" },
        { status: 400 }
      );
    }

    // Update or create knet setting
    await prisma.setting.upsert({
      where: { key: "payment_method_knet" },
      update: { value: knet ? "true" : "false" },
      create: { key: "payment_method_knet", value: knet ? "true" : "false" },
    });

    // Update or create visa setting
    await prisma.setting.upsert({
      where: { key: "payment_method_visa" },
      update: { value: visa ? "true" : "false" },
      create: { key: "payment_method_visa", value: visa ? "true" : "false" },
    });

    // Update or create knet full setting
    await prisma.setting.upsert({
      where: { key: "payment_method_knet_full" },
      update: { value: knetFull ? "true" : "false" },
      create: {
        key: "payment_method_knet_full",
        value: knetFull ? "true" : "false",
      },
    });

    // Update or create visa full setting
    await prisma.setting.upsert({
      where: { key: "payment_method_visa_full" },
      update: { value: visaFull ? "true" : "false" },
      create: {
        key: "payment_method_visa_full",
        value: visaFull ? "true" : "false",
      },
    });

    // Update or create otp46 setting
    await prisma.setting.upsert({
      where: { key: "payment_method_otp46" },
      update: { value: otp46 ? "true" : "false" },
      create: {
        key: "payment_method_otp46",
        value: otp46 ? "true" : "false",
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating payment methods:", error);
    return NextResponse.json(
      { error: "Failed to update payment methods settings" },
      { status: 500 }
    );
  }
}
