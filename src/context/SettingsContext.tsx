"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { useQuery } from "@tanstack/react-query";

export type Language = "ar" | "en";

type Currency = {
  code: string;
  name: string;
  symbol: string;
  isActive?: boolean;
};

interface SettingsContextType {
  // Site Info
  siteInfo: {
    siteName: string;
    contactEmail: string;
    siteNameArabic: string;
    excludeSaudi: boolean;
    siteDescription: string;
    cashOrCard: boolean;
    productsCart: boolean;
    sameDayDelivery: string;
    sameDayDeliveryOn: boolean;
    sleepingTime: boolean;
    banner: string;
    contactPhone: string;
    logo: string;
    favicon: string;
  };

  // Language
  language: Language;
  isEnglishEnabled: boolean;
  isArabicEnabled: boolean;
  defaultLanguage: Language;
  setLanguage: (lang: Language) => void;
  translate: (arabicText: string) => string;

  // Payment Methods
  availablePaymentMethods: {
    knet: boolean;
    visa: boolean;
    knetFull: boolean;
    visaFull: boolean;
    otp46: boolean;
  };

  // Currency
  currency: string;
  currencyName: string;
  currencyCode: string;
  selectedCurrency: Currency;
  availableCurrencies: Currency[];
  convertPrice: (amount: number, currency?: string) => number;
  setCurrency: (code: string) => void;
  codeToSymbol: (code: string) => string;
  exchangeRates: Record<string, number>;

  // State
  loading: boolean;
  mounted: boolean;
  error: string | null;
}

const defaultSiteInfo = {
  siteName: "Bayt Alkuwait",
  contactEmail: "info@baytalkuwait.com",
  siteNameArabic: "بيت الكويت",
  excludeSaudi: false,
  siteDescription: "",
  cashOrCard: false,
  productsCart: false,
  sameDayDelivery: "",
  sameDayDeliveryOn: false,
  sleepingTime: false,
  banner: "",
  contactPhone: "",
  logo: "/images/logo.png",
  favicon: "/favicon.ico",
};

const defaultCurrency: Currency = {
  code: "kd",
  name: "Kuwaiti Dinar",
  symbol: "د.ك",
};

const defaultContext: SettingsContextType = {
  siteInfo: defaultSiteInfo,
  language: "ar",
  isEnglishEnabled: false,
  isArabicEnabled: true,
  defaultLanguage: "ar",
  setLanguage: () => {},
  translate: (text) => text,
  availablePaymentMethods: {
    knet: true,
    visa: true,
    knetFull: true,
    visaFull: true,
    otp46: false,
  },
  currency: "د.ك",
  currencyName: "Kuwaiti Dinar",
  currencyCode: "kd",
  selectedCurrency: defaultCurrency,
  availableCurrencies: [defaultCurrency],
  convertPrice: (amount) => amount,
  setCurrency: () => {},
  codeToSymbol: () => "",
  exchangeRates: {},
  loading: true,
  mounted: false,
  error: null,
};

const SettingsContext = createContext<SettingsContextType>(defaultContext);

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return context;
};

