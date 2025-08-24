"use client";

import React, { useState, useEffect } from "react";
import { Switch } from "@/components/ui/switch";

import { Button } from "@/components/ui/button";

type CurrencyWithStatus = {
  code: string;
  name: string;
  symbol: string;
  isActive: boolean;
};

export default function CurrencyManager() {
  const [currenciesList, setCurrenciesList] = useState<CurrencyWithStatus[]>(
    []
  );
  const [tempCurrenciesList, setTempCurrenciesList] = useState<
    CurrencyWithStatus[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updating, setUpdating] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    fetchCurrencies();
  }, []);

  const fetchCurrencies = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/settings/currencies");
      if (!response.ok) {
        throw new Error("Failed to fetch currencies");
      }
      const data = await response.json();
      setCurrenciesList(data.currencies);
      setTempCurrenciesList(data.currencies);
      setHasChanges(false);
    } catch (err: any) {
      setError(err.message || "An error occurred while fetching currencies");
    } finally {
      setLoading(false);
    }
  };

  const handleCurrencyToggle = (currencyCode: string, isActive: boolean) => {
    const updatedCurrencies = tempCurrenciesList.map((currency) =>
      currency.code === currencyCode ? { ...currency, isActive } : currency
    );
    setTempCurrenciesList(updatedCurrencies);
    setHasChanges(true);
  };

  const handleApplyChanges = async () => {
    try {
      setUpdating(true);
      setError("");
      setSuccess("");

      const response = await fetch("/api/settings/currencies", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currencies: tempCurrenciesList,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update currency status");
      }

      setCurrenciesList(tempCurrenciesList);
      setSuccess("Currency settings updated successfully");
      setHasChanges(false);
    } catch (err: any) {
      setError(
        err.message || "An error occurred while updating currency status"
      );
    } finally {
      setUpdating(false);
    }
  };

  const handleCancelChanges = () => {
    setTempCurrenciesList(currenciesList);
    setHasChanges(false);
  };

  if (loading) {
    return <div>Loading currencies...</div>;
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-medium text-gray-900">Manage Currencies</h2>
      {error && (
        <div className="p-3 bg-red-100 text-red-700 rounded">{error}</div>
      )}
      {success && (
        <div className="p-3 bg-green-100 text-green-700 rounded">{success}</div>
      )}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {tempCurrenciesList.map((currency) => (
          <div
            key={currency.code}
            className="flex items-center justify-between p-4 bg-white rounded-lg shadow"
          >
            <span className="text-lg font-medium">{currency.symbol}</span>
            <p className="text-sm text-gray-500">
              {currency.code.toUpperCase()}
            </p>
            <Switch
              checked={currency.isActive}
              onCheckedChange={(checked) =>
                handleCurrencyToggle(currency.code, checked)
              }
              disabled={updating}
            />
          </div>
        ))}
      </div>

      {hasChanges && (
        <div className="flex justify-end space-x-3 mt-4">
          <Button
            variant="outline"
            onClick={handleCancelChanges}
            disabled={updating}
          >
            Cancel
          </Button>
          <Button
            onClick={handleApplyChanges}
            disabled={updating}
            className="bg-theme-main hover:bg-theme-main/90"
          >
            {updating ? "Applying..." : "Apply Changes"}
          </Button>
        </div>
      )}
    </div>
  );
}
