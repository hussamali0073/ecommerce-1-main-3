import React from "react";
import { headers } from "next/headers";

import { Product } from "@/types/product";
import NewArrivalClient from "./NewArrivalClient";

async function getProducts({
  limit,
  isLimited,
  bestSeller,
}: {
  limit: number;
  isLimited: boolean;
  bestSeller: boolean;
}) {
  try {
    // Get the base URL from request headers (works in server components)
    const headersList = await headers();
    const host = headersList.get("host") || "localhost:3000";
    const protocol = headersList.get("x-forwarded-proto") || "http";
    const baseUrl = `${protocol}://${host}`;

    console.log(baseUrl);

    const res = await fetch(
      `${baseUrl}/api/products?limit=${
        isLimited ? limit : 100
      }&bestSeller=${bestSeller}`,
      {
        next: { revalidate: 300 }, // Cache for 5 minutes
      }
    );

    if (!res.ok) {
      throw new Error("Failed to fetch products");
    }

    const data = await res.json();
    return data.products;
  } catch (error) {
    console.error("Error loading products:", error);
    return [];
  }
}

const NewArrival = async ({
  isLimited = false,
  limit = 4,
  bestSeller = false,
}: {
  isLimited?: boolean;
  limit?: number;
  bestSeller?: boolean;
}) => {
  const products: Product[] = await getProducts({
    limit,
    isLimited,
    bestSeller,
  });

  return <NewArrivalClient products={products} isLimited={isLimited} />;
};

export default NewArrival;
