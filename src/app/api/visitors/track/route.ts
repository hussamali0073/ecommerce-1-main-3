import { NextRequest, NextResponse } from "next/server";
import { trackVisit } from "@/lib/visitor";

export async function GET(request: NextRequest) {
  let userId = request.cookies.get("user_id")?.value;

  if (!userId) {
    userId = "user_" + Math.random().toString(36).substring(2, 15);
  }

  await trackVisit(request);

  const response = new NextResponse(
    Buffer.from(
      "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
      "base64"
    ),
    {
      headers: {
        "Content-Type": "image/gif",
        "Cache-Control":
          "no-store, no-cache, must-revalidate, proxy-revalidate",
        Pragma: "no-cache",
        Expires: "0",
      },
    }
  );

  // Set the user ID cookie if it doesn't exist
  if (!request.cookies.get("user_id")) {
    response.cookies.set("user_id", userId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 365, // 1 year
    });
  }

  return response;
}

export async function POST(request: NextRequest) {
  const { userId, country, ip } = await request.json();

  await trackVisit(request, userId, country, ip);

  const response = NextResponse.json({ success: true });

  return response;
}
