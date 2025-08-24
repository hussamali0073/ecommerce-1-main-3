import { NextResponse } from "next/server";

// This is a mock implementation
// In a real application, you would have a real user presence system
// that tracks which users are online

// Maintain a mock set of online users with their last active time
// In a real app, this would be stored in Redis or a similar system
const onlineUsers: Record<string, number> = {};

// Randomly determine if a user is online with 70% probability
// This is only for demo purposes
function isUserOnline(userId: string): boolean {
  // If we've seen this user before, check their stored status
  if (onlineUsers[userId]) {
    const lastActiveTime = onlineUsers[userId];
    const now = Date.now();

    // If they were active in the last 5 minutes, consider them online
    if (now - lastActiveTime < 5 * 60 * 1000) {
      return true;
    }
  }

  // Randomly set some users as online (70% chance)
  const isOnline = Math.random() < 0.7;

  if (isOnline) {
    // Store the current time as their last active time
    onlineUsers[userId] = Date.now();
  }

  return isOnline;
}

export async function POST(request: Request) {
  try {
    const { userIds } = await request.json();

    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
      return NextResponse.json(
        { error: "userIds array is required" },
        { status: 400 }
      );
    }

    // Process all user IDs in one batch
    const statuses: Record<string, boolean> = {};
    userIds.forEach((userId) => {
      if (typeof userId === "string") {
        statuses[userId] = isUserOnline(userId);
      }
    });

    return NextResponse.json({
      statuses,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error in batch-online-status:", error);
    return NextResponse.json(
      { error: "Invalid request format" },
      { status: 400 }
    );
  }
}
