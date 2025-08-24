// In-memory store for connected clients
export const clients = new Set<ReadableStreamController<Uint8Array>>();

// Helper function to send event to all connected clients
export function sendEventToAllClients(event: string, data: any) {
  const eventString = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  const encoder = new TextEncoder();

  clients.forEach((client) => {
    try {
      client.enqueue(encoder.encode(eventString));
    } catch (error) {
      console.error("Error sending event to client:", error);
    }
  });
}
