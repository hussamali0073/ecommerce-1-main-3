"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import Products from "./Products";
import { Product } from "@/types/product";

const MenuSkeleton = () => {
  return (
    <section className="overflow-hidden mt-20">
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        {/* Title skeleton */}
        <div className="flex items-center justify-between">
          <div>
            <span className="flex items-center gap-2.5 font-medium mb-1.5">
              <div className="w-5 h-5 bg-gray-200 rounded-full animate-pulse" />
              <div className="w-32 h-6 bg-gray-200 rounded animate-pulse" />
            </span>
          </div>
        </div>

        {/* Products grid skeleton */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 sm:gap-x-7.5 gap-y-9">
          {[...Array(8)].map((_, index) => (
            <div key={index} className="bg-white p-4 rounded-lg">
              <div className="w-full h-48 bg-gray-200 rounded-lg mb-4 animate-pulse" />
              <div className="w-3/4 h-5 bg-gray-200 rounded mb-2 animate-pulse" />
              <div className="w-1/2 h-4 bg-gray-200 rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default function MenuProducts() {
  const [menus, setMenus] = useState<
    Array<{ menuId: string; menuName: string; products: Product[] }>
  >([]);
  const [loading, setLoading] = useState(false);
  const [hasFetched, setHasFetched] = useState(false);
  const observerRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout>(null);

  const fetchMenus = useCallback(async (): Promise<void> => {
    try {
      setLoading(true);
      const response = await fetch("/api/menus");
      const data = await response.json();
      setMenus(data.menus);
      setHasFetched(true);
    } catch (error) {
      console.error("Error loading menus:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Set a timeout to fetch data after 2 seconds if no scroll intersection
    timeoutRef.current = setTimeout(() => {
      if (!hasFetched && !loading) {
        fetchMenus();
      }
    }, 1000);

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loading && !hasFetched) {
          // Clear the timeout if user scrolls before it triggers
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
          }
          fetchMenus();
        }
      },
      { threshold: 0.1 }
    );

    if (observerRef.current && !hasFetched) {
      observer.observe(observerRef.current);
    }

    return () => {
      if (observerRef.current) {
        observer.unobserve(observerRef.current);
      }
      // Clear timeout on cleanup
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [loading, hasFetched, fetchMenus]);

  return (
    <>
      {menus.map((menuProduct) => (
        <Products
          key={menuProduct?.menuId}
          products={menuProduct?.products}
          title={menuProduct?.menuName}
        />
      ))}
      {!hasFetched && (
        <div ref={observerRef} className="h-10" aria-hidden="true" />
      )}
      {loading && <MenuSkeleton />}
    </>
  );
}
