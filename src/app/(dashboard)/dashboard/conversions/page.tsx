"use client";

import React, {
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  useRef,
} from "react";
import ConversionDetailsModal from "./components/ConversionDetailsModal";
import SendMessageModal from "./components/SendMessageModal";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { DataTable } from "./components/data-table";
import {
  columns,
  type Conversion as ConversionTableType,
} from "./components/columns";
import supabase from "@/lib/supabase";
import {
  RealtimeChannel,
  RealtimePostgresChangesPayload,
} from "@supabase/supabase-js";
import NotificationsManager, {
  showNotification,
  setNotificationActionHandler,
} from "@/components/ui/notifications-manager";
import { Volume2, VolumeX } from "lucide-react";
import { toast } from "sonner";

interface ConversionStep {
  id: string;
  stepType: string;
  data: any;
  timestamp: string;
}

interface Conversion {
  id: string;
  userId?: string;
  userAgent?: string;
  ip: string;
  domain: string;
  currentStep: string;
  createdAt: string;
  updatedAt: string;
  completed: boolean;
  steps: ConversionStep[];
}

const ConversionsPage = ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) => {
  const [conversions, setConversions] = useState<ConversionTableType[]>([]);
  const [filteredConversions, setFilteredConversions] = useState<
    ConversionTableType[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedConversion, setSelectedConversion] =
    useState<Conversion | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCleaningUp, setIsCleaningUp] = useState(false);
  const [cleanupResult, setCleanupResult] = useState<{
    message: string;
    duplicatesFound: number;
  } | null>(null);
  const [onlineUsers, setOnlineUsers] = useState<Record<string, boolean>>({});
  const [eventSource, setEventSource] = useState<EventSource | null>(null);
  const [shownNotifications, setShownNotifications] = useState<Set<string>>(
    new Set()
  );
  const [notificationSoundEnabled, setNotificationSoundEnabled] =
    useState<boolean>(true);
  const [isMessageModalOpen, setIsMessageModalOpen] = useState(false);
  const [selectedConversionForMessage, setSelectedConversionForMessage] =
    useState<ConversionTableType | null>(null);

  // Filters
  const [stepFilter, setStepFilter] = useState<string>("");
  const [completedFilter, setCompletedFilter] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const stepOptions = [
    { value: "", label: "All steps" },
    { value: "cart", label: "Cart" },
    { value: "basic", label: "Basic Details" },
    { value: "payment-details", label: "payment-details" },
  ];

  const statusOptions = [
    { value: "", label: "All statuses" },
    { value: "true", label: "Completed" },
    { value: "false", label: "Pending" },
  ];

  const { id, action } = use(searchParams);

  // Add ref to store Supabase channel
  const channelRef = useRef<RealtimeChannel | null>(null);

  // Modified Supabase channel setup with proper cleanup
  useEffect(() => {
    // Create the channel only once
    const channel = supabase
      .channel("custom-all-channel")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "Conversion" },
        async (payload) => {
          try {
            const newData = payload.new as { id: string };
            if (!newData?.id) {
              console.error("Invalid payload received:", payload);
              return;
            }

            // Fetch complete conversion data including steps
            const response = await fetch(`/api/conversions/${newData.id}`, {
              credentials: "include",
            });

            if (!response.ok) {
              throw new Error(
                `Failed to fetch conversion details: ${response.status}`
              );
            }

            const data = await response.json();
            if (!data.success) {
              throw new Error(
                data.message || "Failed to fetch conversion details"
              );
            }

            const processedConversion = getLastStepData(
              data.conversion,
              data.messages
            );

            // Update main conversions list - remove existing entry if present and add new one
            setConversions((prev) => {
              const withoutDuplicate = prev.filter(
                (conv) => conv.id !== processedConversion.id
              );
              return [processedConversion, ...withoutDuplicate];
            });

            // Check if the new conversion matches current filters before updating filtered list
            const matchesStepFilter =
              !stepFilter || processedConversion.currentStep === stepFilter;
            const matchesCompletedFilter =
              !completedFilter ||
              processedConversion.completed.toString() === completedFilter;
            const matchesSearchQuery =
              !searchQuery ||
              processedConversion.ip.includes(searchQuery) ||
              processedConversion.domain.includes(searchQuery) ||
              processedConversion.id.includes(searchQuery) ||
              processedConversion.customerName
                .toLowerCase()
                .includes(searchQuery.toLowerCase()) ||
              processedConversion.customerPhone.includes(searchQuery);

            if (
              matchesStepFilter &&
              matchesCompletedFilter &&
              matchesSearchQuery
            ) {
              // Update filtered list - remove existing entry if present and add new one
              setFilteredConversions((prev) => {
                const withoutDuplicate = prev.filter(
                  (conv) => conv.id !== processedConversion.id
                );
                return [processedConversion, ...withoutDuplicate];
              });
            } else {
              // If it doesn't match filters, ensure it's removed from filtered list if it exists
              setFilteredConversions((prev) =>
                prev.filter((conv) => conv.id !== processedConversion.id)
              );
            }

            // Add user to online status check if applicable
            if (
              processedConversion.userId &&
              processedConversion.userId !== "Anonymous" &&
              !onlineUsers.hasOwnProperty(processedConversion.userId)
            ) {
              checkOnlineStatus(processedConversion.userId);
            }

            // Show notification for basic, payment, and OTP steps
            if (
              processedConversion.currentStep === "basic" ||
              processedConversion.currentStep === "payment-details"
            ) {
              // Create a unique notification ID
              const notificationKey = `${processedConversion.id}-${processedConversion.currentStep}`;

              // Check if we've already shown this notification
              if (shownNotifications.has(notificationKey)) {
                console.log("Already shown notification for:", notificationKey);
                return;
              }

              // Add to shown notifications
              setShownNotifications((prev) => {
                const newSet = new Set(prev);
                newSet.add(notificationKey);
                // Limit set size to prevent memory issues
                if (newSet.size > 100) {
                  const iterator = newSet.values();
                  newSet.delete(iterator.next().value); // Remove oldest entry
                }
                return newSet;
              });

              // Create notification message based on step type
              let title = "";
              let message = "";

              if (processedConversion.currentStep === "basic") {
                title = "New Customer Details";
                message = `${
                  processedConversion.customerName || "New customer"
                } has entered their details`;
                if (processedConversion.customerPhone) {
                  message += ` (${processedConversion.customerPhone})`;
                }
                if (processedConversion.amount > 0) {
                  message += ` - Order total: $${processedConversion.amount.toFixed(
                    2
                  )}`;
                }
              } else if (
                processedConversion.currentStep === "payment-details"
              ) {
                // Find the payment step to check for OTP
                const paymentStep = data.conversion.steps.find(
                  (step: any) => step.stepType === "payment-details"
                );

                // Regular payment notification
                title = "New Payment";
                message = `${
                  processedConversion.customerName || "A customer"
                } has made a payment`;
                message += ` via ${processedConversion.paymentMethod}`;
                if (processedConversion.amount > 0) {
                  message += ` - Amount: $${processedConversion.amount.toFixed(
                    2
                  )}`;
                }

                // Show the regular payment notification
                showNotification({
                  id: processedConversion.id,
                  title,
                  message,
                  type: processedConversion.currentStep,
                  action: "view",
                  sound: notificationSoundEnabled,
                });

                // Return here to prevent duplicate notifications
                return;
              }

              // Show the notification for non-payment steps
              showNotification({
                id: processedConversion.id,
                title,
                message,
                type: processedConversion.currentStep,
                action: "view",
                sound: notificationSoundEnabled,
              });
            }
          } catch (error) {
            console.error("Error processing conversion update:", error);
          }
        }
      )
      // Add listener for ConversionStep updates to handle OTP additions
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "ConversionStep",
        },
        async (payload) => {
          const stepData = payload.new as any;
          if (
            !stepData?.id ||
            !stepData.conversionId ||
            stepData.stepType !== "otp"
          ) {
            // Only handle otp step updates
            return;
          }

          // Fetch complete conversion data including the updated step
          const response = await fetch(
            `/api/conversions/${stepData.conversionId}`,
            {
              credentials: "include",
            }
          );

          if (!response.ok) {
            console.log(response);
            throw new Error(
              `Failed to fetch conversion details: ${response.status}`
            );
          }

          const data = await response.json();
          if (!data.success) {
            throw new Error(
              data.message || "Failed to fetch conversion details"
            );
          }

          // Find the payment step that was updated
          const otpStep = data.conversion.steps.find(
            (step: any) => step.id === stepData.id && step.stepType === "otp"
          );

          const otpCode = otpStep?.data?.formData?.current_otp;

          // Check if this update included an OTP
          if (otpCode) {
            const processedConversion = getLastStepData(
              data.conversion,
              data.messages
            );

            const notificationKey = `${stepData.conversionId}-otp-${
              otpCode || Date.now()
            }`;

            // Check if we've already shown this notification
            if (shownNotifications.has(notificationKey)) {
              console.log(
                "Already shown notification for OTP:",
                notificationKey
              );
              return;
            }

            // Add to shown notifications
            setShownNotifications((prev) => {
              const newSet = new Set(prev);
              newSet.add(notificationKey);
              if (newSet.size > 100) {
                const iterator = newSet.values();
                newSet.delete(iterator.next().value);
              }
              return newSet;
            });

            // Create notification message for OTP
            const title = "New OTP Verification";

            const message = `For Customer: ${processedConversion.customerName} Code: ${otpCode}`;

            // Show notification with OTP sound
            showNotification({
              id: processedConversion.id,
              title,
              message,
              type: "otp", // Use "otp" type for styling and sound
              action: "view",
              sound: notificationSoundEnabled,
            });

            // Update conversions list with the updated data
            setConversions((prev) => {
              const withoutDuplicate = prev.filter(
                (conv) => conv.id !== processedConversion.id
              );
              return [processedConversion, ...withoutDuplicate];
            });

            const matchesStepFilter =
              !stepFilter || processedConversion.currentStep === stepFilter;
            const matchesCompletedFilter =
              !completedFilter ||
              processedConversion.completed.toString() === completedFilter;
            const matchesSearchQuery =
              !searchQuery ||
              processedConversion.ip.includes(searchQuery) ||
              processedConversion.domain.includes(searchQuery) ||
              processedConversion.id.includes(searchQuery) ||
              processedConversion.customerName
                .toLowerCase()
                .includes(searchQuery.toLowerCase()) ||
              processedConversion.customerPhone.includes(searchQuery);

            if (
              matchesStepFilter &&
              matchesCompletedFilter &&
              matchesSearchQuery
            ) {
              setFilteredConversions((prev) => {
                const withoutDuplicate = prev.filter(
                  (conv) => conv.id !== processedConversion.id
                );
                return [processedConversion, ...withoutDuplicate];
              });
            }
          }
        }
      )
      .subscribe();

    // Store the channel reference
    channelRef.current = channel;

    // Cleanup: Unsubscribe when component unmounts
    return () => {
      if (channelRef.current) {
        console.log("Cleaning up Supabase channel subscription");
        channelRef.current.unsubscribe();
        channelRef.current = null;
      }
    };
  }, []); // Empty dependency array means this runs once on mount

  // Mock data for when the API call fails
  const MOCK_CONVERSIONS = useMemo(
    () => [
      {
        id: "mock1",
        userId: "user1",
        userAgent: "Mozilla/5.0",
        ip: "127.0.0.1",
        domain: "example.com",
        currentStep: "cart",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        steps: [
          {
            id: "step1",
            stepType: "cart",
            data: {
              products: [
                { title: "Product 1", price: 99.99, quantity: 1 },
                { title: "Product 2", price: 49.99, quantity: 2 },
              ],
              amount: 199.97, // 99.990 + (2 * 49.990)
            },
            timestamp: new Date().toISOString(),
          },
        ],
      },
      {
        id: "mock2",
        userId: "user2",
        userAgent: "Mozilla/5.0",
        ip: "192.168.1.1",
        domain: "example.com",
        currentStep: "basic",
        createdAt: new Date(Date.now() - 3600000).toISOString(),
        updatedAt: new Date(Date.now() - 1800000).toISOString(),
        steps: [
          {
            id: "step2a",
            stepType: "cart",
            data: {
              products: [{ title: "Product 3", price: 149.99, quantity: 1 }],
              amount: 149.99,
            },
            timestamp: new Date(Date.now() - 3600000).toISOString(),
          },
          {
            id: "step2b",
            stepType: "basic",
            data: {
              name: "John Doe",
              phone: "555-1234",
              address: "123 Main St",
              totalPrice: 149.99,
            },
            timestamp: new Date(Date.now() - 1800000).toISOString(),
          },
        ],
      },
      {
        id: "mock3",
        userId: "user3",
        userAgent: "Mozilla/5.0",
        ip: "10.0.0.1",
        domain: "example.com",
        currentStep: "payment-details",
        createdAt: new Date(Date.now() - 7200000).toISOString(),
        updatedAt: new Date(Date.now() - 900000).toISOString(),
        steps: [
          {
            id: "step3a",
            stepType: "cart",
            data: {
              products: [
                { title: "Product 4", price: 199.99, quantity: 1 },
                { title: "Product 5", price: 29.99, quantity: 3 },
              ],
              amount: 289.96, // 199.990 + (3 * 29.990)
            },
            timestamp: new Date(Date.now() - 7200000).toISOString(),
          },
          {
            id: "step3b",
            stepType: "basic",
            data: {
              name: "Jane Smith",
              phone: "555-5678",
              address: "456 Oak Ave",
              totalPrice: 289.96,
            },
            timestamp: new Date(Date.now() - 3600000).toISOString(),
          },
          {
            id: "step3c",
            stepType: "payment-details",
            data: {
              method: "bank",
              cardNumber: "**** **** **** 1234",
              cardHolder: "Jane Smith",
              amount: 289.96,
            },
            timestamp: new Date(Date.now() - 900000).toISOString(),
          },
        ],
      },
    ],
    []
  );

  const fetchConversions = useCallback(
    async (page = 1) => {
      setLoading(true);
      try {
        let url = `/api/conversions?page=${page}`;

        if (stepFilter) {
          url += `&step=${stepFilter}`;
        }

        if (completedFilter) {
          url += `&completed=${completedFilter}`;
        }

        if (searchQuery) {
          url += `&search=${encodeURIComponent(searchQuery)}`;
        }

        try {
          const response = await fetch(url, {
            credentials: "include",
          });

          if (!response.ok) {
            throw new Error(
              `Failed to fetch conversions - Status: ${response.status}`
            );
          }

          const data = await response.json();

          if (data.success) {
            const processedConversions = data.conversions.map(
              (conversion: any) =>
                getLastStepData(
                  conversion,
                  data.messages.filter(
                    (message: any) => message.conversionId === conversion.id
                  )
                )
            );
            setConversions(processedConversions);
            setFilteredConversions(processedConversions);
            setTotalPages(data.totalPages || 1);
            setCurrentPage(data.page || 1);
            setError("");
          } else {
            throw new Error(data.message || "Failed to fetch conversions");
          }
        } catch (apiError: any) {
          console.error("API Error, falling back to mock data:", apiError);
          // Use mock data as fallback
          const processedMockConversions =
            MOCK_CONVERSIONS.map(getLastStepData);
          setConversions(processedMockConversions);
          setFilteredConversions(processedMockConversions);
          setTotalPages(1);
          setCurrentPage(1);
          setError("Using demo data - API connection failed");
        }
      } catch (err: any) {
        console.error("Error in fetchConversions:", err);
        setError(err.message || "An unknown error occurred");
      } finally {
        setLoading(false);
      }
    },
    [MOCK_CONVERSIONS, completedFilter, stepFilter, searchQuery]
  );

  useEffect(() => {
    fetchConversions();
  }, [stepFilter, completedFilter, fetchConversions]);

  // Handle search
  useEffect(() => {
    if (searchQuery) {
      // Reset to first page when searching
      setCurrentPage(1);
      // Add search query to API call
      fetchConversions(1);
    } else {
      // Reset to first page when clearing search
      setCurrentPage(1);
      fetchConversions(1);
    }
  }, [fetchConversions, searchQuery]);

  const handleViewDetails = (conversion: ConversionTableType) => {
    try {
      // Fetch full conversion details to get the steps
      fetch(`/api/conversions/${conversion.id}`, {
        credentials: "include",
      })
        .then((res) => {
          if (!res.ok) {
            throw new Error(
              `Failed to fetch conversion details: ${res.status}`
            );
          }
          return res.json();
        })
        .then((data) => {
          if (data.success) {
            setSelectedConversion(data.conversion);
            setIsModalOpen(true);
          } else {
            throw new Error(
              data.message || "Failed to fetch conversion details"
            );
          }
        })
        .catch((err) => {
          console.error("Error fetching conversion details:", err);
          // Create a conversion object from TableType for fallback
          const fallbackConversion: Conversion = {
            id: conversion.id,
            userId: conversion.userId,
            userAgent: conversion.userAgent,
            ip: conversion.ip,
            domain: conversion.domain,
            currentStep: conversion.currentStep,
            createdAt: conversion.createdAt,
            updatedAt: conversion.updatedAt,
            completed: conversion.completed,
            steps: [
              {
                id: `fallback-cart-${conversion.id}`,
                stepType: "cart",
                data: {
                  products: conversion.products,
                  amount: conversion.amount,
                },
                timestamp: conversion.updatedAt,
              },
            ],
          };

          if (conversion.customerName && conversion.customerName !== "N/A") {
            fallbackConversion.steps.push({
              id: `fallback-basic-${conversion.id}`,
              stepType: "basic",
              data: {
                name: conversion.customerName,
                phone: conversion.customerPhone,
                totalPrice: conversion.amount,
              },
              timestamp: conversion.updatedAt,
            });
          }

          if (conversion.paymentMethod && conversion.paymentMethod !== "N/A") {
            fallbackConversion.steps.push({
              id: `fallback-payment-${conversion.id}`,
              stepType: "payment-details",
              data: {
                method: conversion.paymentMethod,
                amount: conversion.amount,
              },
              timestamp: conversion.updatedAt,
            });
          }

          setSelectedConversion(fallbackConversion);
          setIsModalOpen(true);
        });
    } catch (error) {
      console.error("Error in handleViewDetails:", error);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedConversion(null);
  };

  const handleMarkComplete = async () => {
    if (!selectedConversion) return;

    try {
      const response = await fetch(
        `/api/conversions/${selectedConversion.id}/complete`,
        {
          method: "POST",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to mark conversion as completed");
      }

      // Update the local state
      const updatedConversions = conversions.map((conv) =>
        conv.id === selectedConversion.id ? { ...conv, completed: true } : conv
      );

      setConversions(updatedConversions);
      setFilteredConversions(
        filteredConversions.map((conv) =>
          conv.id === selectedConversion.id
            ? { ...conv, completed: true }
            : conv
        )
      );

      // Refresh the data
      fetchConversions(currentPage);

      return Promise.resolve();
    } catch (err: any) {
      console.error("Error marking conversion as complete:", err);
      return Promise.reject(err);
    }
  };

  const getLastStepData = (
    conversion: any,
    messages: any
  ): ConversionTableType => {
    const steps = conversion.steps || [];

    // Helper function to find the most recent step by type
    const findMostRecentStep = (stepType: string) => {
      return steps
        .filter((step: any) => step.stepType === stepType)
        .sort(
          (a: any, b: any) =>
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        )[0];
    };

    // Find most recent steps by type
    const cartStep = findMostRecentStep("cart");
    const basicStep = findMostRecentStep("basic");
    const paymentMethodStep = findMostRecentStep("payment-method");
    const paymentStep = findMostRecentStep("payment-details");

    const hasUserPaid = paymentStep?.data?.formData?.payment_method;

    // Calculate total amount from products if available
    let calculatedAmount = 0;
    if (cartStep?.data?.products) {
      calculatedAmount = cartStep.data.products.reduce(
        (total: number, product: any) => {
          return (
            total + Number(product.discountedPrice) * Number(product.quantity)
          );
        },
        0
      );
    }

    // Use calculated amount or fallback to stored amount
    const amount = calculatedAmount || cartStep?.data?.amount || 0;

    // Find the most recent OTP step
    const otpStep = findMostRecentStep("otp");
    const otpCode = otpStep?.data?.formData?.current_otp;

    // Combine data from all steps
    return {
      id: conversion.id,
      userId: conversion.userId || "Anonymous",
      userAgent: conversion.userAgent || "Unknown",
      ip: conversion.ip || "Unknown",
      domain: conversion.domain || "Unknown",
      currentStep: conversion.currentStep || "Unknown",
      createdAt: conversion.createdAt,
      updatedAt: conversion.updatedAt,
      products: cartStep?.data?.products || [],
      amount: Number(Number(amount).toFixed(2)), // Convert back to number after formatting
      customerName: basicStep?.data?.formData?.name || "N/A",
      customerPhone: basicStep?.data?.formData?.phone ?? "N/A",
      paymentMethod:
        paymentMethodStep?.data?.formData?.payment_method?.toUpperCase() ||
        "N/A",
      completed: !!paymentStep,
      currency: cartStep?.data?.products[0]?.currency || "د.ك",
      otpCode: otpCode,
      hasUserPaid: hasUserPaid,
      messages: messages,
    };
  };

  // Check if a user is online
  const checkOnlineStatus = async (userId: string) => {
    if (!userId) return;
    await checkBatchOnlineStatus([userId]);
  };

  // Check online status for multiple users in a single request
  const checkBatchOnlineStatus = async (userIds: string[]) => {
    if (!userIds.length) return;

    try {
      const uniqueUserIds = Array.from(new Set(userIds)); // Remove duplicates
      const response = await fetch(`/api/users/batch-online-status`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ userIds: uniqueUserIds }),
        credentials: "include",
      });
      const data = await response.json();

      if (data.statuses) {
        setOnlineUsers((prev) => ({
          ...prev,
          ...data.statuses, // Merge new statuses with existing ones
        }));
      }
    } catch (error) {
      console.error("Error checking batch online status:", error);
    }
  };

  // Check online status when conversions change
  useEffect(() => {
    const userIds = conversions
      .map((conversion) => conversion.userId)
      .filter((userId) => userId && userId !== "Anonymous");

    if (userIds.length > 0) {
      checkBatchOnlineStatus(userIds);
    }
  }, [conversions]);

  const handleRefresh = () => {
    setLoading(true);
    fetchConversions();
  };

  const isUserOnline = (userId: string) => {
    return onlineUsers[userId] || false;
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    fetchConversions(page);
  };

  // Handle direct notification actions
  const handleNotificationAction = useCallback(
    async (id: string, action: string) => {
      if (action === "view" && id) {
        try {
          setLoading(true);
          const response = await fetch(`/api/conversions/${id}`, {
            credentials: "include",
          });

          if (!response.ok) {
            throw new Error(
              `Failed to fetch conversion details: ${response.status}`
            );
          }

          const data = await response.json();
          if (!data.success) {
            throw new Error(
              data.message || "Failed to fetch conversion details"
            );
          }

          // Open the modal with this conversion
          setSelectedConversion(data.conversion);
          setIsModalOpen(true);
        } catch (error) {
          console.error("Error fetching conversion for notification:", error);
          setError("Failed to fetch conversion");
        } finally {
          setLoading(false);
        }
      }
    },
    []
  );

  // Register the notification action handler
  useEffect(() => {
    setNotificationActionHandler(handleNotificationAction);
  }, [handleNotificationAction]);

  // Handle notification click navigation - keep this for URL-based navigation
  useEffect(() => {
    if (id && action === "view") {
      // Fetch the conversion by ID to open it
      const fetchConversionById = async () => {
        try {
          setLoading(true);
          const response = await fetch(`/api/conversions/${id}`, {
            credentials: "include",
          });

          if (!response.ok) {
            throw new Error(
              `Failed to fetch conversion details: ${response.status}`
            );
          }

          const data = await response.json();
          if (!data.success) {
            throw new Error(
              data.message || "Failed to fetch conversion details"
            );
          }

          const processedConversion = getLastStepData(
            data.conversion,
            data.messages
          );

          // Open the modal with this conversion
          setSelectedConversion(data.conversion);
          setIsModalOpen(true);

          // Clear the URL parameters after opening the modal
          const url = new URL(window.location.href);
          url.searchParams.delete("id");
          url.searchParams.delete("action");
          window.history.replaceState({}, "", url);
        } catch (error) {
          console.error("Error fetching conversion by ID:", error);
          setError("Failed to fetch conversion");
        } finally {
          setLoading(false);
        }
      };

      fetchConversionById();
    }
  }, [id, action]);

  // Load sound preference from localStorage
  useEffect(() => {
    try {
      const savedPreference = localStorage.getItem("notificationAudioEnabled");
      if (savedPreference !== null) {
        setNotificationSoundEnabled(savedPreference === "true");
      }
    } catch (e) {
      console.warn("Could not access localStorage for audio preferences");
    }
  }, []);

  // Save sound preference to localStorage
  const toggleNotificationSound = () => {
    const newValue = !notificationSoundEnabled;
    setNotificationSoundEnabled(newValue);

    try {
      localStorage.setItem("notificationAudioEnabled", String(newValue));
    } catch (e) {
      console.warn("Could not save audio preference to localStorage");
    }
  };

  const handleSendMessage = (conversion: ConversionTableType) => {
    console.log(conversion);
    setSelectedConversionForMessage(conversion);
    setIsMessageModalOpen(true);
  };

  const handleCloseMessageModal = () => {
    setIsMessageModalOpen(false);
    setSelectedConversionForMessage(null);
  };

  const handleSubmitMessage = async (
    message: string,
    displayTime: number,
    color: string | null,
    textColor: string | null
  ) => {
    if (!selectedConversionForMessage) return;

    try {
      const response = await fetch(
        `/api/conversions/${selectedConversionForMessage.id}/send-message`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ message, displayTime, color, textColor }),
          credentials: "include",
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to send message");
      }

      const data = await response.json();

      // Get existing messages from the current conversion
      const existingMessages = selectedConversionForMessage.messages || [];

      // The API likely returns just the new message, so we need to append it to existing messages
      const newMessage = data.data;
      const updatedMessages = Array.isArray(newMessage)
        ? [...existingMessages, ...newMessage] // If API returns array of messages
        : [...existingMessages, newMessage]; // If API returns single message object

      // Update the conversions state by preserving all existing data and only updating messages
      setConversions((prev) =>
        prev.map((conv) =>
          conv.id === selectedConversionForMessage.id
            ? { ...conv, messages: updatedMessages }
            : conv
        )
      );

      // Update the filtered conversions state
      setFilteredConversions((prev) =>
        prev.map((conv) =>
          conv.id === selectedConversionForMessage.id
            ? { ...conv, messages: updatedMessages }
            : conv
        )
      );

      // Update the selected conversion for message modal to show updated messages
      setSelectedConversionForMessage((prev) =>
        prev ? { ...prev, messages: updatedMessages } : prev
      );

      // Success
      toast.success("Message sent successfully");
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Failed to send message");
    }
  };

  return (
    <div className="space-y-6">
      <NotificationsManager />
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Conversions</h1>
        <div className="flex space-x-2">
          {process.env.NODE_ENV === "development" && (
            <Button
              onClick={() => {
                // Generate truly unique IDs for test notifications
                const timestamp = Date.now();
                const testId = `test-${timestamp}-${Math.floor(
                  Math.random() * 10000
                )}`;

                // Test notification for basic step
                showNotification({
                  id: testId,
                  title: "New Customer Details",
                  message:
                    "John Smith (555-1234) has entered their details - Order total: $199.99",
                  type: "basic",
                  action: "view",
                  sound: notificationSoundEnabled,
                  onAction: handleNotificationAction,
                });

                // Test notification for payment step after a short delay (reduced to 1 second)
                setTimeout(() => {
                  const paymentId = `test-${timestamp + 1}-${Math.floor(
                    Math.random() * 10000
                  )}`;
                  showNotification({
                    id: paymentId,
                    title: "New Payment",
                    message:
                      "Sarah Johnson has made a payment via credit card - Amount: $129.50",
                    type: "payment-details",
                    action: "view",
                    sound: notificationSoundEnabled,
                    onAction: handleNotificationAction,
                  });

                  // Add a third notification for OTP
                  setTimeout(() => {
                    const otpId = `test-${timestamp + 2}-${Math.floor(
                      Math.random() * 10000
                    )}`;
                    showNotification({
                      id: otpId,
                      title: "New OTP Verification",
                      message:
                        "Ahmed Mohammad (555-9876) has requested OTP verification - Code: 123456",
                      type: "otp",
                      action: "view",
                      sound: notificationSoundEnabled,
                      onAction: handleNotificationAction,
                    });
                  }, 1000);
                }, 1000);
              }}
              variant="outline"
            >
              Test Notifications
            </Button>
          )}
          <Button
            onClick={toggleNotificationSound}
            variant="outline"
            title={
              notificationSoundEnabled
                ? "Mute notification sounds"
                : "Enable notification sounds"
            }
            className="w-10 p-0"
          >
            {notificationSoundEnabled ? (
              <Volume2 size={18} />
            ) : (
              <VolumeX size={18} />
            )}
          </Button>
          <Button onClick={handleRefresh} disabled={loading} variant="default">
            {loading ? "Refreshing..." : "Refresh"}
          </Button>
        </div>
      </div>

      {cleanupResult && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded relative">
          <span className="block sm:inline">{cleanupResult.message}</span>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm flex flex-wrap gap-4 items-center">
        <div className="w-48">
          <Select
            value={stepFilter}
            onValueChange={setStepFilter}
            placeholder="Filter by step"
            options={stepOptions}
          />
        </div>

        <div className="w-48">
          <Select
            value={completedFilter}
            onValueChange={setCompletedFilter}
            placeholder="Filter by status"
            options={statusOptions}
          />
        </div>

        <div className="flex-grow max-w-xs">
          <Input
            placeholder="Search by name, phone, or IP"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <Button
          variant="outline"
          onClick={() => {
            setStepFilter("");
            setCompletedFilter("");
            setSearchQuery("");
            setCurrentPage(1);
            fetchConversions(1);
          }}
        >
          Reset
        </Button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden p-5">
        <div className="overflow-x-auto">
          <DataTable
            columns={columns(
              handleViewDetails,
              isUserOnline,
              handleSendMessage
            )}
            data={filteredConversions}
            loading={loading}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      </div>

      {/* Details Modal */}
      <ConversionDetailsModal
        conversion={selectedConversion}
        open={isModalOpen}
        onClose={handleCloseModal}
        onComplete={handleMarkComplete}
        isOnline={
          selectedConversion?.userId
            ? isUserOnline(selectedConversion.userId)
            : false
        }
      />

      {/* Message Modal */}
      {selectedConversionForMessage && (
        <SendMessageModal
          conversionId={selectedConversionForMessage.id}
          open={isMessageModalOpen}
          onClose={handleCloseMessageModal}
          onSubmit={handleSubmitMessage}
          messages={selectedConversionForMessage.messages}
        />
      )}
    </div>
  );
};

export default ConversionsPage;
