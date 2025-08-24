import React, { useState, useEffect, useRef } from "react";
import { AppDispatch } from "@/redux/store";
import { useDispatch } from "react-redux";
import {
  removeItemFromCart,
  updateCartItemQuantity,
} from "@/redux/features/cart-slice";
import { useCurrency } from "@/hooks/useCompatibility";
import Image from "next/image";
import Link from "next/link";
import { MinusIcon, PlusIcon, TrashIcon } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

const SingleItem = ({ item }) => {
  const { t, isEnglish } = useTranslation();
  const [quantity, setQuantity] = useState(item.quantity);
  const { currency, convertPrice, currencyCode } = useCurrency();
  const dispatch = useDispatch<AppDispatch>();
  const lastDispatchedQuantity = useRef(item.quantity);

  // Sync local state with item props when they change
  useEffect(() => {
    if (item.quantity !== quantity) {
      setQuantity(item.quantity);
      lastDispatchedQuantity.current = item.quantity;
    }
  }, [item.quantity]);

  const handleRemoveFromCart = () => {
    dispatch(removeItemFromCart(item.id));
  };

  const handleIncreaseQuantity = () => {
    const newQuantity = quantity + 1;
    // Update local state immediately
    setQuantity(newQuantity);
    lastDispatchedQuantity.current = newQuantity;

    // Immediately update Redux with the new quantity
    dispatch(updateCartItemQuantity({ id: item.id, quantity: newQuantity }));
    console.log("Increased quantity to:", newQuantity);
  };

  const handleDecreaseQuantity = () => {
    if (quantity > 1) {
      const newQuantity = quantity - 1;
      // Update local state immediately
      setQuantity(newQuantity);
      lastDispatchedQuantity.current = newQuantity;

      // Immediately update Redux with the new quantity
      dispatch(updateCartItemQuantity({ id: item.id, quantity: newQuantity }));
      console.log("Decreased quantity to:", newQuantity);
    }
  };

  return (
    <div className="flex flex-col md:flex-row md:items-center border-t border-gray-3 py-5 px-4 md:px-7.5 gap-4 md:gap-6">
      {/* Product Info - Mobile & Desktop */}
      <div className="flex items-start md:items-center gap-4 mb-2 md:mb-0 md:flex-1">
        <Link href={`/shop-details/${item.id}`}>
          <div className="relative flex-shrink-0 w-24 h-24 md:w-[100px] md:h-[100px] bg-gray-2 rounded-lg overflow-hidden">
            <Image
              fill
              src={item.imgs?.thumbnails[0]}
              alt="product"
              className="object-contain p-2 mix-blend-multiply"
              sizes="(max-width: 768px) 96px, 100px"
            />
          </div>
        </Link>

        <div className="flex-1 min-w-0">
          <h3 className="text-dark text-base font-medium ease-out duration-200 hover:text-blue mb-2">
            <Link href={`/shop-details/${item.id}`} className="line-clamp-2">
              {" "}
              {item.title}{" "}
            </Link>
          </h3>
          {/* Mobile Price */}
          <div className="flex items-center gap-4 md:hidden text-sm">
            <p className="text-dark font-medium">
              {" "}
              {convertPrice(item.discountedPrice)} {currency}
            </p>
            <p className="text-gray-500">
              {t("الكمية")}: {quantity}
            </p>
          </div>
        </div>
      </div>

      {/* Desktop Price */}
      <div className="hidden md:block w-[120px] text-center">
        <p className="text-dark font-medium">
          {" "}
          {convertPrice(item.discountedPrice)} {currency}
        </p>
      </div>

      {/* Quantity Controls */}
      <div className="flex justify-between items-center md:w-[120px] md:justify-center mb-3 md:mb-0">
        <div className="inline-flex items-center rounded-md border border-gray-3">
          <button
            onClick={handleDecreaseQuantity}
            aria-label="decrease quantity"
            className="flex items-center justify-center w-9 h-9 md:w-10 md:h-10 ease-out duration-200 hover:text-blue"
          >
            <MinusIcon className="w-4 h-4" />
          </button>

          <span className="flex items-center justify-center w-10 h-9 md:w-12 md:h-10 border-x border-gray-3 font-medium text-sm">
            {quantity}
          </span>

          <button
            onClick={handleIncreaseQuantity}
            aria-label="increase quantity"
            className="flex items-center justify-center w-9 h-9 md:w-10 md:h-10 ease-out duration-200 hover:text-blue"
          >
            <PlusIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Desktop Subtotal */}
      <div className="hidden md:block w-[120px] text-center">
        <p className="text-dark font-medium">
          {convertPrice(item.discountedPrice) * quantity}{" "}
          {isEnglish ? currencyCode.toUpperCase() : currency}
        </p>
      </div>

      {/* Mobile Subtotal */}
      <div className="flex justify-between items-center md:hidden mb-2">
        <p className="font-medium text-sm text-gray-600">{t("الاجمالي")}:</p>
        <p className="text-dark font-medium">
          {convertPrice(item.discountedPrice) * quantity}{" "}
          {isEnglish ? currencyCode.toUpperCase() : currency}
        </p>
      </div>

      {/* Remove Button */}
      <div className="flex justify-end md:w-[50px]">
        <button
          onClick={handleRemoveFromCart}
          aria-label="remove from cart"
          className="flex items-center justify-center rounded-lg w-9 h-9 bg-gray-2 border border-gray-3 text-dark ease-out duration-200 hover:bg-red-50 hover:border-red-100 hover:text-red-500"
        >
          <TrashIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default SingleItem;
