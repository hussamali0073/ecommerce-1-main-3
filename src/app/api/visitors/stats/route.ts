import { NextRequest, NextResponse } from "next/server";
import { getVisitorStats } from "@/lib/visitor";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const period =
    (searchParams.get("period") as "day" | "week" | "month" | "year") || "day";

  try {
    const stats = await getVisitorStats(period);
    return NextResponse.json(stats, {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=300",
      },
    });
  } catch (error) {
    console.error("Failed to fetch visitor stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch visitor stats" },
      { status: 500 }
    );
  }
}
