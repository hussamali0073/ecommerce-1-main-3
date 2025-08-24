import { NextResponse } from "next/server";

// WebSocket connections are not directly supported by Next.js API routes
// This is a placeholder to indicate where a real WebSocket server would be implemented
// In a production app, you would use a package like 'ws' or socket.io with a custom server

export function GET() {
  // Inform the client that WebSockets are not directly supported in API routes
  return new NextResponse(
    JSON.stringify({
      message:
        "WebSocket connections are not directly supported in Next.js API routes. For a production app, use a custom server with WebSocket support.",
    }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json",
      },
    }
  );
}
