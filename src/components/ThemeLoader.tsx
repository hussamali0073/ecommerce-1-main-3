"use client";
import { useEffect, useState } from "react";
import {
  fetchAndApplyThemeColors,
  applyThemeColors,
  getCachedThemeColors,
} from "@/lib/theme";

export default function ThemeLoader() {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // First check if we already have theme colors applied from server-side
    // If they exist, just apply them to any dynamic elements
    // const cachedTheme = getCachedThemeColors();
    // if (cachedTheme) {
    //   // Just apply the theme to any dynamic elements that may have been created after initial load
    //   applyThemeColors();
    //   setLoaded(true);
    // } else {
    // If no server-side theme was applied (fallback), fetch theme colors
    fetchAndApplyThemeColors()
      .then(() => setLoaded(true))
      .catch(() => setLoaded(true)); // Still mark as loaded even on error
    // }

    // Set up a refresh interval to check for theme updates periodically
    const refreshInterval = setInterval(() => {
      fetchAndApplyThemeColors(true); // Force fetch to check for updates
    }, 5 * 60 * 1000); // Every 5 minutes

    return () => clearInterval(refreshInterval);
  }, []);

  // This component doesn't render anything visible
  return null;
}
