"use client";

import { useSiteInfo } from "@/hooks/useCompatibility";

type Props = {};

const SiteDescription = (props: Props) => {
  const { siteInfo } = useSiteInfo();
  return (
    <div className="text-sm text-center bg-gradient-to-r from-theme-main to-theme-primary rounded-2xl p-4 mx-2">
      <p className="text-white">{siteInfo?.siteDescription}</p>
    </div>
  );
};

export default SiteDescription;
