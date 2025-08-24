import { getThemeColors, ThemeColors } from "@/lib/getThemeColors";

export async function ThemeScript() {
  // Fetch theme colors server-side
  const themeColors = await getThemeColors();

  // Create a script that will run before the page renders
  // This prevents any flash of unstyled content
  const themeScript = `
    (function() {
      try {
        // Apply theme colors from server
        document.documentElement.style.setProperty('--theme-main', '${
          themeColors.main
        }');
        document.documentElement.style.setProperty('--theme-primary', '${
          themeColors.primary
        }');
        document.documentElement.style.setProperty('--theme-light', '${
          themeColors.light
        }');
        
        // Cache the theme colors for client-side use
        const expiryTime = new Date().getTime() + 30 * 60 * 1000; // 30 minutes
        localStorage.setItem('app-theme-colors', JSON.stringify(${JSON.stringify(
          themeColors
        )}));
        localStorage.setItem('app-theme-expiry', expiryTime.toString());
      } catch (e) {
        console.error('Error applying theme:', e);
      }
    })();
  `;

  // Use dangerouslySetInnerHTML to inject the script
  return (
    <script
      dangerouslySetInnerHTML={{ __html: themeScript }}
      // This ensures the script runs before the page is rendered
      // but after the DOM is ready
      id="theme-script"
    />
  );
}
