"use client";

import React from "react";
import { useCurrency } from "@/hooks/useCompatibility";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

export default function CurrencySelector() {
  const { currency, setCurrency, availableCurrencies } = useCurrency();

  const selectedCurrency = availableCurrencies.find(
    (c) => c.symbol === currency
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          disabled={availableCurrencies.length === 1}
          variant="default"
          className="w-[50px] bg-theme-main disabled:opacity-100"
        >
          {selectedCurrency?.code.toUpperCase()}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {availableCurrencies.map((curr) => (
          <DropdownMenuItem
            key={curr.code}
            onClick={() => setCurrency(curr.code)}
          >
            <div className="flex items-center gap-2">
              <span>{curr.symbol}</span>
              <span>{curr.name}</span>
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
