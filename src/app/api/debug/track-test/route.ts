import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    // Create a test visit record directly in the database
    const newVisit = await prisma.visitor.create({
      data: {
        ip: "127.0.0.1",
        path: "/",
        browser: "Test Browser",
        os: "Test OS",
        device: "desktop",
        referrer: "https://google.com",
        userAgent: "Test User Agent",
        queryParams: {},
      },
    });

    console.log("Created test visit:", newVisit);

    return NextResponse.json({
      success: true,
      message: "Test visit created successfully",
      visit: newVisit,
    });
  } catch (error) {
    console.error("Failed to create test visit:", error);
    return NextResponse.json(
      { error: "Failed to create test visit" },
      { status: 500 }
    );
  }
}
