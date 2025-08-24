"use client";
import { useState, useEffect } from "react";
import { HexColorPicker, HexColorInput } from "react-colorful";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export default function ThemeColorPicker() {
  const [main, setMain] = useState("");
  const [primary, setPrimary] = useState("");
  const [light, setLight] = useState("");
  const [activeTab, setActiveTab] = useState("main");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // Fetch current theme settings on load
  useEffect(() => {
    const fetchThemeColors = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/settings/theme-colors");

        if (!response.ok) {
          throw new Error("Failed to fetch theme colors");
        }

        const data = await response.json();
        if (data.main) setMain(data.main);
        if (data.primary) setPrimary(data.primary);
        if (data.light) setLight(data.light);
      } catch (err) {
        console.error("Error fetching theme colors:", err);
        setError("Failed to load theme colors");
      } finally {
        setLoading(false);
      }
    };

    fetchThemeColors();
  }, []);

  const handleSaveThemeColors = async () => {
    setSuccess("");
    setError("");
    setSaving(true);

    try {
      const response = await fetch("/api/settings/theme-colors", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          main,
          primary,
          light,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to update theme colors");
      }

      setSuccess("Theme colors updated successfully");

      // Update CSS variables to apply changes immediately
      document.documentElement.style.setProperty("--theme-main", main);
      document.documentElement.style.setProperty("--theme-primary", primary);
      document.documentElement.style.setProperty("--theme-light", light);
    } catch (err: any) {
      setError(err.message || "An error occurred while updating theme colors");
    } finally {
      setSaving(false);
    }
  };

  const getActiveColor = () => {
    switch (activeTab) {
      case "main":
        return main;
      case "primary":
        return primary;
      case "light":
        return light;
      default:
        return main;
    }
  };

  const setActiveColor = (color: string) => {
    switch (activeTab) {
      case "main":
        setMain(color);
        break;
      case "primary":
        setPrimary(color);
        break;
      case "light":
        setLight(color);
        break;
    }
  };

  return (
    <div className="space-y-6 p-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="flex flex-col space-y-2">
        <h3 className="text-xl font-semibold">Theme Colors</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Customize the colors used throughout your website
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="w-full"
            >
              <TabsList className="grid grid-cols-3 mb-4">
                <TabsTrigger
                  value="main"
                  className="data-[state=active]:shadow-sm"
                  style={{
                    backgroundColor: activeTab === "main" ? main : undefined,
                  }}
                >
                  Main
                </TabsTrigger>
                <TabsTrigger
                  value="primary"
                  className="data-[state=active]:shadow-sm"
                  style={{
                    backgroundColor:
                      activeTab === "primary" ? primary : undefined,
                  }}
                >
                  Primary
                </TabsTrigger>
                <TabsTrigger
                  value="light"
                  className="data-[state=active]:shadow-sm"
                  style={{
                    backgroundColor: activeTab === "light" ? light : undefined,
                  }}
                >
                  Light
                </TabsTrigger>
              </TabsList>

              <HexColorPicker
                color={getActiveColor()}
                onChange={setActiveColor}
                className="w-full"
              />

              <div className="mt-4">
                <span className="text-sm font-medium">Current color:</span>
                <div className="flex items-center gap-2 mt-1">
                  <div
                    className="w-10 h-10 rounded border border-gray-300 dark:border-gray-600"
                    style={{ backgroundColor: getActiveColor() }}
                  />
                  <HexColorInput
                    color={getActiveColor()}
                    onChange={setActiveColor}
                  />
                </div>
              </div>
            </Tabs>
          </div>

          <div className="space-y-6">
            <div className="p-4 rounded-lg border border-gray-200 dark:border-gray-700">
              <h4 className="text-lg font-medium mb-3">Color Preview</h4>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <div
                    className="w-6 h-6 rounded-full"
                    style={{ backgroundColor: main }}
                  ></div>
                  <span className="text-sm">Main</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div
                    className="w-6 h-6 rounded-full"
                    style={{ backgroundColor: primary }}
                  ></div>
                  <span className="text-sm">Primary</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div
                    className="w-6 h-6 rounded-full"
                    style={{ backgroundColor: light }}
                  ></div>
                  <span className="text-sm">Light</span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg border border-gray-200 dark:border-gray-700">
              <h4 className="text-lg font-medium mb-3">Sample UI Elements</h4>
              <div className="space-y-3">
                <button
                  className="px-4 py-2 rounded text-white text-sm font-medium"
                  style={{ backgroundColor: main }}
                >
                  Main Button
                </button>
                <button
                  className="px-4 py-2 rounded text-white text-sm font-medium ml-2"
                  style={{ backgroundColor: primary }}
                >
                  Primary Button
                </button>
                <div
                  className="p-3 rounded text-gray-800 text-sm mt-3"
                  style={{ backgroundColor: light }}
                >
                  Light Background Panel
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {success && (
        <div className="bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-300 px-4 py-3 rounded">
          {success}
        </div>
      )}

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <Button
        onClick={handleSaveThemeColors}
        disabled={saving || loading}
        className="w-full py-2 px-4 bg-theme-main border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-theme-main focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue"
      >
        {saving ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Saving...
          </>
        ) : (
          "Save Theme Colors"
        )}
      </Button>
    </div>
  );
}
