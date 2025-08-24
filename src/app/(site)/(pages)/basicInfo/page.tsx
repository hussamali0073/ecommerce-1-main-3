import PaymentWithTracking from "@/components/PaymentWithTracking";
import React from "react";
import { Metadata } from "next";

type Props = {};

export const metadata: Metadata = {
  title: "المعلومات الاساسية",
};

const BasicInfoPage = (props: Props) => {
  return <PaymentWithTracking />;
};

export default BasicInfoPage;