// Custom hook for fetching settings with React Query
const useSettingsData = () => {
  return useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      const response = await fetch("/api/settings/all");
      if (!response.ok) {
        throw new Error("Failed to fetch settings");
      }
      return response.json();
    },
    staleTime: 1000 * 60 * 5, // Consider data fresh for 5 minutes
    gcTime: 1000 * 60 * 30, // Keep unused data in cache for 30 minutes
    refetchOnMount: false, // Don't refetch on mount if we have cached data
    refetchOnWindowFocus: false, // Don't refetch when window regains focus
  });
};

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<Language>("ar");
  const [selectedCurrency, setSelectedCurrency] =
    useState<Currency>(defaultCurrency);
  const [exchangeRates, setExchangeRates] = useState<Record<string, number>>(
    {}
  );
  const [mounted, setMounted] = useState(false);

  // Use React Query for settings data
  const {
    data: settingsData,
    isLoading,
    error: queryError,
  } = useSettingsData();

  // Derive values from React Query data
  const siteInfo = settingsData?.siteInfo || defaultSiteInfo;
  const isEnglishEnabled = settingsData?.language.englishEnabled || false;
  const isArabicEnabled = settingsData?.language.arabicEnabled !== false;
  const defaultLanguage = settingsData?.language.defaultLanguage || "ar";
  const translations = settingsData?.translations || {};
  const availablePaymentMethods = settingsData?.paymentMethods || {
    knet: true,
    visa: true,
    knetFull: true,
    visaFull: true,
    otp46: false,
  };
  const availableCurrencies = settingsData?.currencies?.filter(
    (currency: Currency) => currency.isActive
  ) || [defaultCurrency];

  // Initialize language and currency from localStorage and settings
  useEffect(() => {
    if (!settingsData) return;

    // Initialize language
    let finalLanguage: Language;
    if (!isArabicEnabled && isEnglishEnabled) {
      finalLanguage = "en";
    } else if (!isEnglishEnabled && isArabicEnabled) {
      finalLanguage = "ar";
    } else {
      const savedLanguage =
        typeof window !== "undefined"
          ? (localStorage.getItem("selectedLanguage") as Language)
          : null;

      if (
        savedLanguage &&
        ((savedLanguage === "en" && isEnglishEnabled) ||
          (savedLanguage === "ar" && isArabicEnabled))
      ) {
        finalLanguage = savedLanguage;
      } else {
        finalLanguage = defaultLanguage;
      }
    }

    setLanguageState(finalLanguage);
    if (typeof window !== "undefined") {
      localStorage.setItem("selectedLanguage", finalLanguage);
    }

    // Initialize currency
    const savedCurrency =
      typeof window !== "undefined"
        ? localStorage.getItem("selectedCurrency")
        : null;

    if (savedCurrency) {
      const currency = availableCurrencies.find(
        (c: Currency) => c.code === savedCurrency
      );
      if (currency) {
        setSelectedCurrency(currency);
      } else if (availableCurrencies.length > 0) {
        setSelectedCurrency(availableCurrencies[0]);
      }
    } else if (availableCurrencies.length > 0) {
      setSelectedCurrency(availableCurrencies[0]);
    }
  }, [
    settingsData,
    isEnglishEnabled,
    isArabicEnabled,
    defaultLanguage,
    availableCurrencies,
  ]);

  // Fetch exchange rates when currency changes
  useEffect(() => {
    const fetchExchangeRates = async () => {
      if (!selectedCurrency) return;

      try {
        const response = await fetch(
          `/api/currency?base=${selectedCurrency.code}`
        );
        const data = await response.json();

        if (response.ok) {
          setExchangeRates(data.rates);
        } else {
          console.error("Failed to fetch exchange rates:", data.error);
        }
      } catch (error) {
        console.error("Error fetching exchange rates:", error);
      }
    };

    fetchExchangeRates();
  }, [selectedCurrency]);

  // Set mounted after component mounts
  useEffect(() => {
    setMounted(true);
  }, []);

  const setLanguage = (lang: Language) => {
    if (
      (lang === "en" && !isEnglishEnabled) ||
      (lang === "ar" && !isArabicEnabled)
    ) {
      return;
    }

    if (typeof window !== "undefined") {
      localStorage.setItem("selectedLanguage", lang);
    }
    setLanguageState(lang);
  };

  const setCurrency = (code: string) => {
    const currency = availableCurrencies.find((c) => c.code === code);
    if (currency) {
      setSelectedCurrency(currency);
      if (typeof window !== "undefined") {
        localStorage.setItem("selectedCurrency", currency.code);
      }
    }
  };

  const translate = (arabicText: string): string => {
    if (language === "en") {
      return translations[arabicText] || arabicText;
    }
    return arabicText;
  };

  const convertPrice = (amount: number, currency?: string): number => {
    if (selectedCurrency.code === "kwd" && !currency) {
      return amount;
    }

    const currencyCode = currency?.toLowerCase() ?? selectedCurrency.code;

    if (!exchangeRates[currencyCode]) {
      return amount;
    }

    return parseFloat((amount * exchangeRates[currencyCode]).toFixed(2));
  };

  const codeToSymbol = (code: string): string => {
    return availableCurrencies.find((c) => c.code === code)?.symbol ?? "";
  };

  const value = {
    siteInfo,
    language,
    isEnglishEnabled,
    isArabicEnabled,
    defaultLanguage,
    setLanguage,
    translate,
    availablePaymentMethods,
    currency: selectedCurrency.symbol,
    currencyName: selectedCurrency.name,
    currencyCode: selectedCurrency.code,
    selectedCurrency,
    availableCurrencies,
    convertPrice,
    setCurrency,
    codeToSymbol,
    exchangeRates,
    loading: isLoading,
    mounted,
    error: queryError?.message || null,
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};

export default SettingsContext;
