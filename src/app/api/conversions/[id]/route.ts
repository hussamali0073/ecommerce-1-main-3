import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, isAdmin } from "@/lib/auth";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const conversion = await prisma.conversion.findUnique({
      where: { id },
      include: {
        steps: {
          orderBy: {
            timestamp: "asc",
          },
        },
      },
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

    const messages = await prisma.conversionMessage.findMany({
      where: {
        conversionId: id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      conversion,
      messages,
    });
  } catch (error) {
    console.error("[CONVERSION_GET]", error);
    return NextResponse.json(
      {
        success: false,
        message: "Internal Server Error",
      },
      { status: 500 }
    );
  }
}
