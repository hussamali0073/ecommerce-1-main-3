import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Mark a conversion as complete
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Parse request body to get completion reason if provided
    let completionReason = "manual";
    try {
      const body = await req.json();
      completionReason = body.completionReason || "manual";
    } catch (error) {
      // If no body or invalid JSON, use default reason
      completionReason = "manual";
    }

    // Find the conversion
    const conversion = await prisma.conversion.findUnique({
      where: { id },
    });

    if (!conversion) {
      return NextResponse.json(
        {
          success: false,
          message: "Conversion not found",
        },
        { status: 404 }
      );
    }

    // Mark as completed with timestamp and completion reason
    await prisma.conversion.update({
      where: { id },
      data: {
        completed: true,
      },
    });

    console.log(
      `Conversion ${id} completed via: ${completionReason} at ${new Date().toISOString()}`
    );

    return NextResponse.json({
      success: true,
      message: "Conversion marked as complete",
      completionReason,
    });
  } catch (error) {
    console.error("[CONVERSION_COMPLETE]", error);
    return NextResponse.json(
      {
        success: false,
        message: "Internal Server Error",
      },
      { status: 500 }
    );
  }
}
