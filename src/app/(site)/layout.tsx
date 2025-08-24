"use client";

import { useState, useEffect } from "react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import "@/app/css/sticky.css";
import "@/app/css/style.css";
import PreLoader from "@/components/Common/PreLoader";
import StickyCart from "@/components/stickyCart";
import MessageManager from "@/components/MessageManager";

import { usePathname } from "next/navigation";
import { useLanguage } from "@/hooks/useCompatibility";

import dynamic from "next/dynamic";
import ThemeLoader from "@/components/ThemeLoader";
import { useAppSelector } from "@/redux/store";
import { selectConversion } from "@/redux/features/tracking-slice";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { language, mounted, loading } = useLanguage();

  const conversion = useAppSelector(selectConversion);

  const pathname = usePathname();

  // Show preloader while settings are loading or component isn't mounted
  if (loading || !mounted) {
    return (
      <div>
        <ThemeLoader />
        <PreLoader />
      </div>
    );
  }

  return (
    <div
      style={{
        direction: language === "ar" ? "rtl" : "ltr",
      }}
      className={language === "en" ? "font-sans" : ""}
    >
      <ThemeLoader />

      {/* Message popup for user */}
      <MessageManager userId={conversion.userId || undefined} />

      <div className="space-y-10">
        {pathname !== "/basicInfo" && <Header />}
        {children}
      </div>

      <StickyCart />
      {pathname !== "/basicInfo" && <Footer />}
    </div>
  );
}
