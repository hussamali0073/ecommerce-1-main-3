"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

type Currency = {
  code: string;
  name: string;
  symbol: string;
  isActive?: boolean;
};

export const currencies: Currency[] = [
  { code: "kd", name: "Kuwaiti Dinar", symbol: "د.ك" },
  { code: "usd", name: "US Dollar", symbol: "$" },
  { code: "eur", name: "Euro", symbol: "€" },
  { code: "gbp", name: "British Pound", symbol: "£" },
  { code: "aed", name: "UAE Dirham", symbol: "د.إ" },
  { code: "qar", name: "Qatari Riyal", symbol: "ر.ق" },
  { code: "sar", name: "Saudi Riyal", symbol: "ر.س" },
  { code: "bhd", name: "Bahraini Dinar", symbol: "د.ب" },
  { code: "omr", name: "Omani Rial", symbol: "ر.ع" },
];

interface CurrencyContextType {
  currency: string;
  currencyName: string;
  currencyCode: string;
  exchangeRates: Record<string, number>;
  selectedCurrency: Currency;
  availableCurrencies: Currency[];
  convertPrice: (amount: number, currency?: string) => number;
  setCurrency: (code: string) => void;
  codeToSymbol: (code: string) => string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(
  undefined
);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>(() => {
    if (typeof window !== "undefined") {
      const savedCurrency = localStorage.getItem("selectedCurrency");
      if (savedCurrency) {
        const currency = currencies.find((c) => c.code === savedCurrency);
        if (currency) return currency;
      }
    }
    return currencies[0];
  });

  const [availableCurrencies, setAvailableCurrencies] = useState<Currency[]>(
    []
  );
  const [exchangeRates, setExchangeRates] = useState<Record<string, number>>(
    {}
  );

  useEffect(() => {
    const fetchActiveCurrencies = async () => {
      try {
        const response = await fetch("/api/settings/currencies");
        if (response.ok) {
          const data = await response.json();
          const activeCurrencies = data.currencies.filter(
            (currency: Currency) => currency.isActive
          );
          setAvailableCurrencies(activeCurrencies);

          // If current selected currency is not active, switch to first active currency
          if (
            !activeCurrencies.find(
              (c: Currency) => c.code === selectedCurrency.code
            )
          ) {
            const newCurrency = activeCurrencies[0];
            if (newCurrency) {
              setSelectedCurrency(newCurrency);
              localStorage.setItem("selectedCurrency", newCurrency.code);
            }
          }
        }
      } catch (error) {
        console.error("Error fetching active currencies:", error);
        setAvailableCurrencies(currencies);
      }
    };

    fetchActiveCurrencies();
  }, []);

  const fetchExchangeRates = useCallback(async () => {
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
  }, [selectedCurrency.code]);

  useEffect(() => {
    fetchExchangeRates();
  }, [fetchExchangeRates]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("selectedCurrency", selectedCurrency.code);
    }
  }, [selectedCurrency]);

  const setCurrency = (code: string) => {
    const currency = availableCurrencies.find((c) => c.code === code);
    if (currency) {
      setSelectedCurrency(currency);
    }
  };

  const convertPrice = (amount: number, currency?: string): number => {
    // If the selected currency is KWD, return the original amount
    if (selectedCurrency.code === "kwd" && !currency) {
      return amount;
    }

    const currencyCode = currency?.toLowerCase() ?? selectedCurrency.code;

    // If we don't have exchange rates yet, return the original amount
    if (!exchangeRates[currencyCode]) {
      return amount;
    }

    // Convert from KWD to selected currency using the exchange rate
    return parseFloat((amount * exchangeRates[currencyCode]).toFixed(2));
  };

  const codeToSymbol = (code: string): string => {
    return currencies.find((c) => c.code === code)?.symbol ?? "";
  };

  const value = {
    currency: selectedCurrency.symbol,
    currencyName: selectedCurrency.name,
    currencyCode: selectedCurrency.code,
    exchangeRates,
    selectedCurrency,
    availableCurrencies,
    convertPrice,
    setCurrency,
    codeToSymbol,
  };

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error("useCurrency must be used within a CurrencyProvider");
  }
  return context;
}
