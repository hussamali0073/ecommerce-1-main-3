"use client";

import React, { useEffect } from "react";

export default function BasicDebugPage() {
  useEffect(() => {
    console.log("Basic debug page mounted");
  }, []);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Basic Debug Page</h1>
      <p>
        This page doesn&apos;t use any contexts. If you can see this, the basic
        page routing is working.
      </p>
    </div>
  );
}
