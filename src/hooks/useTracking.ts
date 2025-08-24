"use client";

import { useEffect, useCallback } from "react";
import { useDispatch } from "react-redux";
import { AppDispatch, useAppSelector } from "@/redux/store";
import {
  initializeTracking,
  addTrackingEvent,
  updateCurrentStep,
  setOnlineStatus,
  syncQueuedEvents,
  selectIsTracking,
  selectConversion,
  selectQueuedEvents,
  selectIsOnline,
  selectIsInitialized,
  TrackingEventData,
  ConversionState,
} from "@/redux/features/tracking-slice";
import { trackingService } from "@/lib/services/tracking";
import { useCurrency } from "@/hooks/useCompatibility";

export function useTracking() {
  const dispatch = useDispatch<AppDispatch>();
  const isTracking = useAppSelector(selectIsTracking);
  const isInitialized = useAppSelector(selectIsInitialized);
  const conversion = useAppSelector(selectConversion);
  const queuedEvents = useAppSelector(selectQueuedEvents);
  const isOnline = useAppSelector(selectIsOnline);
  const { currencyCode, convertPrice } = useCurrency();

  // Initialize tracking on first load
  useEffect(() => {
    if (!isInitialized) {
      console.log("🚀 Initializing tracking system...");
      dispatch(initializeTracking({}));
    } else if (
      isInitialized &&
      !isTracking &&
      conversion.userId &&
      conversion.sessionId
    ) {
      // If we have persisted data but tracking is not active, reactivate it
      console.log("🔄 Reactivating persisted tracking session...");
      dispatch(
        initializeTracking({
          userId: conversion.userId,
          sessionId: conversion.sessionId,
        })
      );
    }
  }, [
    dispatch,
    isInitialized,
    isTracking,
    conversion.userId,
    conversion.sessionId,
  ]);

  // Log when tracking becomes active
  useEffect(() => {
    if (isTracking && isInitialized) {
      console.log("🎯 Tracking is now ACTIVE!", {
        userId: conversion.userId,
        sessionId: conversion.sessionId,
        currentStep: conversion.currentStep,
      });
    }
  }, [
    isTracking,
    isInitialized,
    conversion.userId,
    conversion.sessionId,
    conversion.currentStep,
  ]);

  // Setup network listeners
  useEffect(() => {
    const cleanup = trackingService.setupNetworkListeners(
      () => {
        console.log("🌐 Back online - syncing queued events");
        dispatch(setOnlineStatus(true));
        // Sync queued events when coming back online
        if (queuedEvents.length > 0) {
          dispatch(syncQueuedEvents());
        }
      },
      () => {
        console.log("📴 Gone offline - will queue events");
        dispatch(setOnlineStatus(false));
      }
    );

    return cleanup;
  }, [dispatch, queuedEvents.length]);

  // Track cart events
  const trackCartEvent = useCallback(
    (
      action:
        | "add_to_cart"
        | "remove_from_cart"
        | "update_quantity"
        | "clear_cart",
      data: TrackingEventData
    ) => {
      if (!isTracking) {
        console.warn("⚠️ Tracking not active - skipping cart event");
        return;
      }

      // Enhance cart event data with currency information
      const enhancedData: TrackingEventData = {
        ...data,
        currency: data.currency || currencyCode.toUpperCase(),
        // Convert prices if products are provided
        products:
          data.products?.map((product) => ({
            ...product,
            // Convert prices to current currency if not already converted
            price:
              typeof product.price === "number"
                ? convertPrice(product.price)
                : product.price,
            discountedPrice:
              typeof product.discountedPrice === "number"
                ? convertPrice(product.discountedPrice)
                : product.discountedPrice,
            currency: product.currency || currencyCode.toUpperCase(),
          })) || [],
        // Convert amount if provided
        amount:
          typeof data.amount === "number"
            ? convertPrice(data.amount)
            : data.amount,
      };

      console.log("🛒 Tracking cart event:", action, enhancedData);
      const event = trackingService.createCartEvent(action, enhancedData);
      dispatch(addTrackingEvent(event));

      // Sync to API if online
      if (isOnline) {
        const fullEvent = {
          ...event,
          id: Math.random().toString(36).substring(2, 15),
          timestamp: new Date().toISOString(),
          userId: conversion.userId,
          sessionId: conversion.sessionId,
        };

        trackingService.trackEvent(fullEvent).catch((error) => {
          console.error("Failed to sync cart event:", error);
        });
      }
    },
    [
      dispatch,
      isTracking,
      isOnline,
      conversion.userId,
      conversion.sessionId,
      currencyCode,
      convertPrice,
    ]
  );

  // Track basic info events
  const trackBasicInfoEvent = useCallback(
    (
      action:
        | "enter_name"
        | "enter_phone"
        | "enter_address"
        | "select_delivery_time"
        | "submit_basic_info",
      data: TrackingEventData
    ) => {
      if (!isTracking) {
        console.warn("⚠️ Tracking not active - skipping basic info event");
        return;
      }

      console.log("📝 Tracking basic info event:", action, data);
      const event = trackingService.createBasicInfoEvent(action, data);
      dispatch(addTrackingEvent(event));

      // Update current step if submitting basic info
      if (action === "submit_basic_info") {
        dispatch(updateCurrentStep("payment-method"));
      }

      // Sync to API if online
      if (isOnline) {
        const fullEvent = {
          ...event,
          id: Math.random().toString(36).substring(2, 15),
          timestamp: new Date().toISOString(),
          userId: conversion.userId,
          sessionId: conversion.sessionId,
        };

        trackingService.trackEvent(fullEvent).catch((error) => {
          console.error("Failed to sync basic info event:", error);
        });
      }
    },
    [dispatch, isTracking, isOnline, conversion.userId, conversion.sessionId]
  );

  // Track payment method events
  const trackPaymentMethodEvent = useCallback(
    (
      action: "select_payment_method" | "change_payment_method",
      data: TrackingEventData
    ) => {
      if (!isTracking) {
        console.warn("⚠️ Tracking not active - skipping payment method event");
        return;
      }

      console.log("💳 Tracking payment method event:", action, data);
      const event = trackingService.createPaymentMethodEvent(action, data);
      dispatch(addTrackingEvent(event));

      // Update current step
      dispatch(updateCurrentStep("payment-details"));

      // Sync to API if online
      if (isOnline) {
        const fullEvent = {
          ...event,
          id: Math.random().toString(36).substring(2, 15),
          timestamp: new Date().toISOString(),
          userId: conversion.userId,
          sessionId: conversion.sessionId,
        };

        trackingService.trackEvent(fullEvent).catch((error) => {
          console.error("Failed to sync payment method event:", error);
        });
      }
    },
    [dispatch, isTracking, isOnline, conversion.userId, conversion.sessionId]
  );

  // Track payment details events
  const trackPaymentDetailsEvent = useCallback(
    (
      action:
        | "enter_card_name"
        | "enter_card_number"
        | "enter_expiry"
        | "enter_cvv"
        | "submit_payment_details",
      data: TrackingEventData
    ) => {
      if (!isTracking) {
        console.warn("⚠️ Tracking not active - skipping payment details event");
        return;
      }

      console.log("🔒 Tracking payment details event:", action, data);
      const event = trackingService.createPaymentDetailsEvent(action, data);
      dispatch(addTrackingEvent(event));

      // Update current step if submitting payment details
      if (action === "submit_payment_details") {
        dispatch(updateCurrentStep("otp"));
      }

      // Sync to API if online
      if (isOnline) {
        const fullEvent = {
          ...event,
          id: Math.random().toString(36).substring(2, 15),
          timestamp: new Date().toISOString(),
          userId: conversion.userId,
          sessionId: conversion.sessionId,
        };

        trackingService.trackEvent(fullEvent).catch((error) => {
          console.error("Failed to sync payment details event:", error);
        });
      }
    },
    [dispatch, isTracking, isOnline, conversion.userId, conversion.sessionId]
  );

  // Track OTP events
  const trackOtpEvent = useCallback(
    (
      action:
        | "otp_sent"
        | "otp_entered"
        | "otp_verified"
        | "otp_failed"
        | "otp_resent",
      data: TrackingEventData
    ) => {
      if (!isTracking) {
        console.warn("⚠️ Tracking not active - skipping OTP event");
        return;
      }

      console.log("📟 Tracking OTP event:", action, data);
      const event = trackingService.createOtpEvent(action, data);
      dispatch(addTrackingEvent(event));

      // Update current step if OTP verified
      if (action === "otp_verified") {
        dispatch(updateCurrentStep("completed"));
      }

      // Sync to API if online
      if (isOnline) {
        const fullEvent = {
          ...event,
          id: Math.random().toString(36).substring(2, 15),
          timestamp: new Date().toISOString(),
          userId: conversion.userId,
          sessionId: conversion.sessionId,
        };

        trackingService.trackEvent(fullEvent).catch((error) => {
          console.error("Failed to sync OTP event:", error);
        });
      }
    },
    [dispatch, isTracking, isOnline, conversion.userId, conversion.sessionId]
  );

  // Track conversion completion
  const trackCompletionEvent = useCallback(
    (data: TrackingEventData = {}) => {
      if (!isTracking) {
        console.warn("⚠️ Tracking not active - skipping completion event");
        return;
      }

      // Enhance completion event data with currency information
      const enhancedData: TrackingEventData = {
        ...data,
        currency: data.currency || currencyCode.toUpperCase(),
        // Convert monetary amounts if provided
        amount:
          typeof data.amount === "number"
            ? convertPrice(data.amount)
            : data.amount,
        totalPrice:
          typeof data.totalPrice === "number"
            ? convertPrice(data.totalPrice)
            : data.totalPrice,
        // Convert product prices if provided
        products:
          data.products?.map((product) => ({
            ...product,
            price:
              typeof product.price === "number"
                ? convertPrice(product.price)
                : product.price,
            discountedPrice:
              typeof product.discountedPrice === "number"
                ? convertPrice(product.discountedPrice)
                : product.discountedPrice,
            currency: product.currency || currencyCode.toUpperCase(),
          })) || [],
      };

      console.log("🎉 Tracking completion event:", enhancedData);
      const event = trackingService.createCompletionEvent(enhancedData);
      dispatch(addTrackingEvent(event));

      // Sync to API if online
      if (isOnline) {
        const fullEvent = {
          ...event,
          id: Math.random().toString(36).substring(2, 15),
          timestamp: new Date().toISOString(),
          userId: conversion.userId,
          sessionId: conversion.sessionId,
        };

        trackingService.trackEvent(fullEvent).catch((error) => {
          console.error("Failed to sync completion event:", error);
        });
      }
    },
    [
      dispatch,
      isTracking,
      isOnline,
      conversion.userId,
      conversion.sessionId,
      currencyCode,
      convertPrice,
    ]
  );

  // React-based form field tracking functions
  const createFormFieldTracker = useCallback(
    (fieldType: string, stepType: string) => {
      return (fieldName: string, value: any, additionalData: any = {}) => {
        if (!isTracking) return;

        const eventData = {
          fieldName,
          fieldValue: value,
          fieldType,
          ...additionalData,
          timestamp: new Date().toISOString(),
        };

        console.log(`📝 Tracking ${fieldType} field:`, eventData);

        if (stepType === "basic") {
          trackBasicInfoEvent(`enter_${fieldName}` as any, eventData);
        } else if (stepType === "payment-details") {
          trackPaymentDetailsEvent(`enter_${fieldName}` as any, eventData);
        } else if (stepType === "payment-method") {
          trackPaymentMethodEvent("select_payment_method", eventData);
        } else if (stepType === "otp") {
          trackOtpEvent("otp_entered", eventData);
        }
      };
    },
    [
      isTracking,
      trackBasicInfoEvent,
      trackPaymentDetailsEvent,
      trackPaymentMethodEvent,
      trackOtpEvent,
    ]
  );

  // Specific field trackers
  const trackBasicInfoField = useCallback(
    createFormFieldTracker("basic_info", "basic"),
    [createFormFieldTracker]
  );
  const trackPaymentDetailsField = useCallback(
    createFormFieldTracker("payment_details", "payment-details"),
    [createFormFieldTracker]
  );
  const trackPaymentMethodField = useCallback(
    createFormFieldTracker("payment_method", "payment-method"),
    [createFormFieldTracker]
  );
  const trackOtpField = useCallback(createFormFieldTracker("otp", "otp"), [
    createFormFieldTracker,
  ]);

  // Form submission trackers
  const trackFormSubmission = useCallback(
    (
      formType: "basic" | "payment" | "payment-selection" | "otp",
      formData: any
    ) => {
      if (!isTracking) return;

      const eventData = {
        formType,
        formData,
        totalPrice:
          conversion.currentStep === "basic"
            ? 0
            : convertPrice(formData.totalPrice || 0),
        amount:
          conversion.currentStep === "basic"
            ? 0
            : convertPrice(formData.amount || 0),
        currency: currencyCode.toUpperCase(),
        timestamp: new Date().toISOString(),
      };

      console.log(`📋 Tracking form submission:`, eventData);

      switch (formType) {
        case "basic":
          trackBasicInfoEvent("submit_basic_info", eventData);
          break;
        case "payment":
          trackPaymentDetailsEvent("submit_payment_details", eventData);
          break;
        case "payment-selection":
          trackPaymentMethodEvent("select_payment_method", eventData);
          break;
        case "otp":
          trackOtpEvent("otp_entered", eventData);
          break;
      }
    },
    [
      isTracking,
      conversion.currentStep,
      trackBasicInfoEvent,
      trackPaymentDetailsEvent,
      trackPaymentMethodEvent,
      trackOtpEvent,
      currencyCode,
      convertPrice,
    ]
  );

  // Payment option tracker (full vs partial payment)
  const trackPaymentOption = useCallback(
    (
      option: "full_payment" | "partial_payment",
      optionText: string,
      amount: number
    ) => {
      if (!isTracking) return;

      const eventData = {
        paymentOption: option,
        optionText,
        totalPrice: convertPrice(amount),
        amount: convertPrice(amount),
        currency: currencyCode.toUpperCase(),
        timestamp: new Date().toISOString(),
      };

      console.log("💰 Tracking payment option:", eventData);
      trackPaymentMethodEvent("select_payment_method", eventData);
    },
    [isTracking, trackPaymentMethodEvent, currencyCode, convertPrice]
  );

  // Payment method tracker (KNET vs Visa)
  const trackPaymentMethodSelection = useCallback(
    (method: "knet" | "visa" | "mastercard", amount: number) => {
      if (!isTracking) return;

      const eventData = {
        paymentMethod: method,
        totalPrice: convertPrice(amount),
        amount: convertPrice(amount),
        currency: currencyCode.toUpperCase(),
        timestamp: new Date().toISOString(),
      };

      console.log("💳 Tracking payment method selection:", eventData);
      trackPaymentMethodEvent("select_payment_method", eventData);
    },
    [isTracking, trackPaymentMethodEvent, currencyCode, convertPrice]
  );

  // OTP specific trackers
  const trackOtpSent = useCallback(
    (paymentMethod: string, amount: number) => {
      if (!isTracking) return;

      const eventData = {
        paymentMethod,
        action: "otp_sent",
        amount: convertPrice(amount),
        currency: currencyCode.toUpperCase(),
        timestamp: new Date().toISOString(),
      };

      console.log("📟 Tracking OTP sent:", eventData);
      trackOtpEvent("otp_sent", eventData);
    },
    [isTracking, trackOtpEvent, currencyCode, convertPrice]
  );

  const trackOtpAttempt = useCallback(
    (
      otpCode: string,
      paymentMethod: string,
      amount: number,
      attemptNumber: number = 1
    ) => {
      if (!isTracking) return;

      const eventData = {
        otpCode,
        paymentMethod,
        attemptNumber,
        amount: convertPrice(amount),
        currency: currencyCode.toUpperCase(),
        action: "otp_verification_attempt",
        timestamp: new Date().toISOString(),
      };

      console.log("📟 Tracking OTP attempt:", eventData);
      trackOtpEvent("otp_entered", eventData);
    },
    [isTracking, trackOtpEvent, currencyCode, convertPrice]
  );

  // Update current step manually
  const updateStep = useCallback(
    (step: ConversionState["currentStep"]) => {
      console.log("📍 Updating step:", step);
      dispatch(updateCurrentStep(step));
    },
    [dispatch]
  );

  return {
    isTracking,
    isInitialized,
    conversion,
    currentStep: conversion.currentStep,
    isOnline,
    queuedEventsCount: queuedEvents.length,

    // Tracking functions
    trackCartEvent,
    trackBasicInfoEvent,
    trackPaymentMethodEvent,
    trackPaymentDetailsEvent,
    trackOtpEvent,
    trackCompletionEvent,
    updateStep,

    // React-based form field tracking functions
    createFormFieldTracker,
    trackBasicInfoField,
    trackPaymentDetailsField,
    trackPaymentMethodField,
    trackOtpField,
    trackFormSubmission,
    trackPaymentOption,
    trackPaymentMethodSelection,
    trackOtpSent,
    trackOtpAttempt,
  };
}
