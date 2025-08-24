import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import supabase from "@/lib/supabase";

// POST endpoint to send a message to a user
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { message, displayTime, color, textColor } = await req.json();

    if (!message) {
      return NextResponse.json(
        {
          success: false,
          message: "Message is required",
        },
        { status: 400 }
      );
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

    // Create the message using prisma
    const newMessage = await prisma.conversionMessage.create({
      data: {
        message,
        displayTime: displayTime || 5, // Default to 5 seconds if not provided
        color: color || "#f7ebda", // This is now properly defined in the schema
        textColor: textColor || "#000", // This is now properly defined in the schema
        conversionId: id,
      },
    });

    // Log success
    console.log(`Message sent to user ${conversion.userId}: ${message}`);

    return NextResponse.json({
      success: true,
      message: "Message sent successfully",
      data: newMessage,
    });
  } catch (error) {
    console.error("[CONVERSION_SEND_MESSAGE]", error);
    return NextResponse.json(
      {
        success: false,
        message: "Internal Server Error",
      },
      { status: 500 }
    );
  }
}
