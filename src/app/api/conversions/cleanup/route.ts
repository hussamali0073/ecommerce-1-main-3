import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * API endpoint to clean up duplicate conversions
 * This can be called manually by an admin or scheduled to run periodically
 */
export async function POST(req: Request) {
  try {
    // Find all duplicate conversions (same IP, same step, within a short time period)
    const allConversions = await prisma.conversion.findMany({
      orderBy: {
        createdAt: "asc",
      },
      include: {
        steps: true,
      },
    });

    // Group conversions by IP and find duplicates
    const groupedByIP = {};

    // Group by IP
    allConversions.forEach((conversion) => {
      if (!groupedByIP[conversion.ip]) {
        groupedByIP[conversion.ip] = [];
      }
      groupedByIP[conversion.ip].push(conversion);
    });

    // Find duplicates (conversions with the same IP created within 1 minute of each other)
    const duplicatesToRemove = [];

    Object.keys(groupedByIP).forEach((ip) => {
      const conversions = groupedByIP[ip];

      // Skip if there's only one conversion for this IP
      if (conversions.length <= 1) return;

      // Sort by creation date
      conversions.sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );

      // Check each conversion against the next one
      for (let i = 0; i < conversions.length - 1; i++) {
        const current = conversions[i];
        const next = conversions[i + 1];

        // Calculate time difference in minutes
        const timeDiff =
          (new Date(next.createdAt).getTime() -
            new Date(current.createdAt).getTime()) /
          1000 /
          60;

        // If created within 5 minutes and same step, mark the newer one as duplicate
        if (timeDiff < 5 && current.currentStep === next.currentStep) {
          duplicatesToRemove.push(next.id);
        }
      }
    });

    // Remove duplicate conversions
    let removedCount = 0;

    if (duplicatesToRemove.length > 0) {
      // Delete all steps for these conversions first
      await prisma.conversionStep.deleteMany({
        where: {
          conversionId: {
            in: duplicatesToRemove,
          },
        },
      });

      // Then delete the conversions
      const result = await prisma.conversion.deleteMany({
        where: {
          id: {
            in: duplicatesToRemove,
          },
        },
      });

      removedCount = result.count;
    }

    return NextResponse.json({
      success: true,
      message: `Cleaned up ${removedCount} duplicate conversions`,
      duplicatesFound: duplicatesToRemove.length,
    });
  } catch (error) {
    console.error("[CONVERSION_CLEANUP]", error);
    return NextResponse.json(
      {
        success: false,
        message: "Internal Server Error",
      },
      { status: 500 }
    );
  }
}
