"use client";

import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface MessagePopupProps {
  message: string;
  displayTime: number; // in seconds
  color?: string;
  textColor?: string;
  onClose?: () => void;
  messageId?: string; // Added messageId prop for database reference
}

export default function MessagePopup({
  message,
  displayTime,
  color = "#f7ebda",
  textColor = "#000",
  onClose,
  messageId,
}: MessagePopupProps) {
  const [isVisible, setIsVisible] = useState(true);

  // Function to delete message from database
  const deleteMessageFromDatabase = async (id: string) => {
    if (!id) return;

    try {
      const response = await fetch("/api/conversions/delete-message", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ messageId: id }),
      });

      const data = await response.json();
      if (!data.success) {
        console.error("Failed to delete message:", data.message);
      }
    } catch (error) {
      console.error("Error deleting message:", error);
    }
  };

  useEffect(() => {
    if (isVisible && displayTime > 0) {
      const timer = setTimeout(() => {
        handleClose();
      }, displayTime * 1000);

      return () => clearTimeout(timer);
    }
  }, [isVisible, displayTime]);

  const handleClose = () => {
    setIsVisible(false);

    // // If messageId is provided, delete it from the database
    // if (messageId) {
    //   deleteMessageFromDatabase(messageId);
    // }

    if (onClose) onClose();
  };

  if (!isVisible) return null;

  console.log(textColor);

  return (
    <div
      style={{
        position: "fixed",
        top: "1.25rem",
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 50,
        animation: "slide-down 0.3s ease-out",
        maxWidth: "20rem",
        width: "100%",
      }}
    >
      <div style={{ position: "relative" }}>
        <div
          style={{
            borderRadius: "1.5rem",
            padding: "1rem",
            boxShadow:
              "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
            position: "relative",
            backgroundColor: color,
          }}
        >
          <div
            style={{
              position: "absolute",
              bottom: "0",
              right: "1.5rem",
              width: "1.5rem",
              height: "1.5rem",
              transform: "rotate(45deg) translateY(0.75rem)",
              backgroundColor: color,
            }}
          ></div>

          <div
            style={{
              paddingLeft: "0.75rem",
              paddingRight: "0.75rem",
              paddingTop: "0.5rem",
              paddingBottom: "0.5rem",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontWeight: "500",
                color: textColor,
              }}
            >
              {message}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
