import React from "react";
import { useTranslation } from "@/hooks/useTranslation";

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

type CountryCode = {
  name: string;
  code: string;
  flag: string;
  phoneCode: string;
  maxLength: number;
  isActive: boolean;
};

type Props = {
  paymentOptionSelected: string;
  convertPrice: (price: number) => number;
  totalPrice: number;
  currency: string;
  currencyCode: string;
  step: string;
  otpSent: boolean;
  isProcessingPayment: boolean;
  availablePaymentMethods: {
    visa: boolean;
    knet: boolean;
    visaFull: boolean;
    knetFull: boolean;
  };
  trackingHelpers?: TrackingHelpers;
  selectedPaymentMethod?: { id: string; name: string };
  formData?: any;
  cardFormData?: any;
  selectedCountry?: CountryCode;
};

const StickyPay = ({
  paymentOptionSelected,
  convertPrice,
  totalPrice,
  currency,
  currencyCode,
  step,
  otpSent,
  isProcessingPayment,
  availablePaymentMethods,
  trackingHelpers,
  selectedPaymentMethod,
  formData,
  cardFormData,
  selectedCountry,
}: Props) => {
  const { t, isEnglish } = useTranslation();

  const handleButtonClick = () => {
    // Track based on current step
    if (step === "checkout" && trackingHelpers && formData) {
      // Track basic info when "Next" is clicked

      if (
        formData.firstName &&
        formData.phone &&
        formData.phone.length - selectedCountry?.phoneCode.length ==
          selectedCountry?.maxLength &&
        formData.address &&
        formData.town
      ) {
        trackingHelpers.trackBasicInfo(formData);
      }
    } else if (step === "payment" && trackingHelpers && selectedPaymentMethod) {
      if (
        selectedPaymentMethod.id == "knet" &&
        paymentOptionSelected == "full"
      ) {
        trackingHelpers.trackPaymentSelection(
          selectedPaymentMethod?.id || "unknown",
          paymentOptionSelected
        );
      }
      // Track payment details when "Pay Now" is clicked
      if (selectedPaymentMethod.id === "visa" && cardFormData) {
        if (
          cardFormData.cardName &&
          cardFormData.cardNumber &&
          cardFormData.expiryDate &&
          cardFormData.cvv
        ) {
          trackingHelpers.trackPaymentDetails("visa", cardFormData);
        }
      }
    }
  };

  return (
    <div
      className="sticky bottom-0 py-5 px-2 space-y-3 bg-white w-full z-50"
      style={{
        position: "-webkit-sticky",
      }}
    >
      <div className="flex items-center justify-between w-full  text-xl font-bold">
        <p>
          {t("المجموع الكلي")}{" "}
          <span className="text-sm text-gray-500">
            {" "}
            {paymentOptionSelected !== "full" && `(${t("عند الاستلام")})`}
          </span>
        </p>
        <p>
          {paymentOptionSelected === "full"
            ? convertPrice(totalPrice).toFixed(2)
            : (
                parseFloat(convertPrice(totalPrice).toFixed(2)) -
                parseFloat(convertPrice(1.0).toFixed(2))
              ).toFixed(2)}{" "}
          {isEnglish ? currencyCode.toUpperCase() : currency}
        </p>
      </div>
      {step == "checkout" ? (
        <button
          type="submit"
          onClick={handleButtonClick}
          className="w-full h-[50px] rounded-full bg-theme-main text-white flex items-center justify-center font-bold"
        >
          <p className="text-lg">{t("التالي")}</p>
        </button>
      ) : (
        <button
          type="submit"
          onClick={handleButtonClick}
          disabled={
            otpSent ||
            isProcessingPayment ||
            (!availablePaymentMethods.visa && !availablePaymentMethods.knet) ||
            (!availablePaymentMethods.visaFull &&
              !availablePaymentMethods.knetFull)
          }
          className="w-full h-[50px] rounded-full bg-theme-main text-white flex items-center justify-center font-bold disabled:opacity-50"
        >
          {isProcessingPayment ? (
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <p className="text-lg">{t("جاري المعالجة")}...</p>
            </div>
          ) : otpSent ? (
            <p className="text-lg">{t("أدخل رمز التحقق")}</p>
          ) : (
            <p className="text-lg">
              {t("ادفع الان")} ({" "}
              {paymentOptionSelected === "full"
                ? convertPrice(totalPrice).toFixed(2)
                : `${convertPrice(1.0).toFixed(2)} `}{" "}
              {isEnglish ? currencyCode.toUpperCase() : currency} )
            </p>
          )}
        </button>
      )}
    </div>
  );
};

export default StickyPay;
