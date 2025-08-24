"use client";
import { Rotate3DIcon } from "lucide-react";
import React, { useState, useEffect, useCallback } from "react";

type Currency = {
  code: string;
  name: string;
  symbol: string;
};

type ExchangeRates = {
  [key: string]: number;
};

const commonCurrencies: Currency[] = [
  { code: "kwd", name: "Kuwaiti Dinar", symbol: "د.ك" },
  { code: "usd", name: "US Dollar", symbol: "$" },
  { code: "eur", name: "Euro", symbol: "€" },
  { code: "gbp", name: "British Pound", symbol: "£" },
  { code: "jpy", name: "Japanese Yen", symbol: "¥" },
  { code: "aud", name: "Australian Dollar", symbol: "A$" },
  { code: "cad", name: "Canadian Dollar", symbol: "C$" },
  { code: "chf", name: "Swiss Franc", symbol: "CHF" },
  { code: "cny", name: "Chinese Yuan", symbol: "¥" },
  { code: "inr", name: "Indian Rupee", symbol: "₹" },
  { code: "sar", name: "Saudi Riyal", symbol: "﷼" },
];

const CurrencyConverter = () => {
  const [amount, setAmount] = useState<string>("1");
  const [fromCurrency, setFromCurrency] = useState<string>("kwd");
  const [toCurrency, setToCurrency] = useState<string>("usd");
  const [exchangeRates, setExchangeRates] = useState<ExchangeRates>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [result, setResult] = useState<number | null>(null);

  useEffect(() => {
    fetchExchangeRates();
  }, []);

  const convertCurrency = useCallback(async () => {
    if (!amount || isNaN(Number(amount))) {
      setResult(null);
      return;
    }

    try {
      if (!exchangeRates[fromCurrency] || !exchangeRates[toCurrency]) {
        setResult(null);
        return;
      }

      // Convert to base currency (USD) first, then to target currency
      const amountInUSD = parseFloat(amount) / exchangeRates[fromCurrency];
      const convertedAmount = amountInUSD * exchangeRates[toCurrency];

      setResult(convertedAmount);
    } catch (error) {
      setResult(null);
    }
  }, [amount, exchangeRates, fromCurrency, toCurrency]);

  useEffect(() => {
    if (Object.keys(exchangeRates).length > 0) {
      convertCurrency();
    }
  }, [amount, fromCurrency, toCurrency, exchangeRates, convertCurrency]);

  const fetchExchangeRates = async () => {
    try {
      setLoading(true);
      // Using our internal API for exchange rates
      const response = await fetch("/api/currency");
      const data = await response.json();

      if (response.ok) {
        setExchangeRates(data.rates);
        setError("");
      } else {
        throw new Error("Failed to fetch exchange rates");
      }
    } catch (error) {
      setError("Could not load exchange rates. Using demo data instead.");
      // Demo exchange rates for fallback
      setExchangeRates({
        USD: 1,
        EUR: 0.91,
        GBP: 0.78,
        JPY: 149.82,
        AUD: 1.51,
        CAD: 1.36,
        CHF: 0.89,
        CNY: 7.24,
        INR: 83.15,
        SAR: 3.75,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSwapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h2 className="text-lg font-medium text-gray-900 mb-4">
        Currency Converter
      </h2>

      {error && <div className="mb-4 text-sm text-red-500">{error}</div>}

      <div className="space-y-4">
        <div>
          <label
            htmlFor="amount"
            className="block text-sm font-medium text-gray-700"
          >
            Amount
          </label>
          <input
            type="number"
            id="amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue focus:border-blue"
            placeholder="Enter amount"
            min="0"
            step="0.01"
          />
        </div>

        <div className="flex flex-col items-center justify-between gap-2">
          <select
            id="fromCurrency"
            value={fromCurrency}
            onChange={(e) => setFromCurrency(e.target.value)}
            className="mt-1 block w-[200px] pl-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue focus:border-blue"
          >
            {commonCurrencies.map((currency) => (
              <option key={currency.code} value={currency.code}>
                {currency.code} - {currency.name}
              </option>
            ))}
          </select>

          <button
            onClick={handleSwapCurrencies}
            className="inline-flex items-center justify-center p-2 border border-transparent rounded-md shadow-sm text-white bg-theme-main hover:bg-theme-main focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue"
          >
            <Rotate3DIcon className="w-4 h-4" />
          </button>

          <select
            id="toCurrency"
            value={toCurrency}
            onChange={(e) => setToCurrency(e.target.value)}
            className="mt-1 block w-[200px] pl-3 pr-10 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue focus:border-blue"
          >
            {commonCurrencies.map((currency) => (
              <option key={currency.code} value={currency.code}>
                {currency.code} - {currency.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 p-4 bg-gray-50 rounded-md">
        <div className="flex justify-center items-center space-x-1">
          <span className="text-sm text-gray-500">
            {amount} {fromCurrency.toUpperCase()} =
          </span>
          {loading ? (
            <div className="animate-pulse h-6 w-24 bg-gray-200 rounded"></div>
          ) : (
            <span className="text-lg font-semibold text-gray-900">
              {result !== null ? result.toFixed(2) : "--"}{" "}
              {toCurrency.toUpperCase()}
            </span>
          )}
        </div>
        <div className="mt-2 text-xs text-gray-500 text-center">
          {loading ? (
            <div className="animate-pulse h-4 w-full bg-gray-200 rounded"></div>
          ) : (
            <span>
              1 {fromCurrency.toUpperCase()} ={" "}
              {exchangeRates[toCurrency] / exchangeRates[fromCurrency]}{" "}
              {toCurrency.toUpperCase()}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default CurrencyConverter;
