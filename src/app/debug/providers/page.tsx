"use client";

import React, { useEffect } from "react";
import { useCurrency } from "@/hooks/useCompatibility";

export default function ProvidersDebugPage() {
  // Log when this component mounts
  useEffect(() => {
    console.log("ProvidersDebugPage mounted");
  }, []);

  let currencyData;
  let error;

  try {
    const currencyContext = useCurrency();
    currencyData = {
      currency: currencyContext.currency,
      currencyName: currencyContext.currencyName,
    };
    console.log("Currency context data:", currencyData);
  } catch (err) {
    error = err.message;
    console.error("Error accessing currency context:", err);
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Providers Debug Page</h1>

      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-2">Currency Context</h2>
        {error ? (
          <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded mb-4">
            <p className="font-bold">Error:</p>
            <p>{error}</p>
          </div>
        ) : (
          <div className="p-4 bg-green-100 border border-green-400 text-green-700 rounded mb-4">
            <p className="font-bold">Context working properly!</p>
            <pre className="mt-2 p-2 bg-white rounded">
              {JSON.stringify(currencyData, null, 2)}
            </pre>
          </div>
        )}
      </div>

      <div className="mt-4">
        <p className="text-sm text-gray-600">
          This page helps diagnose issues with React contexts in the
          application. Check the browser console for additional debug
          information.
        </p>
      </div>
    </div>
  );
}
