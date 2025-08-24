"use client";
import React, { useState } from "react";
import Breadcrumb from "../Common/Breadcrumb";

import SingleGridItem from "../Shop/SingleGridItem";
import SingleListItem from "../Shop/SingleListItem";

import { Product } from "@/types/product";
import CustomSelect from "./customSelect";
import { GridIcon, ListIcon } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

interface ShopWithoutSidebarProps {
  menuId?: string | null;
  initialProducts: Product[];
}

const ShopWithoutSidebar: React.FC<ShopWithoutSidebarProps> = ({
  menuId,
  initialProducts,
}) => {
  const { t } = useTranslation();
  const [productStyle, setProductStyle] = useState("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState("0"); // default to "Latest Products"
  const itemsPerPage = 8;

  const options = [
    { label: "آخر المنتجات", value: "0" },
    { label: "الأكثر مراجعة", value: "1" },
    { label: "الأقدم", value: "2" },
  ];

  // Sort and filter products
  const getSortedProducts = () => {
    let sortedProducts = [...initialProducts];

    // Apply sorting
    switch (sortBy) {
      case "0": // Latest Products
        sortedProducts.sort((a, b) => parseInt(b.id) - parseInt(a.id));
        break;
      case "1": // Most Reviewed
        sortedProducts.sort((a, b) => b.reviews - a.reviews);
        break;
      case "2": // Old Products
        sortedProducts.sort((a, b) => parseInt(a.id) - parseInt(b.id));
        break;
      default:
        break;
    }

    return sortedProducts;
  };

  // Calculate pagination values
  const sortedProducts = getSortedProducts();
  const totalItems = sortedProducts.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = sortedProducts.slice(startIndex, endIndex);

  // Handle sort change
  const handleSortChange = (value: string) => {
    setSortBy(value);
    setCurrentPage(1); // Reset to first page when sorting changes
  };

  // Generate page numbers array with ellipsis
  const getPageNumbers = () => {
    const pageNumbers = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pageNumbers.push(i);
        }
        pageNumbers.push("...");
        pageNumbers.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pageNumbers.push(1);
        pageNumbers.push("...");
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pageNumbers.push(i);
        }
      } else {
        pageNumbers.push(1);
        pageNumbers.push("...");
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pageNumbers.push(i);
        }
        pageNumbers.push("...");
        pageNumbers.push(totalPages);
      }
    }
    return pageNumbers;
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <>
      {/* <Breadcrumb title={"المنتجات الكلية"} pages={["shop"]} /> */}
      <section className="overflow-hidden relative pb-20 bg-[#f3f4f6]">
        <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
          <div className="flex gap-7.5">
            <div className="w-full">
              <div className="rounded-lg bg-white shadow-1 pl-3 pr-2.5 py-2.5 mb-6">
                <div className="flex items-center justify-between">
                  <div className="flex flex-wrap items-center gap-4">
                    {/* <CustomSelect
                      options={options}
                      value={sortBy}
                      onChange={handleSortChange}
                    /> */}

                    <p>
                      {t("إظهار")}{" "}
                      <span className="text-dark">
                        {startIndex + 1}-{Math.min(endIndex, totalItems)}
                      </span>{" "}
                      {t("من")} <span className="text-dark">{totalItems}</span>{" "}
                      {t("المنتجات")}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => setProductStyle("grid")}
                      aria-label="button for product grid tab"
                      className={`${
                        productStyle === "grid"
                          ? "bg-theme-main border-blue text-white"
                          : "text-dark bg-gray-1 border-gray-3"
                      } flex items-center justify-center w-10.5 h-9 rounded-[5px] border ease-out duration-200 hover:bg-theme-main hover:border-blue hover:text-white`}
                    >
                      <GridIcon className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => setProductStyle("list")}
                      aria-label="button for product list tab"
                      className={`${
                        productStyle === "list"
                          ? "bg-theme-main border-blue text-white"
                          : "text-dark bg-gray-1 border-gray-3"
                      } flex items-center justify-center w-10.5 h-9 rounded-[5px] border ease-out duration-200 hover:bg-theme-main hover:border-blue hover:text-white`}
                    >
                      <ListIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div
                className={`${
                  productStyle === "grid"
                    ? "grid grid-cols-2 lg:grid-cols-4 gap-x-4 sm:gap-x-7.5 gap-y-9"
                    : "flex flex-col gap-7.5"
                }`}
              >
                {currentItems.map((item) =>
                  productStyle === "grid" ? (
                    <SingleGridItem key={item.id} item={item} />
                  ) : (
                    <SingleListItem key={item.id} item={item} />
                  )
                )}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="flex items-center justify-center w-9 h-9 rounded-[5px] border border-gray-3 text-dark ease-out duration-200 hover:bg-theme-main hover:border-blue hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <svg
                      className="fill-current"
                      width="8"
                      height="12"
                      viewBox="0 0 8 12"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M3.02344 6L7.14844 1.875L5.97656 0.703125L0.679688 6L5.97656 11.2969L7.14844 10.125L3.02344 6Z"
                        fill=""
                      />
                    </svg>
                  </button>

                  {getPageNumbers().map((pageNumber, index) => (
                    <button
                      key={index}
                      onClick={() =>
                        typeof pageNumber === "number" &&
                        handlePageChange(pageNumber)
                      }
                      disabled={pageNumber === "..."}
                      className={`flex items-center justify-center w-9 h-9 rounded-[5px] border ${
                        pageNumber === currentPage
                          ? "bg-theme-main border-blue text-white"
                          : "border-gray-3 text-dark hover:bg-theme-main hover:border-blue hover:text-white"
                      } ease-out duration-200 ${
                        pageNumber === "..." ? "cursor-default" : ""
                      }`}
                    >
                      {pageNumber}
                    </button>
                  ))}

                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="flex items-center justify-center w-9 h-9 rounded-[5px] border border-gray-3 text-dark ease-out duration-200 hover:bg-theme-main hover:border-blue hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <svg
                      className="fill-current"
                      width="8"
                      height="12"
                      viewBox="0 0 8 12"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M4.97656 6L0.851562 1.875L2.02344 0.703125L7.32031 6L2.02344 11.2969L0.851562 10.125L4.97656 6Z"
                        fill=""
                      />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default ShopWithoutSidebar;
