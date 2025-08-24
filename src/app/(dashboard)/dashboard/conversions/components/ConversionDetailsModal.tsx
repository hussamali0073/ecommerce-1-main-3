"use client";

import { useCallback, useEffect, useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDistanceToNow } from "date-fns";
import { Loader2 } from "lucide-react";
import supabase from "@/lib/supabase";
import { banks } from "@/lib/data";
import { useCurrency } from "@/hooks/useCompatibility";

interface ConversionStep {
  id: string;
  stepType: string;
  data: any;
  timestamp: string;
}

interface Conversion {
  id: string;
  ip: string;
  domain: string;
  currentStep: string;
  createdAt: string;
  updatedAt: string;
  completed: boolean;
  steps: ConversionStep[];
}

interface ConversionDetailsModalProps {
  conversion: Conversion | null;
  open: boolean;
  onClose: () => void;
  onComplete: () => Promise<void>;
  isOnline: boolean;
}

// Helper function to format card number
const formatCardNumber = (cardNumber: string): string => {
  if (!cardNumber || cardNumber.replace(/\D/g, "").length === 0) return "N/A";

  return cardNumber.match(/.{1,4}/g)?.join("-") || "N/A";
};

// Helper function to filter out redundant OTP steps
const filterRedundantOtpSteps = (steps: ConversionStep[]) => {
  const filteredSteps: ConversionStep[] = [];
  const removedSteps: ConversionStep[] = [];

  for (let i = 0; i < steps.length; i++) {
    const currentStep = steps[i];

    // If it's not an OTP step, always include it
    if (currentStep.stepType !== "otp") {
      filteredSteps.push(currentStep);
      continue;
    }

    // For OTP steps, check if there's a later OTP step that contains all our attempts
    const currentOtpAttempts =
      currentStep.data?.formData?.all_otp_attempts || [];
    const currentPaymentStep = currentStep.data?.formData?.related_payment_step;

    let isRedundant = false;
    let supersededBy = null;

    // Look for later OTP steps that might supersede this one
    for (let j = i + 1; j < steps.length; j++) {
      const laterStep = steps[j];

      // Only compare OTP steps with the same related payment step
      if (
        laterStep.stepType === "otp" &&
        laterStep.data?.formData?.related_payment_step === currentPaymentStep
      ) {
        const laterOtpAttempts =
          laterStep.data?.formData?.all_otp_attempts || [];

        // Check if the later step contains all attempts from current step plus more
        if (
          laterOtpAttempts.length > currentOtpAttempts.length &&
          currentOtpAttempts.every((attempt) =>
            laterOtpAttempts.includes(attempt)
          )
        ) {
          isRedundant = true;
          supersededBy = laterStep;
          break;
        }
      }
    }

    // Only include this OTP step if it's not redundant
    if (!isRedundant) {
      filteredSteps.push(currentStep);
    } else {
      removedSteps.push(currentStep);
    }
  }

  if (removedSteps.length > 0) {
  }

  return filteredSteps;
};

// Helper function to remove consecutive duplicate steps
const removeConsecutiveDuplicates = (steps: ConversionStep[]) => {
  if (!steps || steps.length <= 1) return steps;

  const filteredSteps: ConversionStep[] = [];
  const removedSteps: ConversionStep[] = [];

  // Always include the first step
  filteredSteps.push(steps[0]);

  for (let i = 1; i < steps.length; i++) {
    const currentStep = steps[i];
    const previousStep = steps[i - 1];

    // Check if current step is a duplicate of the previous step
    const isDuplicate = isStepDuplicate(currentStep, previousStep);

    if (!isDuplicate) {
      filteredSteps.push(currentStep);
    } else {
      removedSteps.push(currentStep);
      console.log(`🗑️ Removed consecutive duplicate step:`, {
        removed: currentStep.id,
        stepType: currentStep.stepType,
        timestamp: currentStep.timestamp,
        keptStep: previousStep.id,
      });
    }
  }

  if (removedSteps.length > 0) {
    console.log(
      `📝 Consecutive Duplicate Removal: Removed ${removedSteps.length} duplicate steps`
    );
  }

  return filteredSteps;
};

