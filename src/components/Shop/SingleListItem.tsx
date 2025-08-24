"use client";
import React, { useState, useEffect } from "react";

import { Product } from "@/types/product";
import { useModalContext } from "@/app/context/QuickViewModalContext";
import { updateQuickView } from "@/redux/features/quickView-slice";
import {
  addItemToCart,
  updateCartItemQuantity,
  removeItemFromCart,
} from "@/redux/features/cart-slice";
import {
  addItemToWishlist,
  removeItemFromWishlist,
} from "@/redux/features/wishlist-slice";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import Link from "next/link";
import Image from "next/image";
import { useAppSelector } from "@/redux/store";
import { EyeIcon, HeartIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCurrency } from "@/hooks/useCompatibility";
import { useTranslation } from "@/hooks/useTranslation";

interface SingleListItemProps {
  item: Product;
}

const SingleListItem: React.FC<SingleListItemProps> = ({ item }) => {
  const { t, isEnglish } = useTranslation();
  // const { openModal } = useModalContext();
  const dispatch = useDispatch<AppDispatch>();
  const [isInCart, setIsInCart] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const { currency, convertPrice, currencyCode } = useCurrency();

  // Get wishlist items from Redux store
  const wishlistItems = useAppSelector((state) => state.wishlistReducer.items);
  const cartItems = useAppSelector((state) => state.cartReducer.items);

  // Check if current product is in wishlist
  const isInWishlist = wishlistItems.some(
    (wishlistItem) => wishlistItem.id === item.id
  );

  // Check if product is in cart and update state
  useEffect(() => {
    const cartItem = cartItems.find((cartItem) => cartItem.id === item.id);
    setIsInCart(!!cartItem);
    if (cartItem) {
      setQuantity(cartItem.quantity);
    }
  }, [cartItems, item.id]);

  // Function to render stars based on rating
  // const renderStars = (rating: number) => {
  //   const stars = [];
  //   const fullStars = Math.floor(rating);
  //   const hasHalfStar = rating % 1 !== 0;

  //   // Add full stars
  //   for (let i = 0; i < fullStars; i++) {
  //     stars.push(
  //       <Image
  //         key={`full-${i}`}
  //         src="/images/icons/icon-star.svg"
  //         alt="star icon"
  //         width={15}
  //         height={15}
  //         className="text-yellow-500"
  //       />
  //     );
  //   }

  //   // Add half star if needed
  //   if (hasHalfStar) {
  //     stars.push(
  //       <div key="half" className="relative w-[15px] h-[15px]">
  //         <Image
  //           src="/images/icons/icon-star.svg"
  //           alt="star icon"
  //           width={15}
  //           height={15}
  //           className="absolute left-0 opacity-50"
  //         />
  //       </div>
  //     );
  //   }

  //   // Add empty stars
  //   const emptyStars = 5 - Math.ceil(rating);
  //   for (let i = 0; i < emptyStars; i++) {
  //     stars.push(
  //       <Image
  //         key={`empty-${i}`}
  //         src="/images/icons/icon-star.svg"
  //         alt="star icon"
  //         width={15}
  //         height={15}
  //         className="opacity-30"
  //       />
  //     );
  //   }

  //   return stars;
  // };

  // update the QuickView state
  const handleQuickViewUpdate = () => {
    // Create a copy of the item with serialized dates
    const serializedItem = {
      ...item,
      productReviews: item.productReviews?.map((review) => ({
        ...review,
        createdAt: review.createdAt.toString(), // Convert Date to string
      })),
    };
    dispatch(updateQuickView(serializedItem));
  };

  // add to cart
  const handleAddToCart = () => {
    if (!isInCart && !isAnimating && !isRemoving) {
      setIsAnimating(true);

      // Animation timing
      setTimeout(() => {
        dispatch(
          addItemToCart({
            id: item.id,
            title: item.title,
            price: convertPrice(item.price),
            quantity: 1,
            discountedPrice:
              convertPrice(item.discountedPrice) || convertPrice(item.price),
            imgs: item.imgs,
          })
        );
        setIsAnimating(false);
      }, 800); // Match this with the animation duration
    }
  };

  const handleUpdateQuantity = (newQuantity: number) => {
    if (newQuantity > 0) {
      setQuantity(newQuantity);
      dispatch(
        updateCartItemQuantity({
          id: item.id,
          quantity: newQuantity,
        })
      );
    } else {
      // Start removal animation
      setIsRemoving(true);

      // Wait for animation to complete before removing from cart
      setTimeout(() => {
        dispatch(removeItemFromCart(item.id));
        setIsInCart(false);
        setIsAnimating(false);
        setIsRemoving(false);
      }, 600); // Match with animation duration
    }
  };

  const handleItemToWishList = () => {
    dispatch(
      addItemToWishlist({
        ...item,
        quantity: 1,
        discountedPrice:
          convertPrice(item.discountedPrice) || convertPrice(item.price),
      })
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="relative w-60 h-60 mx-auto">
        <Image
          src={item.imgs?.previews?.[0] || "/images/placeholder.jpg"}
          alt={item.title}
          fill
          className="object-cover"
        />
      </div>
      <div className="flex-1 p-4">
        <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
        <p className="text-gray-600 mb-4">{item.description}</p>
        <div className="flex items-center gap-2 text-gray-6 mb-2">
          <p>
            {item.weight && Number(item.weight) > 1000
              ? `${(Number(item.weight) / 1000).toFixed(1)} ${
                  item.weightUnit === "kilo" ? t("كيلو") : t("لتر")
                }`
              : `${item.weight ?? "1000"} ${
                  item.weightUnit === "kilo" ? t("غرام") : t("ملليلتر")
                }`}
          </p>
        </div>
        <div className="flex items-center gap-3 mb-3">
          <h5 className="text-blue text-base sm:text-lg font-bold">
            {convertPrice(item.discountedPrice) || convertPrice(item.price)}{" "}
            {isEnglish ? currencyCode.toUpperCase() : currency}
          </h5>
          {convertPrice(item.discountedPrice) &&
            convertPrice(item.discountedPrice) < convertPrice(item.price) && (
              <p className="text-gray-6 line-through text-sm sm:text-[15px]">
                {convertPrice(item.price)}{" "}
                {isEnglish ? currencyCode.toUpperCase() : currency}
              </p>
            )}
        </div>
        <div className="mt-auto flex items-center gap-2">
          <button
            onClick={() => handleAddToCart()}
            disabled={
              item.status === "out_of_stock" ||
              isInCart ||
              isAnimating ||
              isRemoving
            }
            className={cn(
              "flex-1 inline-flex items-center justify-center font-medium text-custom-sm py-2.5 px-2 w-full rounded-[5px] ease-out duration-300 overflow-hidden relative",
              item.status === "out_of_stock"
                ? "opacity-50 cursor-not-allowed bg-theme-main text-white"
                : isRemoving
                ? "bg-red-500 text-transparent" // Red background during removal
                : isInCart
                ? "bg-green-600 text-white"
                : isAnimating
                ? "bg-theme-main text-transparent" // Hide text during animation
                : "bg-theme-main text-white hover:bg-theme-main"
            )}
          >
            {/* Check mark that animates in */}
            {isAnimating && (
              <div
                className={cn(
                  "absolute inset-0 flex items-center justify-center text-white transition-all duration-500",
                  isAnimating ? "scale-100 opacity-100" : "scale-0 opacity-0"
                )}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className={cn(
                    "h-6 w-6 transition-transform duration-500",
                    isAnimating ? "animate-check" : ""
                  )}
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            )}

            {/* Removal animation */}
            {isRemoving && (
              <div className="absolute inset-0 flex items-center justify-center text-white">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6 animate-remove-item"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            )}

            {/* Button text */}
            <span
              className={
                isAnimating || isRemoving ? "opacity-0" : "opacity-100"
              }
            >
              {item.status === "out_of_stock"
                ? t("غير متوفر")
                : isInCart
                ? t("تمت الإضافة")
                : t("إضافة للسلة")}
            </span>
          </button>

          {/* Quantity controls - shown only after button animation complete */}
          {isInCart && !isAnimating && !isRemoving && (
            <div className="flex border border-gray-300 rounded-[5px]">
              <button
                onClick={() => handleUpdateQuantity(quantity - 1)}
                className="px-3 py-1 text-lg border-l border-gray-300"
                disabled={isRemoving}
              >
                -
              </button>
              <span className="flex-1 flex items-center justify-center px-2">
                {quantity}
              </span>
              <button
                onClick={() => handleUpdateQuantity(quantity + 1)}
                className="px-3 py-1 text-lg border-r border-gray-300"
                disabled={isRemoving}
              >
                +
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SingleListItem;
