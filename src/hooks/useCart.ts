"use client";

import { useEffect, useState } from "react";
import { useAppSelector } from "@/redux/store";

export function useCart() {
  const [userId, setUserId] = useState<string | null>(null);
  const cartItems = useAppSelector((state) => state.cartReducer.items);

  useEffect(() => {
    // Get userId from localStorage
    const storedUserId = localStorage.getItem("user_id");
    if (storedUserId) {
      setUserId(storedUserId);
    }
  }, []);

  return {
    userId,
    cartItems,
    hasItems: cartItems.length > 0,
    itemCount: cartItems.length,
  };
}