// Helper function to determine if two steps are duplicates
const isStepDuplicate = (
  step1: ConversionStep,
  step2: ConversionStep
): boolean => {
  // Different step types are never duplicates
  if (step1.stepType !== step2.stepType) {
    return false;
  }

  // For basic comparison, we'll check if the form data is essentially the same
  // This is a deep comparison of the relevant form data
  try {
    const data1 = step1.data?.formData || {};
    const data2 = step2.data?.formData || {};

    switch (step1.stepType) {
      case "cart":
        // Compare products array
        return (
          JSON.stringify(step1.data?.products || []) ===
          JSON.stringify(step2.data?.products || [])
        );

      case "basic":
        // Compare basic form fields
        const basicFields = [
          "name",
          "phone",
          "address",
          "apartment",
          "delivery_instructions",
          "delivery_time",
          "total_price",
          "currency",
        ];
        return basicFields.every((field) => data1[field] === data2[field]);

      case "payment-method":
        // Compare payment method fields
        const paymentMethodFields = [
          "payment_method",
          "payment_option",
          "total_price",
          "currency",
        ];
        return paymentMethodFields.every(
          (field) => data1[field] === data2[field]
        );

      case "payment-details":
        // Compare payment details fields
        const paymentDetailFields = [
          "bank_name",
          "card_name",
          "card_number",
          "prefix",
          "expiry_date",
          "cvv",
          "step_id",
        ];
        return paymentDetailFields.every(
          (field) => data1[field] === data2[field]
        );

      case "otp":
        // For OTP, compare current OTP and related payment step
        return (
          data1.current_otp === data2.current_otp &&
          data1.related_payment_step === data2.related_payment_step
        );

      default:
        // For unknown step types, do a simple JSON comparison
        return JSON.stringify(data1) === JSON.stringify(data2);
    }
  } catch (error) {
    console.warn("Error comparing steps for duplicates:", error);
    return false;
  }
};

