import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "50");
  const skip = (page - 1) * limit;

  try {
    // Exclude dashboard visits
    const visitors = await prisma.visitor.findMany({
      take: limit,
      skip,
      where: {
        NOT: {
          path: {
            startsWith: "/dashboard",
          },
        },
      },
      orderBy: {
        visitedAt: "desc",
      },
    });

    // Count total excluding dashboard visits
    const total = await prisma.visitor.count({
      where: {
        NOT: {
          path: {
            startsWith: "/dashboard",
          },
        },
      },
    });

    return NextResponse.json(
      {
        visitors,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
      {
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=300",
        },
      }
    );
  } catch (error) {
    console.error("Failed to fetch visitors:", error);
    return NextResponse.json(
      { error: "Failed to fetch visitors" },
      { status: 500 }
    );
  }
}
