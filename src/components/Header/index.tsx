"use client";
import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMenus } from "@/hooks/useMenus";
import CurrencySelector from "../Common/CurrencySelector";
import LanguageSelector from "../Common/LanguageSelector";
import { useCurrency, useSiteInfo } from "@/hooks/useCompatibility";
import { useTranslation } from "@/hooks/useTranslation";
import { Button } from "../ui/button";
import { useOnClickOutside } from "usehooks-ts";

const Header = () => {
  const { availableCurrencies } = useCurrency();
  const { t } = useTranslation();
  const { siteInfo } = useSiteInfo();

  const [navigationOpen, setNavigationOpen] = useState(false);
  const [stickyMenu, setStickyMenu] = useState(false);
  const { data: menuData, isLoading, isError } = useMenus();

  const ref = useRef(null);

  useOnClickOutside(ref, () => setNavigationOpen(false));

  const router = useRouter();

  // Get logo from siteInfo context instead of making API call
  const logo = siteInfo?.logo || "/images/logo.png";

  // Sticky menu
  const handleStickyMenu = () => {
    if (window.scrollY >= 80) {
      setStickyMenu(true);
    } else {
      setStickyMenu(false);
    }
  };

  useEffect(() => {
    window.addEventListener("scroll", handleStickyMenu);
    return () => window.removeEventListener("scroll", handleStickyMenu);
  }, []);

  return (
    <header
      className={`fixed left-0 top-0 w-full z-40 bg-[#fffefc] transition-all ease-in-out duration-300 ${
        stickyMenu && "shadow"
      }`}
      ref={ref}
    >
      <div className="max-w-[1170px] mx-auto px-4 sm:px-7.5 xl:px-0 py-0">
        <div className="grid grid-cols-3 items-center">
          <div className="flex flex-col items-center gap-1 justify-self-start">
            {availableCurrencies.length > 1 && (
              <p className="text-xs text-gray-500">{t("اختر العملة")}</p>
            )}
            <div className="flex items-center gap-2">
              <CurrencySelector />
            </div>
          </div>

          <div className="flex flex-col items-center">
            <Link href="/">
              <div className="space-y-1 flex flex-col items-center text-center gap-2">
                <div className="relative w-36 h-20 mx-auto">
                  <Image
                    src={logo}
                    alt="Site Logo"
                    fill
                    priority
                    sizes="(max-width: 768px) 144px, 144px"
                    className="w-auto h-auto object-contain"
                    quality={90}
                    placeholder="blur"
                    blurDataURL="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTQ0IiBoZWlnaHQ9IjgwIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiBmaWxsPSIjZjNmNGY2Ii8+PC9zdmc+"
                  />
                </div>
              </div>
            </Link>
            <Link
              href="/"
              className="text-sm text-gray-500 pb-1 underline underline-offset-4"
            >
              {t("الصفحة الرئيسية")}
            </Link>
          </div>

          <div className="flex flex-col space-y-2 items-center justify-center justify-self-end">
            <LanguageSelector />
            <button
              id="Toggle"
              aria-label="Toggle Menu"
              className="block xl:hidden"
              onClick={() => setNavigationOpen(!navigationOpen)}
            >
              <span className="block relative cursor-pointer w-5.5 h-5.5">
                <span className="du-block absolute right-0 w-full h-full">
                  <span
                    className={`block relative top-0 left-0 bg-dark rounded-sm w-0 h-0.5 my-1 ease-in-out duration-200 delay-[0] ${
                      !navigationOpen && "!w-full delay-300"
                    }`}
                  ></span>
                  <span
                    className={`block relative top-0 left-0 bg-dark rounded-sm w-0 h-0.5 my-1 ease-in-out duration-200 delay-150 ${
                      !navigationOpen && "!w-full delay-400"
                    }`}
                  ></span>
                  <span
                    className={`block relative top-0 left-0 bg-dark rounded-sm w-0 h-0.5 my-1 ease-in-out duration-200 delay-200 ${
                      !navigationOpen && "!w-full delay-500"
                    }`}
                  ></span>
                </span>
                <span className="block absolute right-0 w-full h-full rotate-45">
                  <span
                    className={`block bg-dark rounded-sm ease-in-out duration-200 delay-300 absolute left-2.5 top-0 w-0.5 h-full ${
                      !navigationOpen && "!h-0 delay-[0]"
                    }`}
                  ></span>
                  <span
                    className={`block bg-dark rounded-sm ease-in-out duration-200 delay-400 absolute left-0 top-2.5 w-full h-0.5 ${
                      !navigationOpen && "!h-0 delay-200"
                    }`}
                  ></span>
                </span>
              </span>
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-3">
        <div className="max-w-[1170px] mx-auto px-4 sm:px-7.5 xl:px-0">
          <div className="flex items-center justify-between">
            {/* <!--=== Main Nav Start ===--> */}
            <div
              className={`w-full xl:w-auto absolute right-0 top-full xl:static bg-theme-light xl:bg-transparent z-50 transition-all duration-300 ease-in-out ${
                navigationOpen
                  ? "visible opacity-100 h-auto max-h-[400px] overflow-y-auto border-t border-gray-3 xl:border-0"
                  : "invisible xl:visible opacity-0 xl:opacity-100 h-0 xl:h-auto overflow-hidden"
              }`}
            >
              {/* <!-- Main Nav Start --> */}
              <nav className="px-4 xl:px-0 py-4 xl:py-0">
                <ul className="flex xl:items-center flex-col xl:flex-row gap-5 xl:gap-6">
                  {isLoading ? (
                    // Loading skeleton
                    <>
                      {[1, 2].map((i) => (
                        <li
                          key={i}
                          className="h-6 bg-white rounded animate-pulse w-24"
                        ></li>
                      ))}
                    </>
                  ) : isError ? (
                    <li className="text-red-500">Failed to load menu</li>
                  ) : (
                    menuData?.menus?.map((menuItem) => (
                      <li
                        key={menuItem.id}
                        className="group relative before:w-0 before:h-[3px] before:bg-theme-main before:absolute before:left-0 before:top-0 before:rounded-b-[3px] before:ease-out before:duration-200 hover:before:w-full"
                        onClick={() => setNavigationOpen(false)}
                      >
                        <Link
                          href={`${menuItem.path}${`?menu=${menuItem.id}`}`}
                          prefetch={true}
                          target={menuItem.newTab ? "_blank" : undefined}
                          className={`hover:text-blue text-custom-sm font-medium text-dark flex ${
                            stickyMenu ? "xl:py-4" : "xl:py-6"
                          }`}
                        >
                          {menuItem.title}
                        </Link>
                      </li>
                    ))
                  )}
                </ul>
              </nav>
              {/* //   <!-- Main Nav End --> */}
            </div>
            {/* // <!--=== Main Nav End ===--> */}

            {/* // <!--=== Nav Right Start ===--> */}
            <div className="hidden xl:block"></div>
            {/* <!--=== Nav Right End ===--> */}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
