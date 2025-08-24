import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, isAdmin } from "@/lib/auth";

// GET all conversions
export async function GET(req: Request) {
  try {
    // Temporarily bypass authentication for debugging
    // const user = await getCurrentUser();
    // if (!user || !isAdmin(user)) {
    //   return NextResponse.json({
    //     success: false,
    //     message: "Unauthorized"
    //   }, { status: 401 });
    // }

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const step = searchParams.get("step");
    const completed = searchParams.get("completed");

    const skip = (page - 1) * limit;

    // Build filter condition
    const where: any = {};

    if (step) {
      where.currentStep = step;
    }

    if (completed !== null) {
      where.completed = completed === "true";
    }

    // Get conversions with count
    const [conversions, total] = await Promise.all([
      prisma.conversion.findMany({
        where,
        orderBy: {
          updatedAt: "desc",
        },
        include: {
          steps: {
            orderBy: {
              timestamp: "desc",
            },
          },
        },
        skip,
        take: limit,
      }),
      prisma.conversion.count({ where }),
    ]);

    const messages = await prisma.conversionMessage.findMany({
      where: {
        conversionId: { in: conversions.map((conv) => conv.id) },
      },
    });

    return NextResponse.json({
      success: true,
      conversions,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      messages,
    });
  } catch (error) {
    console.error("[CONVERSIONS_GET]", error);
    return NextResponse.json(
      {
        success: false,
        message:
          "Internal Server Error: " +
          (error instanceof Error ? error.message : String(error)),
      },
      { status: 500 }
    );
  }
}

// DELETE conversions based on page and limit
export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const step = searchParams.get("step");
    const completed = searchParams.get("completed");

    const skip = (page - 1) * limit;

    // Build filter condition
    const where: any = {};

    if (step) {
      where.currentStep = step;
    }

    if (completed !== null) {
      where.completed = completed === "true";
    }

    // Get the IDs of conversions to delete based on pagination
    const conversionsToDelete = await prisma.conversion.findMany({
      where,
      select: { id: true },
      skip,
      take: limit,
      orderBy: {
        updatedAt: "desc",
      },
    });

    const ids = conversionsToDelete.map((conv) => conv.id);

    // Delete associated steps first
    await prisma.conversionStep.deleteMany({
      where: {
        conversionId: { in: ids },
      },
    });

    // Then delete the conversions
    const deletedConversions = await prisma.conversion.deleteMany({
      where: {
        id: { in: ids },
      },
    });

    return NextResponse.json({
      success: true,
      message: `Successfully deleted ${deletedConversions.count} conversions`,
      deletedCount: deletedConversions.count,
      page,
      limit,
    });
  } catch (error) {
    console.error("[CONVERSIONS_DELETE]", error);
    return NextResponse.json(
      {
        success: false,
        message:
          "Internal Server Error: " +
          (error instanceof Error ? error.message : String(error)),
      },
      { status: 500 }
    );
  }
}
