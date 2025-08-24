import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const revalidate = 300; // 5 minutes

export async function GET() {
  try {
    const menus = await prisma.menu.findMany({
      select: {
        id: true,
        title: true,
        path: true,
      },
    });

    return NextResponse.json(
      { menus },
      {
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=300",
        },
      }
    );
  } catch (error) {
    console.error("[MENUS_GET]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}
