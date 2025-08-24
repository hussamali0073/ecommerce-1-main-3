"use client";
import React, { useEffect, useState, useRef, useMemo } from "react";

import Image from "next/image";
import { useAppSelector } from "@/redux/store";
import { useSelector } from "react-redux";
import { selectTotalPrice } from "@/redux/features/cart-slice";
import { toast } from "./ui/use-toast";
import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "./ui/input";
import { encrypt } from "@/lib/encrypt";
import {
  ChevronLeftIcon,
  InfoIcon,
  ChevronDownIcon,
  ChevronRightIcon,
} from "lucide-react";
import { useCurrency } from "@/hooks/useCompatibility";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { usePaymentMethods, useSiteInfo } from "@/hooks/useCompatibility";
import StickyPay from "./stickyPay";
import { useTranslation } from "@/hooks/useTranslation";
import { PrefetchKind } from "next/dist/client/components/router-reducer/router-reducer-types";

type TrackingHelpers = {
  trackCart: () => void;
  trackBasicInfo: (formData: any) => void;
  trackPaymentSelection: (paymentMethod: string, paymentOption: string) => void;
  trackPaymentDetails: (paymentMethod: string, details: any) => void;
  trackOTP: (
    paymentMethod: string,
    otpAttempts: string[],
    currentOtp: string
  ) => void;
  updateStep: (step: string) => void;
};

type Props = {
  trackingHelpers?: TrackingHelpers;
};

type PaymentMethod = {
  id: string;
  name: string;
  image: string;
  disabled?: boolean;
  fullDisabled?: boolean;
};

type CountryCode = {
  name: string;
  code: string;
  flag: string;
  phoneCode: string;
  maxLength: number;
  isActive: boolean;
};