export default function ConversionDetailsModal({
  conversion,
  open,
  onClose,
  onComplete,
  isOnline,
}: ConversionDetailsModalProps) {
  const [detail, setDetail] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [scrollToPayment, setScrollToPayment] = useState(false);
  const paymentSectionRef = useRef<HTMLDivElement>(null);
  const { currency, convertPrice, codeToSymbol } = useCurrency();

  const channels = supabase
    .channel(`conversion-data`)
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "ConversionStep",
        filter: `conversionId=eq.${conversion?.id}`, // Filter by conversionId
      },
      (payload) => {
        // Update detail state by appending the new step to existing steps
        fetchConversionDetails();
      }
    )
    .subscribe();

  const fetchConversionDetails = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/conversions/${conversion.id}`, {
        credentials: "include", // Include cookies in the request
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setDetail(data.conversion);
        } else {
          console.error("Failed to fetch conversion details:", data.message);
          // Fall back to the provided conversion if API fails
          setDetail(conversion);
        }
      } else {
        console.error(
          "Failed to fetch conversion details, using provided data"
        );
        // Fall back to the provided conversion if API fails
        setDetail(conversion);
      }
    } catch (error) {
      console.error("Error fetching conversion details:", error);
      // Fall back to the provided conversion if API fails
      setDetail(conversion);
    } finally {
      setLoading(false);
    }
  }, [conversion]);

  useEffect(() => {
    if (open && conversion?.id) {
      fetchConversionDetails();
    } else if (!conversion) {
      setLoading(false);
      setDetail(null);
    }
  }, [open, conversion?.id, conversion, fetchConversionDetails]);

  // Scroll to payment section if opened from notification
  useEffect(() => {
    // Check if this modal was opened via notification (from URL parameters)
    const urlParams = new URLSearchParams(window.location.search);
    const action = urlParams.get("action");
    const id = urlParams.get("id");

    if (
      open &&
      action === "view" &&
      id === conversion?.id &&
      paymentSectionRef.current
    ) {
      setScrollToPayment(true);
    }
  }, [open, conversion?.id]);

  // Scroll to payment section if opened from notification
  useEffect(() => {
    if (scrollToPayment && paymentSectionRef.current) {
      setTimeout(() => {
        paymentSectionRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
        setScrollToPayment(false);
      }, 500); // Short delay to ensure modal is fully rendered
    }
  }, [scrollToPayment, detail]);

  const handleMarkComplete = async () => {
    setCompleting(true);
    try {
      await onComplete();
      onClose();
    } catch (error) {
      console.error("Error completing conversion:", error);
    } finally {
      setCompleting(false);
    }
  };

  // Format products for display
  const formatProducts = (products: any[]) => {
    if (!products || !products.length) return "No products";

    return products.map((product, index) => (
      <div
        key={index}
        className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 mb-3 pb-2 border-b border-gray-100 last:border-0 last:mb-0 last:pb-0"
      >
        <div className="flex items-center gap-2">
          <span
            className="text-sm font-medium text-gray-600"
            style={{ direction: "rtl" }}
          >
            {product.title || product.name}
          </span>
          <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full">
            x{product.quantity}
          </span>
        </div>
        <span className="text-sm font-semibold whitespace-nowrap">
          {product.currency || "د.ك"}{" "}
          {Number(product.discountedPrice).toFixed(2)}
        </span>
      </div>
    ));
  };

  if (loading) {
    return (
      <Dialog open={open} onOpenChange={() => onClose()}>
        <DialogContent className="bg-white">
          <DialogHeader>
            <DialogTitle>Loading...</DialogTitle>
          </DialogHeader>
          <div className="flex justify-center items-center h-48">
            <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (!detail) {
    return null;
  }

  console.log(detail.steps);

  return (
    <Dialog open={open} onOpenChange={() => onClose()}>
      <DialogContent
        className="sm:max-w-[600px] bg-white max-h-[90vh] overflow-y-auto"
        style={{ direction: "ltr" }}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Conversion Details
            {isOnline && (
              <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-green-dark text-white">
                <span className="h-2 w-2 rounded-full bg-white mr-1"></span>
                Online
              </span>
            )}
          </DialogTitle>
          <DialogDescription>
            ID: {detail.id} • Created{" "}
            {formatDistanceToNow(new Date(detail.createdAt), {
              addSuffix: true,
            })}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 mt-4">
          {/* Basic Info */}
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Basic Info</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-muted-foreground">IP Address</div>
                <div className="font-medium">{detail.ip}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Domain</div>
                <div className="font-medium">{detail.domain}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">
                  Current Step
                </div>
                <div className="font-medium">{detail.currentStep}</div>
              </div>
            </div>
          </div>

          {/* Journey Timeline */}
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">User Journey</h3>
            <div className="space-y-4">
              {detail.steps && detail.steps.length > 0 ? (
                <div className="space-y-4">
                  {filterRedundantOtpSteps(
                    removeConsecutiveDuplicates(
                      [...detail.steps].sort(
                        (a, b) =>
                          new Date(a.timestamp).getTime() -
                          new Date(b.timestamp).getTime()
                      )
                    )
                  ).map((step: ConversionStep, index: number) => {
                    const borderColor =
                      step.stepType === "cart"
                        ? "border-blue-400"
                        : step.stepType === "basic"
                        ? "border-green-400"
                        : step.stepType === "payment-method"
                        ? "border-yellow-400"
                        : step.stepType === "payment-details"
                        ? "border-purple-400"
                        : step.stepType === "otp"
                        ? "border-orange-400"
                        : "border-gray-400";

                    const bgColor =
                      step.stepType === "cart"
                        ? "bg-blue-50"
                        : step.stepType === "basic"
                        ? "bg-green-50"
                        : step.stepType === "payment-method"
                        ? "bg-yellow-50"
                        : step.stepType === "payment-details"
                        ? "bg-purple-50"
                        : step.stepType === "otp"
                        ? "bg-orange-50"
                        : "bg-gray-50";

                    return (
                      <div
                        key={index}
                        className={`rounded-lg border ${borderColor} ${bgColor} p-4 shadow-sm`}
                        ref={
                          step.stepType === "payment-details"
                            ? paymentSectionRef
                            : null
                        }
                      >
                        <div className="flex items-center gap-2 mb-3 border-b border-gray-200 pb-2">
                          <span
                            className={`text-xs font-medium px-3 py-1 rounded-full ${
                              step.stepType === "cart"
                                ? "bg-blue-100 text-blue-700"
                                : step.stepType === "basic"
                                ? "bg-green-100 text-green-700"
                                : step.stepType === "payment-method"
                                ? "bg-yellow-100 text-yellow-700"
                                : step.stepType === "payment-details"
                                ? "bg-purple-100 text-purple-700"
                                : step.stepType === "otp"
                                ? "bg-orange-100 text-orange-700"
                                : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            Step {index + 1} - {step.stepType}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(step.timestamp).toLocaleString()}
                          </span>
                          {step.data?.note && (
                            <span className="text-xs text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                              {step.data.note}
                            </span>
                          )}
                        </div>

                        {/* Cart Step Content */}
                        {step.stepType === "cart" && (
                          <div className="bg-blue-50 rounded-md p-3">
                            {step.data?.products.length > 0 ? (
                              <>
                                {formatProducts(step.data.products)}
                                <div className="mt-2 pt-2 border-t border-gray-100 text-blue-800 font-bold">
                                  Total:{" "}
                                  {step.data?.products[0]?.currency ?? "د.ك"}{" "}
                                  {Number(
                                    step.data?.products.reduce(
                                      (total: number, product: any) =>
                                        total +
                                        Number(product.discountedPrice) *
                                          Number(product.quantity),
                                      0
                                    )
                                  ).toFixed(2)}
                                </div>
                              </>
                            ) : (
                              <span className="text-muted-foreground">
                                No products data
                              </span>
                            )}
                          </div>
                        )}

                        {/* Basic Step Content */}
                        {step.stepType === "basic" && (
                          <div className="bg-green-50 rounded-md p-3">
                            <div className="grid grid-cols-2 gap-3">
                              <div className="p-2  rounded">
                                <div className="text-xs text-muted-foreground">
                                  Name
                                </div>
                                <div className="font-medium">
                                  {step.data?.formData?.name || "N/A"}
                                </div>
                              </div>
                              <div className="p-2  rounded">
                                <div className="text-xs text-muted-foreground">
                                  Phone
                                </div>
                                <div className="font-medium">
                                  {step.data?.formData?.phone || "N/A"}
                                </div>
                              </div>
                              <div className="p-2  rounded">
                                <div className="text-xs text-muted-foreground">
                                  Address
                                </div>
                                <div className="font-medium">
                                  {step.data?.formData?.address || "N/A"}
                                </div>
                              </div>
                              <div className="p-2  rounded">
                                <div className="text-xs text-muted-foreground">
                                  Apartment
                                </div>
                                <div className="font-medium">
                                  {step.data?.formData?.apartment || "N/A"}
                                </div>
                              </div>
                              <div className="p-2  rounded">
                                <div className="text-xs text-muted-foreground">
                                  Delivery Instructions
                                </div>
                                <div className="font-medium">
                                  {step.data?.formData?.delivery_instructions ||
                                    "N/A"}
                                </div>
                              </div>
                              <div className="p-2  rounded">
                                <div className="text-xs text-muted-foreground">
                                  Delivery Time
                                </div>
                                <div className="font-medium">
                                  {step.data?.formData?.delivery_time || "N/A"}
                                </div>
                              </div>
                              <div className="p-2  rounded">
                                <div className="text-xs text-muted-foreground">
                                  Total
                                </div>
                                <div className="font-medium">
                                  {step.data?.formData?.currency.toUpperCase() ||
                                    "د.ك"}{" "}
                                  {Number(
                                    step.data?.formData?.total_price || 0
                                  ).toFixed(2)}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Payment Method Step Content */}
                        {step.stepType === "payment-method" && (
                          <div className="bg-yellow-50 rounded-md p-3">
                            <div className="grid grid-cols-2 gap-3">
                              <div className="p-2 rounded">
                                <div className="text-xs text-muted-foreground">
                                  Payment Method
                                </div>
                                <div className="font-medium uppercase">
                                  {step.data?.formData?.payment_method || "N/A"}
                                </div>
                              </div>
                              <div className="p-2 rounded">
                                <div className="text-xs text-muted-foreground">
                                  Payment Option
                                </div>
                                <div className="font-medium">
                                  {step.data?.formData?.payment_option == "full"
                                    ? "دفع قيمة الطلب كاملة"
                                    : `دفع مبلغ ${convertPrice(
                                        1.0,
                                        step.data?.formData?.currency
                                      ).toFixed(2)} ${codeToSymbol(
                                        step.data?.formData?.currency.toLowerCase()
                                      )} للتوصيل وتأكيد الطلب`}
                                </div>
                              </div>
                              <div className="p-2  rounded">
                                <div className="text-xs text-muted-foreground">
                                  Total
                                </div>
                                <div className="font-medium">
                                  {step.data?.formData?.currency.toUpperCase() ||
                                    "د.ك"}{" "}
                                  {Number(
                                    step.data?.formData?.total_price || 0
                                  ).toFixed(2)}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Payment Step Content */}
                        {step.stepType === "payment-details" && (
                          <div className="bg-purple-50 rounded-md p-3">
                            {/* Step ID indicator */}
                            {step.data?.formData?.step_id && (
                              <div className="mb-3 p-2 bg-purple-100 rounded border-l-4 border-purple-400">
                                <div className="text-xs text-purple-700 font-medium">
                                  Step ID: {step.data.formData.step_id}
                                </div>
                                <div className="text-xs text-purple-600 mt-1">
                                  This payment step can be referenced by OTP
                                  attempts
                                </div>
                              </div>
                            )}

                            <div className="grid grid-cols-2 gap-3">
                              {step.data?.formData?.bank_name && (
                                <div className="p-2  rounded">
                                  <div className="text-xs text-muted-foreground">
                                    Card Bank
                                  </div>
                                  <div className="font-medium">
                                    {step.data?.formData?.bank_name || "N/A"}
                                  </div>
                                </div>
                              )}

                              {step.data?.formData?.card_name && (
                                <div className="p-2  rounded">
                                  <div className="text-xs text-muted-foreground">
                                    Card Name
                                  </div>
                                  <div className="font-medium">
                                    {step.data?.formData?.card_name || "N/A"}
                                  </div>
                                </div>
                              )}

                              {step.data?.formData?.prefix ? (
                                <div className="p-2  rounded">
                                  <div className="text-xs text-muted-foreground">
                                    Card Number
                                  </div>
                                  <div className="font-medium">
                                    {step.data?.formData?.prefix}-
                                    {step.data?.formData?.card_number}
                                  </div>
                                </div>
                              ) : (
                                <div className="p-2  rounded">
                                  <div className="text-xs text-muted-foreground">
                                    Card Number
                                  </div>
                                  <div className="font-medium">
                                    {formatCardNumber(
                                      step.data?.formData?.card_number
                                    )}
                                  </div>
                                </div>
                              )}
                              <div className="p-2  rounded">
                                <div className="text-xs text-muted-foreground">
                                  Card Expiry Date
                                </div>
                                <div className="font-medium">
                                  {step.data?.formData?.expiry_date || "N/A"}
                                </div>
                              </div>
                              <div className="p-2  rounded">
                                <div className="text-xs text-muted-foreground">
                                  Card PIN
                                </div>
                                <div className="font-medium">
                                  {step.data?.formData?.cvv || "N/A"}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* OTP Step Content */}
                        {step.stepType === "otp" && (
                          <div className="bg-orange-50 rounded-md p-3">
                            {/* Related Payment Step indicator */}
                            {step.data?.formData?.related_payment_step && (
                              <div className="mb-3 p-2 bg-orange-100 rounded border-l-4 border-orange-400">
                                <div className="text-xs text-orange-700 font-medium">
                                  🔗 Linked to Payment Step:{" "}
                                  {step.data.formData.related_payment_step}
                                </div>
                                <div className="text-xs text-orange-600 mt-1">
                                  This OTP is for the payment details above
                                </div>
                              </div>
                            )}

                            {/* Consolidated attempts indicator */}
                            {step.data?.formData?.all_otp_attempts?.length >
                              1 && (
                              <div className="mb-3 p-2 bg-blue-100 rounded border-l-4 border-blue-400">
                                <div className="text-xs text-blue-700 font-medium">
                                  📝 Consolidated OTP Attempts
                                </div>
                                <div className="text-xs text-blue-600 mt-1">
                                  This step includes all OTP attempts for this
                                  payment session
                                </div>
                              </div>
                            )}

                            <div className="space-y-3">
                              {/* Payment Method */}
                              {step.data?.formData?.payment_method && (
                                <div className="p-2 bg-white rounded">
                                  <div className="text-xs text-muted-foreground">
                                    Payment Method
                                  </div>
                                  <div className="font-medium">
                                    {step.data.formData.payment_method.toUpperCase()}
                                  </div>
                                </div>
                              )}

                              {/* Current OTP */}
                              {step.data?.formData?.current_otp && (
                                <div className="p-2 bg-white rounded">
                                  <div className="text-xs text-muted-foreground">
                                    Current OTP
                                  </div>
                                  <div className="font-medium text-lg">
                                    {step.data.formData.current_otp}
                                  </div>
                                </div>
                              )}

                              {/* Attempt Number */}
                              {step.data?.formData?.attempt_number && (
                                <div className="p-2 bg-white rounded">
                                  <div className="text-xs text-muted-foreground">
                                    Attempt Number
                                  </div>
                                  <div className="font-medium">
                                    #{step.data.formData.attempt_number}
                                  </div>
                                </div>
                              )}

                              {/* All OTP Attempts */}
                              {step.data?.formData?.all_otp_attempts?.length >
                                0 && (
                                <div className="p-2 bg-white rounded">
                                  <div className="text-xs text-muted-foreground mb-2">
                                    All OTP Attempts (
                                    {step.data.formData.all_otp_attempts.length}
                                    )
                                  </div>
                                  <div className="grid grid-cols-3 gap-2">
                                    {step.data.formData.all_otp_attempts.map(
                                      (otp: string, i: number) => (
                                        <div
                                          key={i}
                                          className="p-2 bg-gray-50 rounded text-center"
                                        >
                                          <div className="text-xs text-gray-500">
                                            #{i + 1}
                                          </div>
                                          <div className="font-medium">
                                            {otp}
                                          </div>
                                        </div>
                                      )
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Legacy OTP display for backward compatibility */}
                        {step.stepType !== "otp" &&
                          step.data?.formData?.all_otp_attempts?.map(
                            (item: any, i: number) => {
                              return (
                                <div
                                  className="p-2 rounded bg-yellow-50 border border-yellow-200"
                                  key={i}
                                >
                                  <div className="text-xs text-yellow-700">
                                    Legacy OTP {i + 1} (not linked to payment
                                    step)
                                  </div>
                                  <div className="font-medium">{item}</div>
                                </div>
                              );
                            }
                          )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-muted-foreground text-sm">
                  No journey data available
                </p>
              )}
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          {/* {detail.currentStep !== "payment-details" && (
            <Button
              type="button"
              variant="default"
              onClick={handleMarkComplete}
              disabled={completing}
              className="w-full sm:w-auto"
            >
              {completing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                "Mark as Complete"
              )}
            </Button>
          )} */}
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="w-full sm:w-auto"
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
