"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type Language = "ar" | "en";

interface LanguageContextType {
  language: Language;
  isEnglishEnabled: boolean;
  isArabicEnabled: boolean;
  defaultLanguage: Language;
  translations: Record<string, string>;
  loading: boolean;
  mounted: boolean;
  setLanguage: (lang: Language) => void;
  translate: (arabicText: string) => string;
  refreshTranslations: () => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined
);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  // Initialize with saved language from localStorage, fallback to "ar" to prevent hydration mismatch
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("selectedLanguage") as Language;
      return saved && (saved === "ar" || saved === "en") ? saved : "ar";
    }
    return "ar";
  });
  const [isEnglishEnabled, setIsEnglishEnabled] = useState(false);
  const [isArabicEnabled, setIsArabicEnabled] = useState(true);
  const [defaultLanguage, setDefaultLanguage] = useState<Language>("ar");
  const [translations, setTranslations] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  // Check if English is enabled and fetch translations
  useEffect(() => {
    const fetchLanguageSettings = async () => {
      try {
        setLoading(true);

        // Check language settings
        const settingsResponse = await fetch("/api/settings/language");
        let settingsData = {
          englishEnabled: false,
          arabicEnabled: true,
          defaultLanguage: "ar" as Language,
        };

        if (settingsResponse.ok) {
          settingsData = await settingsResponse.json();
          setIsEnglishEnabled(settingsData.englishEnabled || false);
          setIsArabicEnabled(settingsData.arabicEnabled !== false);
          setDefaultLanguage(settingsData.defaultLanguage || "ar");
        }

        // Fetch translations FIRST if either language is enabled
        let translationsMap: Record<string, string> = {};
        if (settingsData.englishEnabled || settingsData.arabicEnabled) {
          try {
            const translationsResponse = await fetch("/api/translations");
            if (translationsResponse.ok) {
              const translationsData = await translationsResponse.json();
              translationsMap = translationsData.translations.reduce(
                (acc: Record<string, string>, translation: any) => {
                  acc[translation.arabicText] = translation.englishText;
                  return acc;
                },
                {}
              );
              setTranslations(translationsMap);
            }
          } catch (translationError) {
            console.error("Error fetching translations:", translationError);
          }
        }

        // Determine the final language based on what's enabled
        let finalLanguage: Language;

        // If Arabic is disabled, force English
        if (!settingsData.arabicEnabled && settingsData.englishEnabled) {
          finalLanguage = "en";
        }
        // If English is disabled, force Arabic
        else if (!settingsData.englishEnabled && settingsData.arabicEnabled) {
          finalLanguage = "ar";
        }
        // If both are enabled, use user preference or default
        else {
          if (typeof window !== "undefined") {
            const savedLanguage = localStorage.getItem(
              "selectedLanguage"
            ) as Language;

            // Always try to use saved language preference if it exists and is enabled
            if (
              savedLanguage &&
              ((savedLanguage === "en" && settingsData.englishEnabled) ||
                (savedLanguage === "ar" && settingsData.arabicEnabled))
            ) {
              finalLanguage = savedLanguage;
            } else {
              // Use default language if no valid saved preference
              finalLanguage = settingsData.defaultLanguage;
            }
          } else {
            finalLanguage = settingsData.defaultLanguage;
          }
        }

        // Update localStorage and state
        if (typeof window !== "undefined") {
          localStorage.setItem("selectedLanguage", finalLanguage);
        }

        setLanguageState(finalLanguage);
      } catch (error) {
        console.error("Error fetching language settings:", error);
      } finally {
        // Only set loading to false after EVERYTHING is ready
        setLoading(false);
      }
    };

    fetchLanguageSettings();
  }, []);

  // Set mounted to true after component mounts (client-side only)
  useEffect(() => {
    setMounted(true);
  }, []);

  // Only save to localStorage when user explicitly changes language
  // Initial language setting is handled in fetchLanguageSettings

  const setLanguage = (lang: Language) => {
    // Only allow language if it's enabled by admin
    if (
      (lang === "en" && !isEnglishEnabled) ||
      (lang === "ar" && !isArabicEnabled)
    ) {
      return;
    }

    // Save to localStorage when user explicitly changes language
    if (typeof window !== "undefined") {
      localStorage.setItem("selectedLanguage", lang);
    }

    setLanguageState(lang);
  };

  const translate = (arabicText: string): string => {
    if (language === "en") {
      return translations[arabicText] || arabicText;
    }
    return arabicText;
  };

  const refreshTranslations = async () => {
    if (!isEnglishEnabled && !isArabicEnabled) return;

    try {
      const response = await fetch("/api/translations");
      if (response.ok) {
        const data = await response.json();
        const translationsMap = data.translations.reduce(
          (acc: Record<string, string>, translation: any) => {
            acc[translation.arabicText] = translation.englishText;
            return acc;
          },
          {}
        );
        setTranslations(translationsMap);
      }
    } catch (error) {
      console.error("Error refreshing translations:", error);
    }
  };

  const value = {
    language,
    isEnglishEnabled,
    isArabicEnabled,
    defaultLanguage,
    translations,
    loading,
    mounted,
    setLanguage,
    translate,
    refreshTranslations,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
