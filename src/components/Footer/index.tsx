import React from "react";
import Link from "next/link";
import { useSiteInfo } from "@/hooks/useCompatibility";
import { Icons } from "../ui/icons";
import { MailIcon } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

const Footer = () => {
  const { siteInfo } = useSiteInfo();

  const year = new Date().getFullYear();

  const { t, isEnglish } = useTranslation();

  return (
    <footer className="overflow-hidden bg-[#fffefc] mt-5">
      <div className="max-w-[1170px] mx-auto px-4 sm:px-8 xl:px-0">
        {/* <!-- footer menu start --> */}
        <div className="flex flex-wrap xl:flex-nowrap gap-10 xl:gap-19 xl:justify-between pt-17.5 xl:pt-22.5 pb-10 xl:pb-15">
          <div className="max-w-[330px] w-full space-y-3">
            <h2 className="mb-7.5 text-custom-1 font-medium text-dark">
              {t("المساعدة والدعم")}
            </h2>

            <ul className="flex flex-col gap-3">
              <li className="flex items-center gap-4.5">
                <Icons.whatsapp />+{siteInfo?.contactPhone}
              </li>

              <li>
                <a
                  href={`mailto:${siteInfo?.contactEmail}`}
                  className="flex items-center gap-4.5"
                >
                  <MailIcon />
                  {siteInfo?.contactEmail}
                </a>
              </li>
            </ul>
          </div>

          <div className="w-full sm:w-auto space-y-3">
            <h2 className="mb-7.5 text-custom-1 font-medium text-dark">
              {t("الروابط السريعة")}
            </h2>

            <ul className="flex flex-col gap-3">
              <li>
                <Link
                  href="/privacy"
                  className="ease-out duration-200 hover:text-blue"
                >
                  {t("سياسة الخصوصية")}
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="ease-out duration-200 hover:text-blue"
                >
                  {t("الشروط والاحكام")}
                </Link>
              </li>
            </ul>
          </div>
        </div>
        {/* <!-- footer menu end --> */}
      </div>

      {/* <!-- footer bottom start --> */}
      <div className="py-5 xl:py-7.5 pb-32">
        <div className="max-w-[1170px] mx-auto px-4 sm:px-8 xl:px-0">
          <div className="flex flex-col sm:flex-row gap-5 flex-wrap items-center justify-between">
            <p className="text-dark font-medium">
              {t("كل الحقوق محفوظة لمتجر")}{" "}
              {isEnglish
                ? siteInfo?.siteName ?? "بيت الكويت"
                : siteInfo?.siteNameArabic ?? "بيت الكويت"}
              &copy; {year}.
            </p>

            {/* <p className="text-dark font-medium text-sm">
              Powered by{" "}
              <Link href="https://karinity.com" className="text-blue">
                Karinity
              </Link>
            </p> */}
          </div>
        </div>
      </div>
      {/* <!-- footer bottom end --> */}
    </footer>
  );
};

export default Footer;
