import { NextResponse } from "next/server";

// Handle session start
export async function POST(req: Request) {
  try {
    // Extract headers from the request directly
    const ip = (req.headers.get("x-forwarded-for") ?? "127.0.0.1").split(
      ","
    )[0];
    const userAgent = req.headers.get("user-agent") || "unknown";
    const referer = req.headers.get("referer") || "";
    const domain = referer ? new URL(referer).hostname : "direct";

    const { userId, startTime } = await req.json();

    // Log session start (can be expanded to store in database if needed)
    console.log(
      `[SESSION_START] User ${userId} started session at ${startTime}`,
      {
        ip,
        userAgent,
        domain,
      }
    );

    return NextResponse.json({
      success: true,
      message: "Session started successfully",
    });
  } catch (error) {
    console.error("[SESSION_START]", error);
    return NextResponse.json(
      {
        success: false,
        message: "Internal Server Error",
      },
      { status: 500 }
    );
  }
}
