"use client";
import React from "react";
import Image from "next/image";
import { Rocket, CreditCard, Clock, Banknote } from "lucide-react";
import { useSiteInfo } from "@/hooks/useCompatibility";
import { useTranslation } from "@/hooks/useTranslation";

const Features = () => {
  const { siteInfo } = useSiteInfo();
  const { t } = useTranslation();
  const featureData = [
    {
      icon: <Rocket className="w-6 h-6 text-white" />,
      title: t("التوصيل السريع مجاناً"),
      description: t("طرق توصيل متعددة (مجاناً)"),
      bgColor: "bg-green-500",
    },
    {
      icon: <Banknote className="w-6 h-6 text-white" />,
      title: t("الضمان الذهبي"),
      description: t("بامكانك ارجاع المنتج بشكل مجاني ان لم تعجبك الجودة"),
      bgColor: "bg-purple-600",
    },

    {
      icon: <CreditCard className="w-6 h-6 text-white" />,
      title: t("دفع آمن ومتعدد"),
      description: `${t("طرق الدفع الموجودة آمنة 100٪")} ${
        siteInfo.cashOrCard ? `(${t("كاش او بطاقة")})` : ""
      }`,
      bgColor: "bg-theme-main",
    },
    {
      icon: <Clock className="w-6 h-6 text-white" />,
      title: t("مساعدة 24/7"),
      description: t("دعم 24 ساعة في اليوم"),
      bgColor: "bg-yellow-500",
    },
  ];
  return (
    <div className="w-full py-10 bg-theme-light">
      <div className="grid grid-cols-2 gap-1 w-fit lg:max-w-5xl lg:w-full lg:gap-5 mx-auto">
        {featureData.map((feature, index) => (
          <div
            key={index}
            className="flex items-center gap-x-2 lg:gap-x-5 p-4 lg:p-6 bg-[#FDFAF6] rounded-lg w-52 lg:w-full"
          >
            <div className={`p-3 rounded-full ${feature.bgColor} mb-0`}>
              {feature.icon}
            </div>
            <div>
              <h3 className="text-sm lg:text-lg font-bold mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600 text-2xs lg:text-sm">
                {feature.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Features;
