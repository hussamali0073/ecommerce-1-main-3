"use client";

import { useEffect } from "react";
import Tracker from "@openreplay/tracker";
import { v4 as uuidv4 } from "uuid";

export default function OpenReplayTracker() {
  useEffect(() => {
    // Only initialize tracker in production
    if (process.env.NODE_ENV === "development") {
      return;
    }

    const tracker = new Tracker({
      projectKey: process.env.NEXT_PUBLIC_OPENREPLAY_PROJECT_KEY || "",
      ingestPoint:
        process.env.NEXT_PUBLIC_OPENREPLAY_INGEST_POINT ||
        "https://openreplay.karinity.com/ingest ",
      __DISABLE_SECURE_MODE: true,
    });

    tracker.setUserID(uuidv4());
    // tracker.setMetadata("plan", "premium");

    tracker.start();
  }, []);

  return null;
}
