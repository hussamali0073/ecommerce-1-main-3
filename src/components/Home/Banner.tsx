"use client";
import React from "react";
import { useSiteInfo } from "@/hooks/useCompatibility";

type Props = {};

const Banner = (props: Props) => {
  const { siteInfo } = useSiteInfo();
  return (
    <div className="w-full h-14 bg-red-500 text-white mx-auto flex justify-center items-center text-center px-5">
      <p className="text-xl">{siteInfo.banner}</p>
    </div>
  );
};

export default Banner;
