"use client";
import React from "react";
import ProductForm from "@/components/Dashboard/ProductForm";

const NewProductPage = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">
          Add New Product
        </h1>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <ProductForm mode="add" />
      </div>
    </div>
  );
};

export default NewProductPage;
