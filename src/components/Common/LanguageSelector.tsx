"use client";

import React from "react";
import { useLanguage } from "@/hooks/useCompatibility";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Globe } from "lucide-react";

export default function LanguageSelector() {
  const { language, isEnglishEnabled, isArabicEnabled, setLanguage } =
    useLanguage();

  // Don't show the selector if only one language is enabled
  if (
    (!isEnglishEnabled && isArabicEnabled) ||
    (isEnglishEnabled && !isArabicEnabled)
  ) {
    return null;
  }

  // Don't show if no languages are enabled
  if (!isEnglishEnabled && !isArabicEnabled) {
    return null;
  }

  const languages = [
    ...(isArabicEnabled
      ? [{ code: "ar", name: "ع", fullName: "العربية" }]
      : []),
    ...(isEnglishEnabled
      ? [{ code: "en", name: "EN", fullName: "English" }]
      : []),
  ];

  const currentLanguage = languages.find((lang) => lang.code === language);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="flex items-center gap-2 bg-white border-gray-200 hover:bg-gray-50"
        >
          {/* <Globe className="w-4 h-4" /> */}
          <span className="hidden sm:inline">{currentLanguage?.name}</span>
          <span className="sm:hidden">{currentLanguage?.name}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[120px]">
        {languages.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => setLanguage(lang.code as "ar" | "en")}
            className={`flex items-center gap-2 cursor-pointer ${
              language === lang.code ? "bg-gray-100" : ""
            }`}
          >
            <span>{lang.fullName}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
