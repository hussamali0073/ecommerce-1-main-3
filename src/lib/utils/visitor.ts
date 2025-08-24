import { getCachedGeolocation } from "./geolocation";

export const trackVisitor = async ({ userId }: { userId: string }) => {
  try {
    await new Promise((resolve) => setTimeout(resolve, 3000));

    const locationData = await getCachedGeolocation({
      maxRetries: 2,
      timeout: 5000,
    });

    const response = await fetch(`/api/visitors/track`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId,
        country: locationData.countryName,
        ip: locationData.ipAddress,
      } satisfies { userId: string; country: string; ip: string }),
    });

    if (!response.ok) {
      throw new Error(`Failed to track visitor: ${response.statusText}`);
    }
  } catch (error) {
    console.error("Error tracking visitor:", error);
  }
};
