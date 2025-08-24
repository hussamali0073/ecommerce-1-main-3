"use client";

import { useEffect } from "react";
import { useTracking } from "@/hooks/useTracking";

interface TrackingProviderProps {
  children: React.ReactNode;
}

export function TrackingProvider({ children }: TrackingProviderProps) {
  const { isTracking, updateStep } = useTracking();

  useEffect(() => {
    // Initialize tracking when the app loads
    if (isTracking) {
      console.log("Tracking initialized successfully");

      // Set initial step based on current page
      const currentPath = window.location.pathname;

      if (currentPath.includes("/cart")) {
        updateStep("cart");
      } else if (currentPath.includes("/basicInfo")) {
        updateStep("basic");
      } else if (currentPath.includes("/payment")) {
        updateStep("payment-method");
      } else {
        updateStep("cart"); // Default to cart step
      }
    }
  }, [isTracking, updateStep]);

  return <>{children}</>;
}
