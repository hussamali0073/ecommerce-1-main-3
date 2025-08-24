"use client";
import MobilePaymentForm from "@/components/Payment/MobilePaymentForm";
import "@/app/css/payment-responsive.css";
import "@/app/css/payment-stylesheet.css";
import { useEffect, useState } from "react";
import MessageManager from "@/components/MessageManager";
import { useTracking } from "@/hooks/useTracking";
import { useAppSelector } from "@/redux/store";
import { selectConversion } from "@/redux/features/tracking-slice";

export default function PaymentPage() {
  const [loading, setLoading] = useState<boolean>(true);
  const { updateStep } = useTracking();

  const conversion = useAppSelector(selectConversion);

  useEffect(() => {
    // Update tracking step for payment page
    updateStep("payment-details");

    setTimeout(() => setLoading(false), 100);
  }, [updateStep]);

  return (
    <>
      {/* Message popup for user */}
      <MessageManager userId={conversion?.userId || undefined} />

      <MobilePaymentForm />
    </>
  );
}
