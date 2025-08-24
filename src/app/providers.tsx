"use client";

import { ReactNode, useEffect } from "react";
import { SettingsProvider } from "@/context/SettingsContext";
import ThemeLoader from "@/components/ThemeLoader";

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  useEffect(() => {
    console.log("Providers component mounted");
  }, []);

  return (
    <SettingsProvider>
      <ThemeLoader />
      {children}
    </SettingsProvider>
  );
}
