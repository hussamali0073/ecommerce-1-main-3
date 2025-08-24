"use client";

import { useEffect } from "react";
import { trackVisitor } from "@/lib/utils/visitor";
import { useAppSelector } from "@/redux/store";
import { selectConversion } from "@/redux/features/tracking-slice";

export default function VisitorTracker() {
  const conversion = useAppSelector(selectConversion);
  useEffect(() => {
    try {
      trackVisitor({ userId: conversion.userId });
    } catch (error) {
      throw error;
    }

    return () => {
      console.log("VisitorTracker unmounted");
    };
  }, []);

  return null;
}
