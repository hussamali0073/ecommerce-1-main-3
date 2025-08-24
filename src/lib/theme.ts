/**
 * Applies theme colors from CSS variables to various elements
 * This can be called from components that need theme colors immediately
 */
export function applyThemeColors() {
  if (typeof window === "undefined") return;

  // Get colors from CSS variables
  const main = getComputedStyle(document.documentElement)
    .getPropertyValue("--theme-main")
    .trim();
  const primary = getComputedStyle(document.documentElement)
    .getPropertyValue("--theme-primary")
    .trim();
  const light = getComputedStyle(document.documentElement)
    .getPropertyValue("--theme-light")
    .trim();

  // Apply colors to any elements that need immediate styling
  const buttons = document.querySelectorAll(".theme-button-main");
  buttons.forEach((button) => {
    (button as HTMLElement).style.backgroundColor = main;
  });

  const primaryElements = document.querySelectorAll(".theme-element-primary");
  primaryElements.forEach((element) => {
    (element as HTMLElement).style.backgroundColor = primary;
  });

  const lightElements = document.querySelectorAll(".theme-element-light");
  lightElements.forEach((element) => {
    (element as HTMLElement).style.backgroundColor = light;
  });

  return { main, primary, light };
}

// Theme storage constants
const THEME_STORAGE_KEY = "app-theme-colors";
const THEME_EXPIRY_KEY = "app-theme-expiry";
const CACHE_EXPIRY_MINUTES = 30;

/**
 * Gets cached theme colors from localStorage if they're not expired
 */
export function getCachedThemeColors() {
  if (typeof window === "undefined") return null;

  try {
    // Check if we have a theme and if it's expired
    const expiryTime = localStorage.getItem(THEME_EXPIRY_KEY);
    if (!expiryTime) return null;

    const now = new Date().getTime();
    if (now > parseInt(expiryTime)) {
      // Expired cache
      localStorage.removeItem(THEME_STORAGE_KEY);
      localStorage.removeItem(THEME_EXPIRY_KEY);
      return null;
    }

    // Cache is valid
    const themeData = localStorage.getItem(THEME_STORAGE_KEY);
    if (!themeData) return null;

    return JSON.parse(themeData);
  } catch (err) {
    console.error("Error reading theme from localStorage:", err);
    return null;
  }
}

/**
 * Saves theme colors to localStorage with expiry
 */
export function cacheThemeColors(themeData: {
  main: string;
  primary: string;
  light: string;
}) {
  if (typeof window === "undefined") return;

  try {
    // Set expiry time to 30 minutes from now
    const expiryTime = new Date().getTime() + CACHE_EXPIRY_MINUTES * 60 * 1000;

    localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(themeData));
    localStorage.setItem(THEME_EXPIRY_KEY, expiryTime.toString());
  } catch (err) {
    console.error("Error saving theme to localStorage:", err);
  }
}

/**
 * Fetches theme colors from the API and applies them
 * This should be used when you need to load fresh theme colors
 */
export async function fetchAndApplyThemeColors(forceFetch = false) {
  if (typeof window === "undefined") return;

  try {
    // First check if we have a valid cached version
    if (!forceFetch) {
      const cachedTheme = getCachedThemeColors();
      if (
        cachedTheme &&
        cachedTheme.main &&
        cachedTheme.primary &&
        cachedTheme.light
      ) {
        // Apply the cached theme
        document.documentElement.style.setProperty(
          "--theme-main",
          cachedTheme.main
        );
        document.documentElement.style.setProperty(
          "--theme-primary",
          cachedTheme.primary
        );
        document.documentElement.style.setProperty(
          "--theme-light",
          cachedTheme.light
        );

        // Apply colors to elements
        applyThemeColors();

        return cachedTheme;
      }
    }

    // No valid cache or force fetch requested, fetch from API
    const response = await fetch("/api/settings/theme-colors");

    if (!response.ok) {
      throw new Error("Failed to fetch theme colors");
    }

    const data = await response.json();

    // Set CSS variables
    if (data.main) {
      document.documentElement.style.setProperty("--theme-main", data.main);
    }
    if (data.primary) {
      document.documentElement.style.setProperty(
        "--theme-primary",
        data.primary
      );
    }
    if (data.light) {
      document.documentElement.style.setProperty("--theme-light", data.light);
    }

    // Cache the theme colors
    cacheThemeColors(data);

    // Apply colors to elements
    applyThemeColors();

    return data;
  } catch (err) {
    console.error("Error loading theme colors:", err);
    return null;
  }
}
