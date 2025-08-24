"use client";

import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, EyeIcon, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { UAParser } from "ua-parser-js";

export type Conversion = {
  id: string;
  userId: string;
  userAgent: string;
  ip: string;
  domain: string;
  currentStep: string;
  createdAt: string;
  updatedAt: string;
  products: any[];
  amount: number;
  currency: string;
  customerName: string;
  customerPhone: string;
  paymentMethod: string;
  completed: boolean;
  otpCode?: string;
  hasUserPaid: boolean;
  messages: any;
};

export const columns = (
  handleViewDetails: (conversion: Conversion) => void,
  isUserOnline: (userId: string) => boolean,
  handleSendMessage: (conversion: Conversion) => void
): ColumnDef<Conversion>[] => [
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const conversion = row.original;
      const online = isUserOnline(conversion.userId);
      const messages = conversion.messages;
      const conversionId = conversion.id;

      // Count messages for this conversion
      const messageCount = Array.isArray(messages)
        ? messages?.filter(
            (message: any) => message.conversionId === conversionId
          ).length || 0
        : messages?.conversionId === conversionId
        ? 1
        : 0;

      return (
        <div className="flex flex-col items-center justify-center gap-5">
          <EyeIcon
            className="h-4 w-4 mr-1 text-blue-600 hover:text-blue-900 cursor-pointer"
            onClick={() => handleViewDetails(conversion)}
          />
          <div className="relative">
            <MessageSquare
              className="h-4 w-4 mr-1 text-green-600 hover:text-green-900 cursor-pointer"
              onClick={() => handleSendMessage(conversion)}
            />
            {messageCount > 0 && (
              <div className="absolute -top-2 -right-2 min-w-[18px] h-[18px] bg-red-500 text-white text-xs rounded-full flex items-center justify-center px-1 font-medium">
                {messageCount}
              </div>
            )}
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "userAgent",
    header: "Device & Browser",
    cell: ({ row }) => {
      const userAgent = row.getValue("userAgent")?.toString() || "";

      if (!userAgent || userAgent === "Unknown") {
        return <div className="text-gray-500 text-sm">Unknown</div>;
      }

      const parser = new UAParser(userAgent);
      const browser = parser.getBrowser();
      const os = parser.getOS();
      const device = parser.getDevice();

      const browserName = browser.name || "Unknown Browser";
      const browserVersion = browser.version
        ? ` ${browser.version.split(".")[0]}`
        : "";
      const osName = os.name || "Unknown OS";
      const osVersion = os.version ? ` ${os.version.split(".")[0]}` : "";
      const deviceType = device.type || "desktop";
      const deviceModel = device.model || "";

      return (
        <div className="space-y-1 w-24">
          <div className="grid grid-cols-1 gap-2">
            <Badge variant="secondary" className="text-xs w-full">
              {browserName}
              {browserVersion}
            </Badge>
            <Badge variant="outline" className="text-xs w-full">
              {deviceType === "mobile"
                ? "📱"
                : deviceType === "tablet"
                ? "📱"
                : "💻"}{" "}
              {deviceType}
            </Badge>
            <Badge className="text-xs text-white w-full">
              {osName}
              {osVersion}
            </Badge>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "ip",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          IP
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const ip = row.getValue("ip") as string;
      return <div className="text-left truncate w-28">{ip}</div>;
    },
  },
  {
    accessorKey: "currentStep",
    header: "Status",
    cell: ({ row }) => {
      let step = row.getValue("currentStep") as string;
      if (step == "payment-method") {
        step = "method";
      }

      if (step == "payment-details") {
        step = "payment";
      }
      const hasUserPaid = row.original.hasUserPaid;

      return (
        <Badge
          variant={"outline"}
          className={cn(
            "w-fit truncate",
            hasUserPaid
              ? "bg-purple-100 text-purple-800"
              : step === "cart"
              ? "bg-green-100 text-green-800"
              : step === "basic"
              ? "bg-blue-100 text-blue-800"
              : step === "method"
              ? "bg-yellow-100 text-yellow-800"
              : "bg-red-100 text-red-800"
          )}
        >
          {`${step.charAt(0).toUpperCase() + step.slice(1)}${
            hasUserPaid ? " • 💰" : ""
          }`}
        </Badge>
      );
    },
  },
  {
    accessorKey: "customerName",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Name
          <ArrowUpDown className="h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const name = row.getValue("customerName") as string;
      return <div className="text-left font-medium">{name}</div>;
    },
  },
  {
    accessorKey: "amount",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Amount
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("amount"));
      const currency = row.original.currency;
      return (
        <div className="text-center font-medium">
          {currency} {amount.toFixed(2)}
        </div>
      );
    },
  },
  {
    accessorKey: "customerPhone",
    header: "Phone",
    cell: ({ row }) => (
      <div className="text-left">{row.getValue("customerPhone")}</div>
    ),
  },
  {
    accessorKey: "paymentMethod",
    header: "Payment Method",
    cell: ({ row }) => {
      const paymentMethod = row.original.paymentMethod;

      return (
        <div className="flex flex-col">
          <div>{paymentMethod}</div>
        </div>
      );
    },
  },
  {
    accessorKey: "updatedAt",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Last Updated
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      return (
        <div className="text-left">
          {new Date(row.original.updatedAt).toLocaleString()}
        </div>
      );
    },
  },
];
