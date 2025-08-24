import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// GET endpoint to fetch all translations
export async function GET() {
  try {
    const translations = await prisma.translation.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      translations,
    });
  } catch (error) {
    console.error("Error fetching translations:", error);
    return NextResponse.json(
      { error: "Failed to fetch translations" },
      { status: 500 }
    );
  }
}

// POST endpoint to create or update a translation
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json(
        { error: "Unauthorized - Admin access required" },
        { status: 401 }
      );
    }

    const { arabicText, englishText, category, context } = await request.json();

    if (!arabicText || !englishText) {
      return NextResponse.json(
        { error: "Arabic text and English text are required" },
        { status: 400 }
      );
    }

    // Upsert translation (create or update if exists)
    const translation = await prisma.translation.upsert({
      where: {
        arabicText_category: {
          arabicText,
          category: category || null,
        },
      },
      update: {
        englishText,
        context,
        updatedAt: new Date(),
      },
      create: {
        arabicText,
        englishText,
        category,
        context,
      },
    });

    return NextResponse.json({
      success: true,
      translation,
    });
  } catch (error) {
    console.error("Error creating/updating translation:", error);
    return NextResponse.json(
      { error: "Failed to create/update translation" },
      { status: 500 }
    );
  }
}

// DELETE endpoint to delete a translation
export async function DELETE(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json(
        { error: "Unauthorized - Admin access required" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Translation ID is required" },
        { status: 400 }
      );
    }

    await prisma.translation.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error("Error deleting translation:", error);
    return NextResponse.json(
      { error: "Failed to delete translation" },
      { status: 500 }
    );
  }
}
