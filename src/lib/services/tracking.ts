/**
 * E-commerce Tracking Service with Multi-Currency Support
 *
 * This service provides comprehensive tracking for e-commerce conversion events
 * with automatic currency conversion and proper currency attribution.
 *
 * Key Features:
 * - Automatic currency detection from CurrencyContext
 * - Price conversion to user's selected currency
 * - Currency tracking at both event and product level
 * - Support for multi-currency transactions
 *
 * Usage Example:
 * ```typescript
 * import { trackingService } from '@/lib/services/tracking';
 * import { useCurrency } from '@/context/CurrencyContext';
 *
 * const { currencyCode, convertPrice } = useCurrency();
 *
 * // Track cart events with automatic currency conversion
 * const cartEvent = trackingService.createCartEvent('add_to_cart', {
 *   products: [{
 *     id: 'product-1',
 *     title: 'Premium Product',
 *     price: convertPrice(100), // Automatically converted price
 *     discountedPrice: convertPrice(80),
 *     quantity: 2,
 *     currency: currencyCode.toUpperCase() // e.g., 'USD', 'EUR', 'KWD'
 *   }],
 *   amount: convertPrice(160), // Total amount in user's currency
 *   currency: currencyCode.toUpperCase()
 * });
 * ```
 */

import {
  TrackingEvent,
  TrackingEventData,
} from "@/redux/features/tracking-slice";

export interface ApiConversionStep {
  stepType: string;
  data: any;
}

export interface ApiTrackingPayload {
  userId: string;
  sessionId: string;
  currentStep: string;
  step: ApiConversionStep;
  userAgent?: string;
  ip?: string;
  domain?: string;
}

class TrackingService {
  private baseUrl = "/api/conversions";
  private userAgent: string;
  private domain: string;
  private ip: string;

  constructor() {
    this.userAgent =
      typeof navigator !== "undefined" ? navigator.userAgent : "Unknown";
    this.domain =
      typeof window !== "undefined" ? window.location.hostname : "Unknown";
  }

