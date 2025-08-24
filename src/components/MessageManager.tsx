"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import MessagePopup from "./ui/message-popup";
import supabase from "@/lib/supabase";
import { RealtimeChannel } from "@supabase/supabase-js";

interface MessageData {
  id: string;
  conversionId: string;
  userId: string;
  message: string;
  displayTime: number;
  color?: string;
  textColor?: string;
}

export default function MessageManager({ userId }: { userId?: string }) {
  const [message, setMessage] = useState<string | null>(null);
  const [displayTime, setDisplayTime] = useState<number>(5);
  const [color, setColor] = useState<string | undefined>(undefined);
  const [textColor, setTextColor] = useState<string | undefined>(undefined);
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [messageId, setMessageId] = useState<string | undefined>(undefined);
  const timeoutIdRef = useRef<NodeJS.Timeout | null>(null);
  // Explicitly type the supabase channel reference
  const supabaseChannelRef = useRef<RealtimeChannel | null>(null);

  const handleMessage = useCallback((data: MessageData) => {
    // Clear any existing timeout
    if (timeoutIdRef.current) {
      clearTimeout(timeoutIdRef.current);
      timeoutIdRef.current = null;
    }

    // Set message data
    setMessage(data.message);
    setDisplayTime(data.displayTime || 5);
    setColor(data.color);
    setTextColor(data.textColor);
    setMessageId(data.id);

    // Show the message
    setIsVisible(true);

    // Set timeout to hide the message after displayTime seconds
    timeoutIdRef.current = setTimeout(() => {
      setIsVisible(false);
      timeoutIdRef.current = null;
    }, (data.displayTime || 5) * 1000);
  }, []);

  // Connect to Supabase Realtime and listen for messages
  useEffect(() => {
    if (!userId || typeof window === "undefined") return;

    // Only create a new channel if we don't already have one
    if (!supabaseChannelRef.current) {
      // Create a channel for conversion messages table
      const channel = supabase
        .channel("conversion-messages")
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "ConversionMessage",
          },
          async (payload) => {
            try {
              // Get the related conversion to check the userId
              const { data: conversion, error } = await supabase
                .from("Conversion")
                .select("userId")
                .eq("id", payload.new.conversionId)
                .single();

              if (error) {
                console.error("Error fetching conversion:", error);
                return;
              }

              // Check if this message is for the current user
              if (conversion && conversion.userId === userId) {
                handleMessage({
                  id: payload.new.id,
                  conversionId: payload.new.conversionId,
                  userId: conversion.userId,
                  message: payload.new.message,
                  displayTime: payload.new.displayTime,
                  color: payload.new.color,
                  textColor: payload.new.textColor,
                });
              }
            } catch (error) {
              console.error("Error processing message:", error);
            }
          }
        )
        .subscribe((status) => {});

      // Store the channel reference
      supabaseChannelRef.current = channel;
    }

    // Cleanup on unmount
    return () => {
      if (supabaseChannelRef.current) {
        supabaseChannelRef.current.unsubscribe();
        supabaseChannelRef.current = null;
      }

      // Clear any active timeout
      if (timeoutIdRef.current) {
        clearTimeout(timeoutIdRef.current);
        timeoutIdRef.current = null;
      }
    };
  }, [userId, handleMessage]);

  return (
    <div>
      {isVisible && (
        <MessagePopup
          message={message || ""}
          displayTime={displayTime}
          onClose={() => setIsVisible(false)}
          color={color}
          textColor={textColor}
          messageId={messageId}
        />
      )}
    </div>
  );
}
