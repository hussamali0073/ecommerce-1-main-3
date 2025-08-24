"use client";

import React from "react";
import { useCurrency } from "@/hooks/useCompatibility";

export default function DebugPage() {
  let currency;
  let error;

  try {
    const context = useCurrency();
    currency = context.currency;
  } catch (err) {
    error = err.message;
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Currency Context Debug</h1>
      {error ? (
        <div className="p-4 bg-red-100 text-red-700 rounded mb-4">
          <p className="font-bold">Error:</p>
          <p>{error}</p>
        </div>
      ) : (
        <div className="p-4 bg-green-100 text-green-700 rounded mb-4">
          <p className="font-bold">Context working properly!</p>
          <p>Current currency: {currency}</p>
        </div>
      )}
    </div>
  );
}
