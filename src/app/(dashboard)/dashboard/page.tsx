"use client";
import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import CurrencyConverter from "@/components/Dashboard/CurrencyConverter";
import { Product } from "@/types/product";
import Image from "next/image";

const DashboardPage = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [stats, setStats] = useState({
    activeProducts: 0,
  });

  const displayStats = [
    {
      title: "Active Products",
      value: stats.activeProducts.toString(),
      change: stats.activeProducts,
      changeType: "increase",
    },
  ];

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);

      // Fetch products
      const productsResponse = await fetch("/api/products");
      const productsData = await productsResponse.json();

      if (!productsResponse.ok) {
        throw new Error("Failed to fetch products");
      }

      setProducts(productsData.products || []);

      setStats({
        activeProducts: productsData.products.length,
      });

      setError("");
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-blue"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500 mb-4">{error}</p>
        <button
          onClick={fetchDashboardData}
          className="text-blue hover:text-blue-dark"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">
          Dashboard Overview
        </h1>
        {/* <button className="px-4 py-2 text-sm font-medium text-white bg-theme-main rounded-md hover:bg-theme-main">
          Generate Report
        </button> */}
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-2">
        {/* Recent Products */}
        <div className="bg-white rounded-lg shadow-sm w-full col-span-2">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-lg font-medium text-gray-900">
              Recent Products
            </h2>
            <Link
              href="/dashboard/products"
              className="text-sm font-medium text-blue hover:text-blue-dark"
            >
              View all products →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-6">
            {products.slice(0, 4).map((product) => (
              <Link
                href={`/dashboard/products/${product.id}`}
                key={product.id}
                className="group"
              >
                <div className="aspect-w-1 aspect-h-1 w-full overflow-hidden rounded-lg bg-gray-200 group-hover:opacity-75">
                  {product.imgs?.previews &&
                  product.imgs.previews.length > 0 ? (
                    <Image
                      src={product.imgs.previews[0]}
                      alt={product.title}
                      className="h-full w-full object-cover object-center"
                      width={200}
                      height={200}
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full bg-gray-100">
                      <span className="text-gray-400">No image</span>
                    </div>
                  )}
                </div>
                <h3 className="mt-2 text-sm font-medium text-gray-900">
                  {product.title}
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  {product.discountedPrice ? (
                    <>
                      <span className="text-red-600">
                        KWD {product.discountedPrice.toFixed(2)}
                      </span>{" "}
                      <span className="line-through">
                        KWD {product.price.toFixed(2)}
                      </span>
                    </>
                  ) : (
                    <span>KWD {product.price.toFixed(2)}</span>
                  )}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
