// Compatibility hooks for existing components
// These provide the same interface as the old contexts while using the new unified SettingsContext

import { useSettings } from "@/context/SettingsContext";

// Language context compatibility
export function useLanguage() {
  const {
    language,
    isEnglishEnabled,
    isArabicEnabled,
    defaultLanguage,
    loading,
    mounted,
    setLanguage,
    translate,
  } = useSettings();

  return {
    language,
    isEnglishEnabled,
    isArabicEnabled,
    defaultLanguage,
    translations: {}, // This is handled internally now
    loading,
    mounted,
    setLanguage,
    translate,
    refreshTranslations: () => {}, // No longer needed with unified context
  };
}

// Site info context compatibility
export function useSiteInfo() {
  const { siteInfo, loading, error } = useSettings();

  return {
    siteInfo,
    setSiteInfo: () => {}, // Read-only for client components
    loading,
    error,
  };
}

// Currency context compatibility
export function useCurrency() {
  const {
    currency,
    currencyName,
    currencyCode,
    exchangeRates,
    selectedCurrency,
    availableCurrencies,
    convertPrice,
    setCurrency,
    codeToSymbol,
  } = useSettings();

  return {
    currency,
    currencyName,
    currencyCode,
    exchangeRates,
    selectedCurrency,
    availableCurrencies,
    convertPrice,
    setCurrency,
    codeToSymbol,
  };
}

// Payment methods context compatibility
export function usePaymentMethods() {
  const { availablePaymentMethods, loading, error } = useSettings();

  return {
    availablePaymentMethods,
    setAvailablePaymentMethods: () => {}, // Read-only for client components
    loading,
    error,
  };
}