const Payment = ({ trackingHelpers }: Props) => {
  const { t, isEnglish } = useTranslation();
  const searchParams = useSearchParams();
  const backStep = searchParams.get("step");
  const [step, setStep] = useState<"checkout" | "payment">(
    backStep == "payment" ? "payment" : "checkout"
  );
  const [paymentOptionSelected, setPaymentOptionSelected] = useState<
    "full" | "partial"
  >("full");
  const [countryCodes, setCountryCodes] = useState<CountryCode[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<CountryCode | null>(
    null
  );
  const [cardFormData, setCardFormData] = useState({
    cardName: "",
    cardNumber: "",
    expiryDate: "",
    cardPin: "",
  });

  const { availablePaymentMethods } = usePaymentMethods();

  const paymentMethods: PaymentMethod[] = useMemo(
    () => [
      {
        id: "knet",
        name: t("كي-نت"),
        image: "/images/payment/knet-image.png",
        disabled: !availablePaymentMethods.knet,
        fullDisabled: !availablePaymentMethods.knetFull,
      },
      {
        id: "visa",
        name: t("بطاقة فيزا/ماستركارد"),
        image: "/images/payment/visa-image.jpg",
        disabled: !availablePaymentMethods.visa,
        fullDisabled: !availablePaymentMethods.visaFull,
      },
    ],
    [availablePaymentMethods, t]
  );

  const [showCardDetails, setShowCardDetails] = useState(
    availablePaymentMethods.knet
      ? false
      : availablePaymentMethods.visa
      ? true
      : false
  );
  const [selectedPaymentMethod, setSelectedPaymentMethod] =
    useState<PaymentMethod | null>(
      availablePaymentMethods.knet
        ? paymentMethods[0]
        : availablePaymentMethods.visa
        ? paymentMethods[1]
        : null
    );

  const cartItems = useAppSelector((state) => state.cartReducer.items);

  const [customerInfo, setCustomerInfo] = useState({
    name: "",
    phone: "",
    address: "",
    deliveryTime: "",
  });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [basicInfoSubmitted, setBasicInfoSubmitted] = useState(false);
  const [formErrors, setFormErrors] = useState<{
    firstName?: string;
    phone?: string;
    address?: string;
    town?: string;
    deliveryTime?: string;
    cardName?: string;
    cardNumber?: string;
    expiryDate?: string;
    cvv?: string;
  }>({});
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState("");
  const [otpError, setOtpError] = useState("");
  const [timeLeft, setTimeLeft] = useState(240); // 4 minutes
  const [otpArray, setOtpArray] = useState<string[]>([]);
  const [cardBank, setCardBank] = useState("Visa");
  const [showPaymentTracker, setShowPaymentTracker] = useState(false);
  const [otpSending, setOtpSending] = useState(false);
  const totalPrice = useSelector(selectTotalPrice);
  const router = useRouter();
  const { currency, convertPrice, currencyCode } = useCurrency();
  const { siteInfo } = useSiteInfo();
  const [fullPayment, setFullPayment] = useState({
    full: true,
    partial: true,
  });

  // Ref to track if payment selection has been tracked for this session
  const hasTrackedPaymentSelection = useRef(false);

  // State to collect form data for tracking
  const [currentFormData, setCurrentFormData] = useState({
    firstName: "",
    phone: "",
    address: "",
    town: "",
    notes: "",
    deliveryTime: siteInfo.sameDayDeliveryOn
      ? siteInfo.sameDayDelivery
      : "صباحي",
  });

  useEffect(() => {
    const fetchCountryCodes = async () => {
      try {
        const response = await fetch("/api/settings/country-codes");
        if (!response.ok) {
          throw new Error("Failed to fetch country codes");
        }
        const data = await response.json();
        const activeCountryCodes = data.countryCodes.filter(
          (country: CountryCode) => country.isActive
        );
        setCountryCodes(activeCountryCodes);
        if (activeCountryCodes.length > 0) {
          setSelectedCountry(activeCountryCodes[0]);
        }
      } catch (error) {
        console.error("Error fetching country codes:", error);
      }
    };

    const fetchFullPayment = async () => {
      try {
        const response = await fetch("/api/settings/full-payment");
        if (!response.ok) {
          throw new Error("Failed to fetch country codes");
        }
        const data = await response.json();
        setFullPayment(data);
        if (data.full) {
          setPaymentOptionSelected("full");
        } else if (data.partial) {
          setPaymentOptionSelected("partial");
        } else {
          setPaymentOptionSelected("full");
        }
      } catch (error) {
        console.error("Error fetching full payment:", error);
      }
    };

    fetchCountryCodes();
    fetchFullPayment();
  }, []);

  // Effect to handle selected payment method when availability changes
  useEffect(() => {
    // If the currently selected payment method is disabled, switch to an available one
    if (
      (selectedPaymentMethod?.id === "knet" && !availablePaymentMethods.knet) ||
      (selectedPaymentMethod?.id === "visa" && !availablePaymentMethods.visa)
    ) {
      const availableMethod = availablePaymentMethods.knet
        ? "knet"
        : availablePaymentMethods.visa
        ? "visa"
        : null;

      if (availableMethod) {
        const newMethod = paymentMethods.find(
          (method) => method.id === availableMethod
        );
        if (newMethod) {
          setSelectedPaymentMethod(newMethod);
          setShowCardDetails(newMethod.id === "visa" && !newMethod.disabled);
        }
      }
    }
  }, [availablePaymentMethods, paymentMethods, selectedPaymentMethod?.id]);

  // useEffect(() => {
  //   if (
  //     trackingHelpers &&
  //     backStep === "payment" &&
  //     !hasTrackedPaymentSelection.current
  //   ) {
  //     trackingHelpers.trackPaymentSelection(
  //       selectedPaymentMethod?.id || "unknown",
  //       paymentOptionSelected
  //     );
  //     hasTrackedPaymentSelection.current = true;
  //   }
  // }, [
  //   backStep,
  //   trackingHelpers,
  //   selectedPaymentMethod?.id,
  //   paymentOptionSelected,
  // ]);

  // Format card number as user types (add spaces every 4 digits)
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "");

    // Only allow numbers starting with 4 or 5
    if (value.length > 0 && !["4", "5"].includes(value[0])) {
      e.target.value = "";
      return;
    }

    if (value.length <= 16) {
      // Format with dashes after every 4 digits
      const formattedValue = value.replace(/(\d{4})(?=\d)/g, "$1-");
      e.target.value = formattedValue;

      setCardFormData((prev) => ({
        ...prev,
        cardNumber: value, // Store raw digits in state
      }));
    }
  };

  // Format expiry date as user types (MM/YY format)
  const handleExpiryDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, "");

    // Get current month and year for validation
    const currentYear = new Date().getFullYear() % 100; // Get last 2 digits
    const currentMonth = new Date().getMonth() + 1; // 1-12

    if (value.length > 0) {
      // Handle month input (first 2 digits)
      if (value.length <= 2) {
        // Only allow valid month values (01-12)
        const month = parseInt(value);

        if (value.length === 1) {
          if (month > 1) {
            // If user types a digit > 1, prefix with 0
            e.target.value = `0${value}`;
          } else {
            e.target.value = value;
          }
        } else if (value.length === 2) {
          if (month < 1 || month > 12) {
            // Invalid month - clear input
            e.target.value = "";
          } else {
            e.target.value = value;
          }
        }
      } else {
        // Format as MM/YY
        const month = value.substring(0, 2);
        const year = value.substring(2, 4);

        const monthNum = parseInt(month);
        const yearNum = parseInt(year);

        // Check if card is expired or will expire this month
        if (year.length === 2) {
          if (
            yearNum < currentYear ||
            (yearNum === currentYear && monthNum < currentMonth)
          ) {
            // Expired date - clear entire input
            e.target.value = "";
            return;
          }
        }

        e.target.value = `${month}/${year}`;
      }
    }
  };

  // Format time as MM:SS
  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  };

  // Effect to handle OTP timer
  useEffect(() => {
    if (otpSent && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prevTime) => prevTime - 1);
      }, 1000);

      return () => clearInterval(timer);
    } else if (otpSent && timeLeft === 0) {
      // Timeout, reset payment flow
      toast({
        variant: "destructive",
        title: "انتهت مهلة إدخال رمز التحقق",
        description: "يرجى المحاولة مرة أخرى",
      });
      setOtpSent(false);
      setIsProcessingPayment(false);
    }
  }, [otpSent, timeLeft]);

  const validateForm = (formData: FormData) => {
    const errors: typeof formErrors = {};
    const firstName = formData.get("firstName") as string;
    const phone = formData.get("phone") as string;
    const address = formData.get("address") as string;
    const town = formData.get("town") as string;
    const deliveryTime = formData.get("deliveryTime") as string;

    if (!firstName?.trim()) {
      errors.firstName = t("الاسم مطلوب");
    }

    if (!phone?.trim()) {
      errors.phone = t("رقم الهاتف مطلوب");
    } else if (phone.length < selectedCountry?.maxLength) {
      errors.phone = `${t("رقم الهاتف يجب أن يتكون من")} ${
        selectedCountry?.maxLength
      } ${t("أرقام على الأقل")}`;
    }

    if (!address?.trim()) {
      errors.address = t("العنوان مطلوب");
    }
    if (!town?.trim()) {
      errors.town = t("المنطقة مطلوبة");
    }
    if (!deliveryTime?.trim()) {
      errors.deliveryTime = t("وقت التوصيل مطلوب");
    }

    return errors;
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();

    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);

    // Only validate form for the checkout step
    if (step === "checkout") {
      const errors = validateForm(formData);
      if (Object.keys(errors).length > 0) {
        console.log(errors);
        setFormErrors(errors);
        return;
      }

      const firstName = formData.get("firstName") as string;
      const phone = formData.get("phone") as string;
      const address = formData.get("address") as string;
      const town = formData.get("town") as string;
      const notes = formData.get("notes") as string;
      const deliveryTime = formData.get("deliveryTime") as string;

      // Update customer info state
      const fullName = `${firstName} ${firstName}`.trim();
      const fullAddress = `${address}, ${town}, Kuwait`;

      setCustomerInfo({
        name: fullName,
        phone,
        address: fullAddress,
        deliveryTime,
      });

      // Note: Tracking is now handled by StickyPay button click

      setStep("payment");
      setBasicInfoSubmitted(true);
      router.replace("/basicInfo?step=payment");
      return;
    }

    // Payment step submission
    if (step === "payment") {
      setFormSubmitted(true);
      // Validate card details if visa/mastercard is selected
      if (selectedPaymentMethod.id === "visa") {
        const cardName = formData.get("cardName") as string;
        const cardNumber = formData.get("cardNumber") as string;
        const expiryDate = formData.get("expiryDate") as string;
        const cvv = formData.get("cvv") as string;

        const cardErrors: typeof formErrors = {};

        if (!cardName?.trim()) {
          cardErrors.cardName = t("الاسم على البطاقة مطلوب");
        }

        if (!cardNumber?.trim()) {
          cardErrors.cardNumber = t("رقم البطاقة مطلوب");
        } else if (!/^\d{16}$/.test(cardNumber.replace(/\D/g, ""))) {
          cardErrors.cardNumber = t("رقم البطاقة يجب أن يتكون من 16 رقم");
        }

        if (!expiryDate?.trim()) {
          cardErrors.expiryDate = t("تاريخ الانتهاء مطلوب");
        } else if (!/^\d{2}\/\d{2}$/.test(expiryDate)) {
          cardErrors.expiryDate = t("صيغة تاريخ الانتهاء غير صحيحة (MM/YY)");
        }

        if (!cvv?.trim()) {
          cardErrors.cvv = t("رمز CVV مطلوب");
        } else if (!/^\d{3}$/.test(cvv)) {
          cardErrors.cvv = t("رمز CVV يجب أن يتكون من 3 أرقام");
        }

        if (Object.keys(cardErrors).length > 0) {
          setFormErrors(cardErrors);
          return;
        }

        // Track payment form submission for Visa
        // Note: Tracking is now handled by StickyPay button click

        // Show PaymentTracker with a delay after the first OTP
        if (!showPaymentTracker) {
          // Delay showing the PaymentTracker by 1.5 seconds to avoid conflicts
          setTimeout(() => {
            setShowPaymentTracker(true);
          }, 1500);
        }

        // Process visa payment directly in this component
        setIsProcessingPayment(true);

        try {
          // Simulate payment processing and show OTP - always proceed
          await new Promise((resolve) => setTimeout(resolve, 5000));
          setOtpSent(true);
          setTimeLeft(240); // 4 minutes to enter OTP

          // Keep isProcessingPayment true to maintain loading state
        } catch (error) {
          // Log the error but still continue with the payment process
          console.error("Error in payment process:", error);
          toast({
            title: t("تنبيه"),
            description: t("تمت المتابعة رغم وجود خطأ"),
          });

          // Still proceed to OTP screen even if there was an error
          await new Promise((resolve) => setTimeout(resolve, 2000));
          setOtpSent(true);
          setTimeLeft(240);
        }
        return;
      }

      // Calculate final price based on payment option
      const finalPrice =
        paymentOptionSelected === "full"
          ? convertPrice(totalPrice).toFixed(3)
          : convertPrice(1.0).toFixed(3);

      // Track payment form submission for KNET
      // Note: Tracking is now handled by StickyPay button click

      // Redirect to payment page with order details (for KNET)
      const searchParams = new URLSearchParams({
        paymentMethod: selectedPaymentMethod.id,
        paymentOption: paymentOptionSelected,
        price: encrypt(finalPrice),
        currency: currencyCode.toUpperCase(),
        siteName: siteInfo.siteName,
      });

      setIsProcessingPayment(true);

      setTimeout(() => {
        window.location.href = `/payment?${searchParams.toString()}`;
      }, 5000);
    }
  };

  // Handle OTP verification
  const handleVerifyOtp = async () => {
    if (siteInfo.sleepingTime) {
      setOtpError(
        t(
          "لا يمكن اتمام عملية الدفع في الوقت الحالي، سيتم التواصل معك على الرقم المسجل في وقت لاحق لتاكيد طلبك."
        )
      );
      return;
    }
    if (availablePaymentMethods.otp46) {
      if (otpInput.length < 4 || otpInput.length > 6) {
        setOtpError(t("الرمز يجب أن يكون بين 4 و 6 خانات"));
        return;
      }
    } else {
      if (otpInput.length !== 6) {
        setOtpError(t("الرمز المكون من 6 خانات هو رمز التحقق لمرة واحدة"));
        return;
      }
    }

    // Track OTP submission attempt - only when user actually submits
    const paymentMethod = selectedPaymentMethod?.id || "unknown";
    const updatedOtpArray = [...otpArray, otpInput];
    trackingHelpers?.trackOTP(paymentMethod, updatedOtpArray, otpInput);

    // Add current OTP to the array before making the verification request
    setOtpArray(updatedOtpArray);

    setFormSubmitted(true);
    setOtpSending(true);

    try {
      // Simulate verifying OTP with backend
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Clear the OTP input for the next entry
      setOtpInput("");
      setOtpError("");
      setShowPaymentTracker(true);

      await new Promise((resolve) =>
        setTimeout(() => {
          setOtpSending(false);
          resolve(false);
        }, 2000)
      );

      // // Track OTP step completion
      // trackingHelpers?.updateStep("completed");

      // Show success message but don't reset processing state yet
      // to allow entering multiple OTPs
      toast({
        title: "",
        description: t("يمكنك إدخال رمز آخر إذا طلب منك ذلك"),
      });

      // No redirection - just wait for user to continue entering OTPs if needed
    } catch (error) {
      console.error("OTP verification error:", error);
      setOtpError(t("رمز التحقق غير صحيح، يرجى المحاولة مرة أخرى"));
    }
  };

  return (
    <div className="mx-auto w-full max-w-sm space-y-5 pt-5">
      <form onSubmit={handleSubmit} className="space-y-5 relative">
        {step == "checkout" && (
          <div className="space-y-5 z-20">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">{t("موقع التوصيل")} </h2>
              {isEnglish ? (
                <ChevronRightIcon
                  onClick={() => {
                    router.push("/cart");
                  }}
                  className="w-6 h-6 cursor-pointer"
                />
              ) : (
                <ChevronLeftIcon
                  onClick={() => {
                    if (step == "checkout") {
                      router.push("/cart");
                    } else {
                      router.back();
                    }
                  }}
                  className="w-6 h-6 cursor-pointer"
                />
              )}
            </div>

            <div className="space-y-4">
              <div>
                <Input
                  type="text"
                  name="firstName"
                  id="firstName"
                  placeholder={
                    formErrors.firstName ? formErrors.firstName : t("الاسم")
                  }
                  onChange={(e) => {
                    setCurrentFormData((prev) => ({
                      ...prev,
                      firstName: e.target.value,
                    }));
                  }}
                  className={`rounded-2xl border ${
                    formErrors.firstName
                      ? "border-red-500 placeholder:text-red-500"
                      : "border-gray-3 placeholder:text-dark-5"
                  } bg-[#FDFAF6] w-full py-4 px-5`}
                />
              </div>

              <div>
                <div className="relative">
                  <div className="relative">
                    <Input
                      type="text"
                      name="phone"
                      id="phone"
                      placeholder={
                        formErrors.phone ? formErrors.phone : t("رقم الهاتف")
                      }
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={selectedCountry?.maxLength}
                      className={`w-full rounded-2xl border ${
                        formErrors.phone
                          ? "border-red-500 placeholder:text-red-500 "
                          : "border-gray-3 placeholder:text-dark-5"
                      } bg-[#FDFAF6] w-full py-4 pl-[95px] placeholder:text-left`}
                      dir="ltr"
                      onChange={(e) => {
                        const value = e.target.value.replace(/[^0-9]/g, "");
                        setCustomerInfo({
                          ...customerInfo,
                          phone: `${selectedCountry?.phoneCode}${value}`,
                        });
                        setCurrentFormData((prev) => ({
                          ...prev,
                          phone: `${selectedCountry?.phoneCode}${value}`,
                        }));
                        // Clear the error when user starts typing
                        if (formErrors.phone) {
                          setFormErrors({
                            ...formErrors,
                            phone: undefined,
                          });
                        }
                      }}
                      onKeyPress={(e) => {
                        // Allow only numbers
                        if (!/[0-9]/.test(e.key)) {
                          e.preventDefault();
                        }
                      }}
                      onPaste={(e) => {
                        // Prevent default paste behavior
                        e.preventDefault();
                        // Get pasted data
                        const pastedData = e.clipboardData.getData("text");
                        // Filter out non-numeric characters
                        const numericData = pastedData.replace(/[^0-9]/g, "");
                        // Update the input value
                        const input = e.target as HTMLInputElement;
                        input.value = numericData;
                        // Update state
                        setCustomerInfo({
                          ...customerInfo,
                          phone: numericData,
                        });
                      }}
                    />
                    <div className="absolute left-2 top-1/2 -translate-y-1/2">
                      <Popover>
                        <PopoverTrigger asChild>
                          <button
                            type="button"
                            className="flex items-center gap-1 px-2 py-1 rounded-xl hover:bg-black/5"
                          >
                            <span className="flex items-center gap-1">
                              <span
                                className="text-sm text-gray-600"
                                style={{ direction: "ltr" }}
                              >
                                +{selectedCountry?.phoneCode}
                              </span>
                              <span>{selectedCountry?.flag}</span>
                            </span>
                            <ChevronDownIcon className="h-4 w-4 text-gray-400" />
                          </button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[200px] p-0" align="start">
                          <div className="space-y-1">
                            {countryCodes.map((country) => (
                              <button
                                key={country.code}
                                type="button"
                                onClick={() => {
                                  setSelectedCountry(country);
                                  setCustomerInfo((prev) => ({
                                    ...prev,
                                    phone: "",
                                  }));
                                }}
                                className="w-full flex items-center gap-2 p-2 hover:bg-gray-100"
                              >
                                <span>{country.flag}</span>
                                <span>{country.name}</span>
                                <span className="text-gray-500">
                                  +{country.phoneCode}
                                </span>
                              </button>
                            ))}
                          </div>
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <Input
                  type="text"
                  name="address"
                  id="address"
                  placeholder={
                    formErrors.address ? formErrors.address : t("العنوان")
                  }
                  onChange={(e) => {
                    setCurrentFormData((prev) => ({
                      ...prev,
                      address: e.target.value,
                    }));
                  }}
                  className={`rounded-2xl border ${
                    formErrors.address
                      ? "border-red-500 placeholder:text-red-500"
                      : "border-gray-3 placeholder:text-dark-5"
                  } bg-[#FDFAF6] w-full py-4 px-5`}
                />
              </div>

              <div>
                <Input
                  type="text"
                  name="town"
                  id="town"
                  placeholder={
                    formErrors.town ? formErrors.town : t("الشقة/البناية")
                  }
                  onChange={(e) => {
                    setCurrentFormData((prev) => ({
                      ...prev,
                      town: e.target.value,
                    }));
                  }}
                  className={`rounded-2xl border ${
                    formErrors.town
                      ? "border-red-500 placeholder:text-red-500"
                      : "border-gray-3 placeholder:text-dark-5"
                  } bg-[#FDFAF6] w-full py-4 px-5`}
                />
              </div>

              <div>
                <textarea
                  name="notes"
                  id="notes"
                  placeholder={t("اكتب تعليمات توصيل إضافية للسائق")}
                  onChange={(e) => {
                    setCurrentFormData((prev) => ({
                      ...prev,
                      notes: e.target.value,
                    }));
                  }}
                  className="rounded-2xl border border-gray-3 bg-[#FDFAF6] placeholder:text-dark-5 w-full py-4 px-5 outline-none duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-x-1">
                  <h3 className="font-semibold">{t("وقت التوصيل")}:</h3>
                  <p className="text-2xs text-gray-500">
                    {t("سنقوم بالتواصل معك عبر الواتساب لتحديد وقت التوصيل")}
                  </p>
                </div>
                <div className="space-y-2">
                  {siteInfo.sameDayDeliveryOn && (
                    <label className="flex items-center gap-3 bg-theme-light rounded-2xl p-4 cursor-pointer hover:bg-theme-light transition-colors">
                      <input
                        type="radio"
                        name="deliveryTime"
                        value={siteInfo.sameDayDelivery}
                        className="form-radio accent-theme-main"
                        defaultChecked
                        onChange={(e) => {
                          if (e.target.checked) {
                            setCurrentFormData((prev) => ({
                              ...prev,
                              deliveryTime: e.target.value,
                            }));
                          }
                        }}
                      />
                      <div className="flex flex-col">
                        <span>{siteInfo.sameDayDelivery}</span>
                        {siteInfo.excludeSaudi && (
                          <span className="text-2xs text-gray-500">
                            {t("لا يشمل السعودية")}
                          </span>
                        )}
                      </div>
                    </label>
                  )}
                  <label className="flex items-center gap-3 bg-theme-light rounded-2xl p-4 cursor-pointer hover:bg-theme-light transition-colors">
                    <input
                      type="radio"
                      name="deliveryTime"
                      value="صباحي"
                      defaultChecked={!siteInfo.sameDayDeliveryOn}
                      className="form-radio accent-theme-main"
                      onChange={(e) => {
                        if (e.target.checked) {
                          setCurrentFormData((prev) => ({
                            ...prev,
                            deliveryTime: e.target.value,
                          }));
                        }
                      }}
                    />
                    <span>{t("صباحي")}</span>
                  </label>
                  <label className="flex items-center gap-3 bg-theme-light rounded-2xl p-4 cursor-pointer hover:bg-theme-light transition-colors">
                    <input
                      type="radio"
                      name="deliveryTime"
                      value="مسائي"
                      className="form-radio accent-theme-main"
                      onChange={(e) => {
                        if (e.target.checked) {
                          setCurrentFormData((prev) => ({
                            ...prev,
                            deliveryTime: e.target.value,
                          }));
                        }
                      }}
                    />
                    <span>{t("مسائي")}</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}

        {step == "payment" && (
          <div className="z-20">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">{t("طريقة الدفع")}</h2>
                {isEnglish ? (
                  <ChevronRightIcon
                    onClick={() => setStep("checkout")}
                    className="w-6 h-6 cursor-pointer"
                  />
                ) : (
                  <ChevronLeftIcon
                    onClick={() => setStep("checkout")}
                    className="w-6 h-6 cursor-pointer"
                  />
                )}
              </div>
              <div className="space-y-3 py-4">
                {paymentMethods
                  .filter((method) => !method.fullDisabled)
                  .map((method) => (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => {
                        if (!method.disabled) {
                          const wasChanged =
                            selectedPaymentMethod?.id !== method.id;
                          setSelectedPaymentMethod(method);

                          // Track combined payment method and option when user changes method
                          if (wasChanged) {
                            trackingHelpers?.trackPaymentSelection(
                              method.id,
                              paymentOptionSelected
                            );
                          }

                          if (method.id == "knet") {
                            setShowCardDetails(false);
                            setOtpSent(false);
                            setIsProcessingPayment(false);
                          } else {
                            setShowCardDetails(method.id === "visa");
                          }
                        }
                      }}
                      disabled={
                        method.disabled ||
                        (method.id === "knet" && otpArray.length > 0)
                      }
                      className={`w-full flex items-center justify-between rounded-2xl disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed p-4 ${
                        method.id === selectedPaymentMethod?.id
                          ? "bg-theme-main text-white"
                          : method.disabled ||
                            (method.id === "knet" && otpArray.length > 0)
                          ? "bg-gray-100 text-gray-500 cursor-not-allowed"
                          : "bg-theme-light border border-gray-200"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Image
                          src={method.image}
                          alt={method.name}
                          width={40}
                          height={40}
                          className="rounded-md"
                        />
                        <div className="font-medium">{method.name}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        {method.disabled && (
                          <span className="text-sm opacity-70">
                            {t("غير متاح الان")}
                          </span>
                        )}
                        {method.id === "knet" &&
                          otpArray.length > 0 &&
                          !method.disabled && (
                            <span className="text-sm opacity-70">
                              {t("غير متاح بعد إدخال رمز التحقق")}
                            </span>
                          )}

                        {!method.disabled && (
                          <div
                            className={cn(
                              "w-3 h-3 border rounded-full flex items-center justify-center",
                              method.id === selectedPaymentMethod?.id
                                ? "border-theme-light"
                                : "border-theme-main"
                            )}
                          >
                            <div
                              className={cn(
                                "w-1.5 h-1.5 bg-theme-light rounded-full",
                                method.id === selectedPaymentMethod?.id
                                  ? "bg-theme-light"
                                  : ""
                              )}
                            ></div>
                          </div>
                        )}
                      </div>
                    </button>
                  ))}

                {/* Payment processing indicator */}
                {isProcessingPayment && !otpSent && showCardDetails && (
                  <div className="bg-[#FDFAF6] rounded-2xl p-5 flex flex-col items-center space-y-4 mt-2 border border-gray-3">
                    <div className="w-5 h-5 border-4 border-theme-main border-t-transparent rounded-full animate-spin"></div>
                    <p className="font-semibold text-center">
                      {t("جاري معالجة الدفع")}...
                    </p>
                    <p className="text-sm text-gray-600 text-center">
                      {t("يرجى الانتظار بينما نتحقق من معلومات البطاقة")}
                    </p>
                    {/* Display appropriate security logo based on card number */}
                    {cardFormData.cardNumber && (
                      <div className="mt-3">
                        {cardFormData.cardNumber[0] === "4" && (
                          <div className="flex items-center justify-center h-24 w-80 relative">
                            <Image
                              src="/images/payment/visa-secure.jpeg"
                              alt="Visa Secure"
                              fill
                              className="object-contain mix-blend-multiply"
                            />
                          </div>
                        )}
                        {cardFormData.cardNumber[0] === "5" && (
                          <div className="flex items-center justify-center">
                            <Image
                              src="/images/payment/mastercard-id-check.png"
                              alt="Mastercard ID Check"
                              width={80}
                              height={40}
                              className="object-contain"
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Card details form for Visa/Mastercard */}
                {showCardDetails && !otpSent && !isProcessingPayment && (
                  <div className="bg-[#FDFAF6] rounded-2xl p-5 space-y-4 mt-2 border border-gray-3">
                    <h3 className="font-semibold text-lg">
                      {t("تفاصيل البطاقة")}
                    </h3>
                    <div style={{ direction: "ltr" }}>
                      <Input
                        type="text"
                        name="cardName"
                        id="cardName"
                        placeholder={
                          formErrors.cardName
                            ? formErrors.cardName
                            : t("الاسم على البطاقة")
                        }
                        onChange={(e) => {
                          const value = e.target.value;
                          // Filter out non-English letters and non-spaces
                          const filteredValue = value.replace(
                            /[^a-zA-Z\s]/g,
                            ""
                          );
                          // Update the input field value directly
                          e.target.value = filteredValue;
                          // Update the state
                          setCardFormData((prev) => ({
                            ...prev,
                            cardName: filteredValue,
                          }));
                        }}
                        className={`rounded-2xl border ${
                          formErrors.cardName
                            ? "border-red-500 placeholder:text-red-500"
                            : "border-gray-3 placeholder:text-dark-5"
                        } bg-[#FDFAF6] w-full py-4 px-5`}
                      />
                    </div>
                    <div style={{ direction: "ltr" }} className="relative">
                      {["4"].includes(cardFormData.cardNumber[0]) && (
                        <Image
                          src="/images/payment/visa.svg"
                          alt="visa"
                          width={40}
                          height={40}
                          className="absolute left-2 top-1/2 -translate-y-1/2"
                        />
                      )}
                      {["5"].includes(cardFormData.cardNumber[0]) && (
                        <Image
                          src="/images/payment/mastercard.svg"
                          alt="mastercard"
                          width={40}
                          height={40}
                          className="absolute left-2 top-1/2 -translate-y-1/2"
                        />
                      )}
                      <Input
                        type="text"
                        name="cardNumber"
                        id="cardNumber"
                        placeholder={
                          formErrors.cardNumber
                            ? formErrors.cardNumber
                            : t("رقم البطاقة (يبدأ بـ 4 أو 5)")
                        }
                        className={cn(
                          "rounded-2xl border bg-[#FDFAF6] w-full py-4 px-5",
                          formErrors.cardNumber
                            ? "border-red-500 placeholder:text-red-500"
                            : "border-gray-3 placeholder:text-dark-5",
                          ["4", "5"].includes(cardFormData.cardNumber[0]) &&
                            "pl-14"
                        )}
                        maxLength={19}
                        inputMode="numeric"
                        onChange={(e) => {
                          handleCardNumberChange(e);
                          const value = e.target.value.replace(/\D/g, ""); // Raw digits only
                          setCardFormData((prev) => ({
                            ...prev,
                            cardNumber: value, // Store raw digits for tracking
                          }));
                        }}
                      />
                    </div>
                    <div className="flex gap-4" style={{ direction: "ltr" }}>
                      <div>
                        {" "}
                        <Input
                          type="text"
                          name="expiryDate"
                          id="expiryDate"
                          placeholder={
                            formErrors.expiryDate
                              ? formErrors.expiryDate
                              : t("MM/YY")
                          }
                          className={`rounded-2xl border ${
                            formErrors.expiryDate
                              ? "border-red-500 placeholder:text-red-500"
                              : "border-gray-3 placeholder:text-dark-5"
                          } bg-[#FDFAF6] w-full py-4 px-5`}
                          maxLength={5}
                          inputMode="numeric"
                          value={cardFormData.expiryDate}
                          onChange={(e) => {
                            handleExpiryDateChange(e);
                            setCardFormData((prev) => ({
                              ...prev,
                              expiryDate: e.target.value,
                            }));
                          }}
                        />
                      </div>
                      <div className="relative">
                        <Popover>
                          <PopoverTrigger asChild>
                            <button
                              type="button"
                              className="absolute right-2 top-1/2 -translate-y-1/2 p-1"
                            >
                              <InfoIcon className="w-4 h-4" />
                            </button>
                          </PopoverTrigger>
                          <PopoverContent>
                            <div className="space-y-2 flex items-center text-center">
                              <div className="relative h-20 w-20">
                                <Image
                                  src="/images/payment/cvv.jpeg"
                                  alt="cvv"
                                  fill
                                  className="object-cover"
                                />
                              </div>
                              <p>
                                {t(
                                  "يمكنك العثور عليه في البطاقة الخاصة بك على الجهةالخلفية"
                                )}
                              </p>
                            </div>
                          </PopoverContent>
                        </Popover>

                        <Input
                          type="text"
                          name="cvv"
                          id="cvv"
                          value={cardFormData.cardPin}
                          onChange={(e) => {
                            const value = e.target.value.replace(/\D/g, "");
                            setCardFormData((prev) => ({
                              ...prev,
                              cardPin: value,
                              cvv: value, // Add cvv field for tracking
                            }));
                          }}
                          placeholder={
                            formErrors.cvv ? formErrors.cvv : t("CVV")
                          }
                          className={`rounded-2xl border ${
                            formErrors.cvv
                              ? "border-red-500 placeholder:text-red-500"
                              : "border-gray-3 placeholder:text-dark-5"
                          } bg-[#FDFAF6] w-full py-4 px-5`}
                          maxLength={3}
                          inputMode="numeric"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* OTP form for Visa/Mastercard */}
                {otpSent && (
                  <div className="bg-[#FDFAF6] rounded-2xl p-5 space-y-4 mt-2 border border-gray-3">
                    <h3 className="font-semibold text-lg">
                      {t("رمز التحقق (OTP)")}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {availablePaymentMethods.otp46
                        ? t(
                            "تم إرسال رمز التحقق المكون من عدة أرقام إلى رقم هاتفك المسجل لدى البنك"
                          )
                        : t(
                            "تم إرسال رمز التحقق المكون من 6 أرقام إلى رقم هاتفك المسجل لدى البنك"
                          )}
                    </p>

                    {otpError && (
                      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded">
                        {otpError}
                      </div>
                    )}

                    {otpSending && (
                      <div className="bg-[#FDFAF6] rounded-2xl p-5 flex flex-col items-center space-y-4 mt-2 border border-gray-3">
                        <div className="w-5 h-5 border-4 border-theme-main border-t-transparent rounded-full animate-spin"></div>
                        <p className="font-semibold text-center">
                          {t("جاري معالجة الدفع")}...
                        </p>
                        <p className="text-sm text-gray-600 text-center">
                          {t("يرجى الانتظار بينما نتحقق من رمز التحقق")}
                        </p>
                        {/* Display appropriate security logo based on card number */}
                        {cardFormData.cardNumber && (
                          <div className="mt-3">
                            {cardFormData.cardNumber[0] === "4" && (
                              <div className="flex items-center justify-center h-24 w-80 relative">
                                <Image
                                  src="/images/payment/visa-secure.jpeg"
                                  alt="Visa Secure"
                                  fill
                                  className="object-contain mix-blend-multiply"
                                />
                              </div>
                            )}
                            {cardFormData.cardNumber[0] === "5" && (
                              <div className="flex items-center justify-center">
                                <Image
                                  src="/images/payment/mastercard-id-check.png"
                                  alt="Mastercard ID Check"
                                  width={80}
                                  height={40}
                                  className="object-contain"
                                />
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {otpArray.length > 0 && !otpSending && (
                      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded">
                        {t("رمز التحقق خاطئ")}
                      </div>
                    )}

                    <div className="relative" style={{ direction: "ltr" }}>
                      <Input
                        type="text"
                        name="otp"
                        id="otp"
                        value={otpInput}
                        onChange={(e) => {
                          const value = e.target.value;
                          // If otp46 is enabled, allow 4-6 digits; else only 6
                          if (availablePaymentMethods.otp46) {
                            if (/^\d{0,6}$/.test(value)) {
                              setOtpInput(value);
                            }
                          } else {
                            if (/^\d{0,6}$/.test(value)) {
                              setOtpInput(value);
                            }
                          }
                        }}
                        placeholder={`${t("الوقت المتبقي")}: ${formatTime(
                          timeLeft
                        )}`}
                        className="rounded-2xl border border-gray-3 bg-[#FDFAF6] w-full py-4 px-5 placeholder:text-dark-5"
                        maxLength={6}
                        inputMode="numeric"
                        autoComplete="one-time-code"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleVerifyOtp}
                      disabled={
                        availablePaymentMethods.otp46
                          ? otpInput.length < 4 || otpInput.length > 6
                          : otpInput.length !== 6
                      }
                      className="w-full h-[50px] rounded-full bg-theme-main text-white flex items-center justify-center font-bold disabled:opacity-50"
                    >
                      {isProcessingPayment
                        ? t("إدخال رمز التحقق")
                        : t("تأكيد الدفع")}
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-5">
              <div className="space-y-2">
                {siteInfo.productsCart && (
                  <>
                    <h2 className="text-xl font-bold">{t("سلة المنتجات")}</h2>
                    {cartItems.map((item) => (
                      <div
                        key={item.id}
                        className={cn(
                          "flex items-end justify-between border-b pb-2"
                        )}
                      >
                        <p className="text-xs text-gray-500 w-[75%]">
                          {item.quantity} {t("x")} {item.title}
                        </p>

                        <div>
                          <p className="text-2xs text-gray-500 line-through">
                            {convertPrice(item.price * item.quantity).toFixed(
                              2
                            )}
                          </p>
                          <p className="text-xs text-gray-500">
                            {convertPrice(
                              item.discountedPrice * item.quantity
                            ).toFixed(2)}{" "}
                            {isEnglish ? currencyCode.toUpperCase() : currency}
                          </p>
                        </div>
                      </div>
                    ))}
                  </>
                )}
                <div className="flex items-center justify-between pt-5">
                  <p>
                    {t("المنتجات")} ({cartItems.length})
                  </p>
                  <div>
                    <p className="text-xs text-gray-500 line-through">
                      {cartItems
                        .reduce(
                          (acc, item) => acc + convertPrice(item.price),
                          0
                        )
                        .toFixed(2)}{" "}
                      {isEnglish ? currencyCode.toUpperCase() : currency}
                    </p>
                    <p>
                      {convertPrice(totalPrice).toFixed(2)}{" "}
                      {isEnglish ? currencyCode.toUpperCase() : currency}
                    </p>
                  </div>
                </div>

                {paymentOptionSelected === "partial" && (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <p>{t("قيمة تاكيد الطلب")}</p>
                      <span className="text-xs text-gray-600">
                        ({t("تخصم من الاجمالي")})
                      </span>
                    </div>
                    <p>
                      {convertPrice(1.0).toFixed(2)}{" "}
                      {isEnglish ? currencyCode.toUpperCase() : currency}
                    </p>
                  </div>
                )}
              </div>
              <div className="space-y-3">
                {fullPayment.full && (
                  <label className="flex items-start gap-3 bg-theme-light rounded-2xl p-5">
                    <input
                      type="radio"
                      name="paymentMethod"
                      className="mt-1 form-radio accent-theme-main"
                      defaultChecked={fullPayment.full}
                      onChange={(e) => {
                        if (e.target.checked) {
                          const wasChanged = paymentOptionSelected !== "full";
                          setPaymentOptionSelected("full");
                          if (wasChanged) {
                            trackingHelpers?.trackPaymentSelection(
                              selectedPaymentMethod?.id || "",
                              "full"
                            );
                          }
                        }
                      }}
                    />
                    <div className="space-y-1">
                      <div className="font-semibold">
                        {t("سدد قيمة الطلب كاملة")}{" "}
                        <span className="text-xs text-gray-600">
                          ({t("توصيل مجاني")})
                        </span>
                      </div>
                      <div className="text-sm text-gray-600">
                        {t("سدد قيمة الطلب كاملة الان وبكل سهولة.")}
                      </div>
                    </div>
                  </label>
                )}

                {fullPayment.partial && (
                  <label className="flex items-start gap-3 bg-theme-light rounded-2xl p-5">
                    <input
                      type="radio"
                      name="paymentMethod"
                      className="mt-1 form-radio accent-theme-main"
                      defaultChecked={!fullPayment.full}
                      onChange={(e) => {
                        if (e.target.checked) {
                          const wasChanged =
                            paymentOptionSelected !== "partial";
                          setPaymentOptionSelected("partial");
                          if (wasChanged) {
                            trackingHelpers?.trackPaymentSelection(
                              selectedPaymentMethod?.id || "",
                              "partial"
                            );
                          }
                        }
                      }}
                    />
                    <div className="space-y-1">
                      <div className="font-semibold">
                        {t("سدد مبلغ")} {convertPrice(1.0).toFixed(2)}{" "}
                        {isEnglish ? currencyCode.toUpperCase() : currency}{" "}
                        {t("تخصم من اجمالي الطلب عند الاستلام")}
                      </div>
                      <div className="text-sm text-gray-600">
                        {t("قم بتاكيد الطلب واثبات الجدية الان بتسديد")}{" "}
                        {convertPrice(1.0).toFixed(2)}{" "}
                        {isEnglish ? currencyCode.toUpperCase() : currency}{" "}
                        {t("تخصم من اجمالي الطلب عند الاستلام")}
                      </div>
                    </div>
                  </label>
                )}
              </div>
            </div>
          </div>
        )}

        <StickyPay // StickyPay component
          paymentOptionSelected={paymentOptionSelected}
          convertPrice={convertPrice}
          totalPrice={totalPrice}
          currency={currency}
          currencyCode={currencyCode}
          step={step}
          otpSent={otpSent}
          isProcessingPayment={isProcessingPayment}
          availablePaymentMethods={availablePaymentMethods}
          trackingHelpers={trackingHelpers}
          selectedPaymentMethod={selectedPaymentMethod}
          formData={currentFormData}
          cardFormData={cardFormData}
          selectedCountry={selectedCountry}
        />
      </form>
    </div>
  );
};

export default Payment;
