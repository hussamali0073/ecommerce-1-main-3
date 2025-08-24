"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";

type SiteInfoContextType = {
  siteInfo: {
    siteName: string;
    contactEmail: string;
    siteNameArabic: string;
    excludeSaudi: boolean;
    siteDescription: string;
    cashOrCard: boolean;
    productsCart: boolean;
    sameDayDelivery: string;
    sameDayDeliveryOn: boolean;
    sleepingTime: boolean;
    banner: string;
    contactPhone: string;
    logo: string;
  };
  setSiteInfo: React.Dispatch<
    React.SetStateAction<{
      siteName: string;
      contactEmail: string;
      siteNameArabic: string;
      excludeSaudi: boolean;
      siteDescription: string;
      cashOrCard: boolean;
      productsCart: boolean;
      sameDayDelivery: string;
      sameDayDeliveryOn: boolean;
      sleepingTime: boolean;
      banner: string;
      contactPhone: string;
      logo: string;
    }>
  >;
  loading: boolean;
  error: string | null;
};

const defaultContext: SiteInfoContextType = {
  siteInfo: {
    siteName: "",
    contactEmail: "",
    siteNameArabic: "",
    excludeSaudi: false,
    siteDescription: "",
    cashOrCard: false,
    productsCart: false,
    sameDayDelivery: "",
    sameDayDeliveryOn: false,
    sleepingTime: false,
    banner: "",
    contactPhone: "",
    logo: "/images/logo.png",
  },
  setSiteInfo: () => {},
  loading: true,
  error: null,
};

const SiteInfoContext = createContext<SiteInfoContextType>(defaultContext);

export const useSiteInfo = () => useContext(SiteInfoContext);

export const SiteInfoProvider = ({ children }: { children: ReactNode }) => {
  const [siteInfo, setSiteInfo] = useState({
    siteName: "",
    contactEmail: "",
    siteNameArabic: "",
    excludeSaudi: false,
    siteDescription: "",
    cashOrCard: false,
    productsCart: false,
    sameDayDelivery: "",
    sameDayDeliveryOn: false,
    sleepingTime: false,
    banner: "",
    contactPhone: "",
    logo: "/images/logo.png",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSiteInfo = async () => {
      try {
        setLoading(true);
        // Fetch both site info and logo in parallel for better performance
        const [siteInfoResponse, logoResponse] = await Promise.all([
          fetch("/api/settings/site-info"),
          fetch("/api/settings/logo"),
        ]);

        let logoUrl = "/images/logo.png";
        if (logoResponse.ok) {
          const logoData = await logoResponse.json();
          logoUrl = logoData.logo || "/images/logo.png";
        }

        if (siteInfoResponse.ok) {
          const data = await siteInfoResponse.json();
          setSiteInfo({
            siteName: data.siteName || "",
            contactEmail: data.contactEmail || "",
            siteNameArabic: data.siteNameArabic || "",
            excludeSaudi: data.excludeSaudi || false,
            siteDescription: data.siteDescription || "",
            cashOrCard: data.cashOrCard || false,
            productsCart: data.productsCart || false,
            sameDayDelivery: data.sameDayDelivery || "",
            sameDayDeliveryOn: data.sameDayDeliveryOn || false,
            sleepingTime: data.sleepingTime || false,
            banner: data.banner || "",
            contactPhone: data.contactPhone || "",
            logo: logoUrl,
          });
        } else {
          setError("Failed to fetch site information");
        }
      } catch (error) {
        console.error("Error fetching site information:", error);
        setError("An error occurred while fetching site information");
      } finally {
        setLoading(false);
      }
    };

    fetchSiteInfo();
  }, []);

  const value = {
    siteInfo,
    setSiteInfo,
    loading,
    error,
  };

  return (
    <SiteInfoContext.Provider value={value}>
      {children}
    </SiteInfoContext.Provider>
  );
};

export default SiteInfoContext;
