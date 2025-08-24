import { NextResponse } from "next/server";
import { clients } from "./events-utils";

export async function GET() {
  const encoder = new TextEncoder();

  // Create a stream for Server-Sent Events
  const stream = new ReadableStream({
    start(controller) {
      // Add this client to the connected clients set
      clients.add(controller);

      // Send initial connection message
      const connectEvent = `event: connect\ndata: ${JSON.stringify({
        connected: true,
        timestamp: new Date().toISOString(),
      })}\n\n`;
      controller.enqueue(encoder.encode(connectEvent));

      // Keep the connection alive with a ping every 30 seconds
      const pingInterval = setInterval(() => {
        try {
          const pingEvent = `event: ping\ndata: ${new Date().toISOString()}\n\n`;
          controller.enqueue(encoder.encode(pingEvent));
        } catch (error) {
          clearInterval(pingInterval);
          clients.delete(controller);
        }
      }, 30000);
    },
    cancel(controller) {
      // Remove this client when the connection is closed
      clients.delete(controller);
    },
  });

  return new NextResponse(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
