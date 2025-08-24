import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";

export interface NotificationProps {
  id: string;
  title: string;
  message: string;
  type?: "basic" | "payment-details" | "info" | "otp";
  action?: "view";
  onClose?: () => void;
  onAction?: (id: string, action: string) => void;
  autoClose?: boolean;
  autoCloseDelay?: number;
  sound?: string | boolean; // Path to sound file or boolean to enable/disable sound
}

const Notification = ({
  id,
  title,
  message,
  type = "info",
  action = "view",
  onClose,
  onAction,
  autoClose = true,
  autoCloseDelay = 5000,
}: NotificationProps) => {
  const [isVisible, setIsVisible] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (autoClose) {
      const timeout = setTimeout(() => {
        handleClose();
      }, autoCloseDelay);

      return () => clearTimeout(timeout);
    }
  }, [autoClose, autoCloseDelay]);

  const handleClose = () => {
    setIsVisible(false);
    if (onClose) onClose();
  };

  const handleAction = () => {
    if (onAction) {
      onAction(id, action);
    } else {
      router.push(`/dashboard/conversions?id=${id}&action=${action}`);
    }
    handleClose();
  };

  // Determine background color based on type
  const getBgColor = () => {
    switch (type) {
      case "basic":
        return "bg-blue-50 border-blue-200";
      case "payment-details":
        return "bg-green-50 border-green-200";
      case "otp":
        return "bg-purple-50 border-purple-200";
      default:
        return "bg-gray-50 border-gray-200";
    }
  };

  // Determine text color based on type
  const getTextColor = () => {
    switch (type) {
      case "basic":
        return "text-blue-700";
      case "payment-details":
        return "text-green-700";
      case "otp":
        return "text-purple-700";
      default:
        return "text-gray-700";
    }
  };

  if (!isVisible) return null;

  return (
    <div
      className={`shadow-lg rounded-lg border p-4 ${getBgColor()} transition-all duration-300 ease-in-out w-full sm:w-96 md:w-80`}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? "translateX(0)" : "translateX(100%)",
        maxWidth: "calc(100vw - 2rem)", // Prevent overflow on small screens
      }}
    >
      <div className="flex justify-between items-start">
        <div className={`font-medium ${getTextColor()}`}>{title}</div>
        <button
          onClick={handleClose}
          className="ml-4 text-gray-400 hover:text-gray-600"
        >
          <X size={16} />
        </button>
      </div>
      <div className="mt-2 text-sm text-gray-500">{message}</div>
      <div className="mt-3 flex justify-end">
        <button
          onClick={handleAction}
          className={`px-3 py-1 text-xs font-medium rounded-md ${getTextColor()} hover:bg-opacity-20 transition-colors duration-200`}
        >
          View Details
        </button>
      </div>
    </div>
  );
};

export default Notification;
