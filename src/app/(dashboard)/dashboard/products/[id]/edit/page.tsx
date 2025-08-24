"use client";
import React, { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import ProductForm from "@/components/Dashboard/ProductForm";
import { Product } from "@/types/product";

const EditProductPage = () => {
  const params = useParams();
  const router = useRouter();
  const productId = params.id as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProduct = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/products/${productId}`);
      const data = await response.json();

      if (response.ok) {
        setProduct(data.product);
        setError("");
      } else {
        setError(data.error || "Failed to fetch product");
      }
    } catch (error) {
      setError("An error occurred while fetching the product");
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    if (!productId) return;

    fetchProduct();
  }, [fetchProduct, productId]);

  const handleBackClick = () => {
    router.back();
  };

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
          onClick={handleBackClick}
          className="px-4 py-2 text-sm font-medium text-white bg-theme-main rounded-md hover:bg-theme-main"
        >
          Go Back
        </button>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 mb-4">Product not found</p>
        <button
          onClick={handleBackClick}
          className="px-4 py-2 text-sm font-medium text-white bg-theme-main rounded-md hover:bg-theme-main"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Edit Product</h1>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <ProductForm mode="edit" product={product} />
      </div>
    </div>
  );
};

export default EditProductPage;
