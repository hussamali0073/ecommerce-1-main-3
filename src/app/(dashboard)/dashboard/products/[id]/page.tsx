"use client";
import React, { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Product } from "@/types/product";
import Image from "next/image";
import { useCurrency } from "@/hooks/useCompatibility";
const ProductDetailPage = () => {
  const params = useParams();
  const router = useRouter();
  const productId = params.id as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { currency } = useCurrency();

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
  }, [productId, fetchProduct]);

  const handleDeleteProduct = async () => {
    if (!confirm("Are you sure you want to delete this product?")) return;

    try {
      const response = await fetch(`/api/products/${productId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        router.push("/dashboard/products");
      } else {
        const data = await response.json();
        throw new Error(data.error || "Failed to delete product");
      }
    } catch (error: any) {
      alert(error.message || "Failed to delete product. Please try again.");
    }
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
          onClick={() => router.push("/dashboard/products")}
          className="px-4 py-2 text-sm font-medium text-white bg-theme-main rounded-md hover:bg-theme-main"
        >
          Go Back to Products
        </button>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 mb-4">Product not found</p>
        <button
          onClick={() => router.push("/dashboard/products")}
          className="px-4 py-2 text-sm font-medium text-white bg-theme-main rounded-md hover:bg-theme-main"
        >
          Go Back to Products
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">
          Product Details
        </h1>
        <div className="flex gap-3">
          <Link
            href={`/dashboard/products/${productId}/edit`}
            className="px-4 py-2 text-sm font-medium text-white bg-theme-main rounded-md hover:bg-theme-main"
          >
            Edit Product
          </Link>
          <button
            onClick={handleDeleteProduct}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Product Images */}
          <div className="md:col-span-1 p-6 border-b md:border-b-0 md:border-r border-gray-200">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Images</h2>
            {product.imgs &&
            product.imgs.previews &&
            product.imgs.previews.length > 0 ? (
              <div className="space-y-4">
                <div className="aspect-w-1 aspect-h-1 w-full overflow-hidden rounded-lg bg-gray-200">
                  <Image
                    src={product.imgs.previews[0]}
                    alt={product.title}
                    className="h-full w-full object-cover object-center"
                    width={500}
                    height={500}
                  />
                </div>
                {product.imgs.previews.length > 1 && (
                  <div className="grid grid-cols-4 gap-2">
                    {product.imgs.previews.slice(1).map((image, index) => (
                      <div
                        key={index}
                        className="aspect-w-1 aspect-h-1 w-full overflow-hidden rounded-lg bg-gray-200"
                      >
                        <Image
                          src={image}
                          alt={`${product.title} - ${index + 2}`}
                          className="h-full w-full object-cover object-center"
                          width={500}
                          height={500}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center h-40 bg-gray-100 rounded">
                <span className="text-gray-400">No images available</span>
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="md:col-span-2 p-6">
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-medium text-gray-900">
                  Basic Information
                </h2>
                <div className="mt-2 grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">
                      Product Title
                    </h4>
                    <p className="mt-1">{product.title}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">
                      Category
                    </h4>
                    <p className="mt-1">
                      {product.categories
                        .map((category) => category.name)
                        .join(", ") || "Not specified"}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Price</h4>
                    <p className="mt-1">
                      {currency} {product.price.toFixed(2) || "Not specified"}
                    </p>
                  </div>
                  {product.discountedPrice && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-500">
                        Discounted Price
                      </h4>
                      <p className="mt-1">
                        {currency} {product.discountedPrice.toFixed(2)}
                      </p>
                    </div>
                  )}
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Stock</h4>
                    <p className="mt-1">
                      {product.stock !== undefined
                        ? product.stock
                        : "Not specified"}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">
                      Status
                    </h4>
                    <p className="mt-1">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          product.status === "available"
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {product.status === "available"
                          ? "Available"
                          : "Out of Stock"}
                      </span>
                    </p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">
                      Best Seller
                    </h4>
                    <p className="mt-1">{product.bestSeller ? "Yes" : "No"}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">
                      Weight
                    </h4>
                    <p className="mt-1">{product.weight ?? "Not specified"}</p>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-lg font-medium text-gray-900">
                  Description
                </h2>
                <p className="mt-2 text-gray-600">
                  {product.description || "No description provided."}
                </p>
              </div>

              <div>
                <h2 className="text-lg font-medium text-gray-900">
                  Product Ratings
                </h2>
                <div className="mt-2 grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">
                      Average Rating
                    </h4>
                    <div className="flex items-center mt-1">
                      <span className="text-yellow-400 mr-1">★</span>
                      <span>
                        {product.averageRating?.toFixed(1) || "Not specified"}
                      </span>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">
                      Total Reviews
                    </h4>
                    <p className="mt-1">{product.reviews || "Not specified"}</p>
                  </div>
                </div>
              </div>

              {product.productReviews && product.productReviews.length > 0 && (
                <div>
                  <h2 className="text-lg font-medium text-gray-900">
                    Recent Reviews
                  </h2>
                  <div className="mt-2 space-y-4">
                    {product.productReviews.slice(0, 3).map((review) => (
                      <div
                        key={review.id}
                        className="border border-gray-200 rounded-lg p-4"
                      >
                        <div className="flex justify-between">
                          <span className="font-medium">{review.userName}</span>
                          <div className="flex items-center">
                            <span className="text-yellow-400 mr-1">★</span>
                            <span>{review.rating}</span>
                          </div>
                        </div>
                        <p className="mt-2 text-sm text-gray-600">
                          {review.comment}
                        </p>
                        <div className="mt-2 text-xs text-gray-400">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
