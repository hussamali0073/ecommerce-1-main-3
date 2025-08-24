"use client";

import React from "react";
import { useCurrency } from "@/hooks/useCompatibility";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

interface CurrencySwitcherProps {
  onCurrencyChange?: (checked: boolean) => void;
  className?: string;
}

export default function CurrencySwitcher({
  onCurrencyChange,
  className,
}: CurrencySwitcherProps) {
  const { availableCurrencies } = useCurrency();

  return (
    <div className={`space-y-4 ${className}`}>
      <h3 className="text-sm font-medium">Available Currencies</h3>
      <div className="space-y-3">
        {availableCurrencies.map((currency) => (
          <div
            key={currency.code}
            className="flex items-center justify-between"
          >
            <div className="flex items-center space-x-2">
              <Switch
                id={`currency-${currency.code}`}
                checked={currency.code === currency.code}
                onCheckedChange={onCurrencyChange}
              />
              <Label
                htmlFor={`currency-${currency.code}`}
                className="flex items-center gap-2"
              >
                <span className="font-medium">{currency.symbol}</span>
                <span className="text-gray-500">{currency.name}</span>
              </Label>
            </div>
            {currency.code === currency.code ? (
              <span className="text-xs text-green-600 font-medium">Active</span>
            ) : (
              <span className="text-xs text-red-600 font-medium">Inactive</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
