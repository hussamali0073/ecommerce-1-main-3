import React from "react";
import Cart from "@/components/Cart";
import { Metadata } from "next/types";

export const metadata: Metadata = {
  title: "السلة",
};

const CartPage = () => {
  return (
    <>
      <Cart />
    </>
  );
};

export default CartPage;
