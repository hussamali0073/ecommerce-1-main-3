import { prisma } from "@/lib/prisma";

export type ThemeColors = {
  main: string;
  primary: string;
  light: string;
};

// Default theme colors as fallback
export const defaultThemeColors: ThemeColors = {
  main: "", // Default dark gray
  primary: "", // Default blue
  light: "", // Default light gray
};

/**
 * Get theme colors from database
 * This function can be used by both server components and API routes
 */
export async function getThemeColors(): Promise<ThemeColors> {
  try {
    // Fetch theme color settings in a single query
    const settings = await prisma.setting.findMany({
      where: {
        key: {
          in: ["theme_main_color", "theme_primary_color", "theme_light_color"],
        },
      },
    });

    const settingsMap = settings.reduce((acc, setting) => {
      acc[setting.key] = setting.value;
      return acc;
    }, {} as Record<string, string>);

    return {
      main: settingsMap["theme_main_color"] || defaultThemeColors.main,
      primary: settingsMap["theme_primary_color"] || defaultThemeColors.primary,
      light: settingsMap["theme_light_color"] || defaultThemeColors.light,
    };
  } catch (error) {
    console.error("Error fetching theme colors:", error);
    // Return default colors in case of error
    return { ...defaultThemeColors };
  }
}