  /**
   * Create or update a conversion tracking session
   */
  async trackEvent(
    event: TrackingEvent
  ): Promise<{ success: boolean; conversionId?: string; message?: string }> {
    try {
      const ip = await this.getCurrentIP();
      const payload: ApiTrackingPayload = {
        userId: event.userId,
        sessionId: event.sessionId,
        currentStep: event.stepType,
        step: {
          stepType: event.stepType,
          data: {
            action: event.action,
            ...event.data,
            timestamp: event.timestamp,
          },
        },
        ip: ip,
        userAgent: this.userAgent,
        domain: this.domain,
      };

      const response = await fetch(`${this.baseUrl}/track`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error tracking event:", error);
      return {
        success: false,
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Track cart events (add, remove, update quantity)
   */
  createCartEvent(
    action:
      | "add_to_cart"
      | "remove_from_cart"
      | "update_quantity"
      | "clear_cart",
    data: TrackingEventData
  ): Omit<TrackingEvent, "id" | "timestamp" | "userId" | "sessionId"> {
    // Ensure currency information is included in cart events
    const cartEventData = {
      ...data,
      // Set default currency if not provided
      currency: data.currency || "KWD",
      // Ensure products have currency information
      products:
        data.products?.map((product) => ({
          ...product,
          currency: product.currency || data.currency || "KWD",
        })) || [],
    };

    return {
      stepType: "cart",
      action,
      data: cartEventData,
    };
  }

  /**
   * Track basic information entry
   */
  createBasicInfoEvent(
    action:
      | "enter_name"
      | "enter_phone"
      | "enter_address"
      | "select_delivery_time"
      | "submit_basic_info",
    data: TrackingEventData
  ): Omit<TrackingEvent, "id" | "timestamp" | "userId" | "sessionId"> {
    return {
      stepType: "basic",
      action,
      data,
    };
  }

  /**
   * Track payment method selection
   */
  createPaymentMethodEvent(
    action: "select_payment_method" | "change_payment_method",
    data: TrackingEventData
  ): Omit<TrackingEvent, "id" | "timestamp" | "userId" | "sessionId"> {
    // Ensure currency information is included in payment method events
    const paymentMethodEventData = {
      ...data,
      currency: data.currency || "KWD",
    };

    return {
      stepType: "payment-method",
      action,
      data: paymentMethodEventData,
    };
  }

  /**
   * Track payment details entry
   */
  createPaymentDetailsEvent(
    action:
      | "enter_card_name"
      | "enter_card_number"
      | "enter_expiry"
      | "enter_cvv"
      | "submit_payment_details",
    data: TrackingEventData
  ): Omit<TrackingEvent, "id" | "timestamp" | "userId" | "sessionId"> {
    // Ensure currency information is included in payment details events
    const paymentDetailsEventData = {
      ...data,
      currency: data.currency || "KWD",
    };

    return {
      stepType: "payment-details",
      action,
      data: paymentDetailsEventData,
    };
  }

  /**
   * Track OTP events
   */
  createOtpEvent(
    action:
      | "otp_sent"
      | "otp_entered"
      | "otp_verified"
      | "otp_failed"
      | "otp_resent",
    data: TrackingEventData
  ): Omit<TrackingEvent, "id" | "timestamp" | "userId" | "sessionId"> {
    // Ensure currency information is included in OTP events
    const otpEventData = {
      ...data,
      currency: data.currency || "KWD",
      // Ensure OTP attempts are properly tracked
      otpAttempts: data.allAttempts || [],
      attemptNumber: data.attemptNumber || 1,
    };

    return {
      stepType: "otp",
      action,
      data: otpEventData,
    };
  }

  /**
   * Track conversion completion
   */
  createCompletionEvent(
    data: TrackingEventData = {}
  ): Omit<TrackingEvent, "id" | "timestamp" | "userId" | "sessionId"> {
    // Ensure currency information is included in completion events
    const completionEventData = {
      ...data,
      currency: data.currency || "KWD",
      // Ensure products have currency information
      products:
        data.products?.map((product) => ({
          ...product,
          currency: product.currency || data.currency || "KWD",
        })) || [],
    };

    return {
      stepType: "completed",
      action: "conversion_completed",
      data: completionEventData,
    };
  }

  /**
   * Sanitize card number for tracking (only keep last 4 digits)
   */
  sanitizeCardNumber(cardNumber: string): string {
    if (!cardNumber || cardNumber.length < 4) return "";
    return "*".repeat(cardNumber.length - 4) + cardNumber.slice(-4);
  }

  /**
   * Batch sync multiple events
   */
  async syncBatch(
    events: TrackingEvent[]
  ): Promise<{ success: boolean; results?: any[]; message?: string }> {
    try {
      const promises = events.map((event) => this.trackEvent(event));
      const results = await Promise.allSettled(promises);

      const successfulResults = results.filter(
        (result) => result.status === "fulfilled" && result.value.success
      );
      const failedResults = results.filter(
        (result) =>
          result.status === "rejected" ||
          (result.status === "fulfilled" && !result.value.success)
      );

      return {
        success: failedResults.length === 0,
        results: results.map((result) =>
          result.status === "fulfilled"
            ? result.value
            : { success: false, error: result.reason }
        ),
        message: `Synced ${successfulResults.length}/${events.length} events successfully`,
      };
    } catch (error) {
      console.error("Error syncing batch events:", error);
      return {
        success: false,
        message: error instanceof Error ? error.message : "Batch sync failed",
      };
    }
  }

  /**
   * Get current IP address for tracking
   */
  async getCurrentIP(): Promise<string> {
    try {
      // Import the utility function dynamically to avoid circular imports
      const { getCurrentIP } = await import("../utils/geolocation");
      return await getCurrentIP();
    } catch (error) {
      console.error("Error getting IP:", error);
      return "Unknown";
    }
  }

  /**
   * Check if user is online
   */
  isOnline(): boolean {
    return typeof navigator !== "undefined" ? navigator.onLine : true;
  }

  /**
   * Setup online/offline event listeners
   */
  setupNetworkListeners(onOnline: () => void, onOffline: () => void) {
    if (typeof window !== "undefined") {
      window.addEventListener("online", onOnline);
      window.addEventListener("offline", onOffline);

      return () => {
        window.removeEventListener("online", onOnline);
        window.removeEventListener("offline", onOffline);
      };
    }
    return () => {};
  }

  /**
   * Utility method to format price with currency for tracking
   */
  formatPriceForTracking(amount: number, currency: string): string {
    return `${amount.toFixed(2)} ${currency.toUpperCase()}`;
  }

  /**
   * Utility method to validate currency tracking data
   */
  validateCurrencyData(data: TrackingEventData): boolean {
    // Check if currency is provided
    if (!data.currency) {
      console.warn("⚠️ Currency not provided in tracking data");
      return false;
    }

    // Check if products have currency information
    if (data.products && data.products.length > 0) {
      const missingCurrency = data.products.some(
        (product) => !product.currency
      );
      if (missingCurrency) {
        console.warn("⚠️ Some products missing currency information");
        return false;
      }
    }

    return true;
  }

  /**
   * Helper method to ensure all monetary values in tracking data have currency attribution
   */
  enrichWithCurrency(
    data: TrackingEventData,
    defaultCurrency: string = "KWD"
  ): TrackingEventData {
    return {
      ...data,
      currency: data.currency || defaultCurrency,
      products:
        data.products?.map((product) => ({
          ...product,
          currency: product.currency || data.currency || defaultCurrency,
        })) || [],
    };
  }
}

export const trackingService = new TrackingService();
