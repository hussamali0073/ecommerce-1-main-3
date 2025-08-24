import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET: Fetch all message templates
export async function GET(req: NextRequest) {
  try {
    // Check admin access
    const user = await getCurrentUser();

    if (!user || user.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    // Fetch templates from Settings table
    const settings = await prisma.setting.findMany({
      where: {
        key: {
          startsWith: "message_template_",
        },
      },
      orderBy: {
        updatedAt: "desc",
      },
      select: {
        key: true,
        value: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // Transform the templates
    const templates = settings
      .map((item) => {
        try {
          // Handle both formats (string and JSON object)
          let content;
          try {
            const parsed = JSON.parse(item.value);
            content =
              typeof parsed === "string" ? parsed : parsed.content || "";
          } catch (e) {
            // If parsing fails, use the value directly as content
            content = item.value;
          }

          return {
            id: item.key.replace("message_template_", ""),
            content: content,
            createdAt: item.createdAt,
            updatedAt: item.updatedAt,
          };
        } catch (e) {
          console.error("Error parsing template data:", e);
          return null;
        }
      })
      .filter(Boolean);

    return NextResponse.json(
      { success: true, templates },
      {
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=300",
        },
      }
    );
  } catch (error) {
    console.error("Unexpected error in message templates GET:", error);
    return NextResponse.json(
      { success: false, message: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}

// POST: Create a new message template
export async function POST(req: NextRequest) {
  try {
    // Check admin access
    const user = await getCurrentUser();

    if (!user || user.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    // Get template data from request
    const body = await req.json();

    if (!body.content || !body.content.trim()) {
      return NextResponse.json(
        { success: false, message: "Message content is required" },
        { status: 400 }
      );
    }

    // Create a unique ID for the template
    const templateId = uuidv4();
    const key = `message_template_${templateId}`;

    // Store template in the Settings table - just store the content directly
    const setting = await prisma.setting.create({
      data: {
        key: key,
        value: body.content,
      },
    });

    const template = {
      id: templateId,
      content: body.content,
      createdAt: setting.createdAt,
      updatedAt: setting.updatedAt,
    };

    return NextResponse.json({
      success: true,
      template,
      message: "Template created successfully",
    });
  } catch (error) {
    console.error("Unexpected error in message templates POST:", error);
    return NextResponse.json(
      { success: false, message: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
