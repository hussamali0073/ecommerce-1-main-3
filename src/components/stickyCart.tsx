import {
  ChevronLeftIcon,
  CreditCardIcon,
  ShoppingCartIcon,
} from "lucide-react";
import { useAppSelector } from "@/redux/store";
import { usePathname, useRouter } from "next/navigation";
import { selectTotalPrice } from "@/redux/features/cart-slice";
import { useSelector } from "react-redux";
import { useCurrency } from "@/hooks/useCompatibility";
import { useTranslation } from "@/hooks/useTranslation";

const StickyCart = () => {
  const { t, isEnglish } = useTranslation();
  const cartItems = useAppSelector((state) => state.cartReducer.items);
  const router = useRouter();
  const totalPrice = useSelector(selectTotalPrice);
  const { currency, convertPrice, currencyCode } = useCurrency();

  const pathname = usePathname();

  // return (
  //   pathname !== "/basicInfo" && (
  //     <div
  //       className="w-full lg:w-1/4 mx-auto h-[88px] rounded-t-3xl bg-white shadow-lg fixed bottom-0 left-0 right-0 z-99 flex items-center justify-center"
  //       style={{
  //         direction: "rtl",
  //       }}
  //       onClick={() => {
  //         if (pathname === "/cart") {
  //           if (cartItems.length > 0) {
  //             router.push("/basicInfo");
  //           } else {
  //             router.push("/shop");
  //           }
  //         } else {
  //           router.push("/cart");
  //         }
  //       }}
  //     >
  //       <div className="w-full h-2/3 mx-5 px-5 rounded-full bg-theme-main text-white flex items-center justify-between font-bold">
  //         <div className="flex items-center gap-2">
  //           <div className="h-5 w-5 text-center rounded-full bg-white flex items-center justify-center">
  //             <p className="text-dark">{cartItems.length}</p>
  //           </div>
  //           <p>
  //             {convertPrice(totalPrice)} {currency}
  //           </p>
  //         </div>
  //         <div className="flex items-center gap-2">
  //           <p>
  //             {pathname === "/cart" && cartItems.length > 0
  //               ? "المتابعة لمعلومات التوصيل"
  //               : cartItems.length > 0
  //               ? "اذهب الى السلة"
  //               : "سلة المنتجات فارغة"}
  //           </p>
  //           {pathname === "/cart" && cartItems.length > 0 ? null : (
  //             <ShoppingCartIcon className="w-6 h-6" />
  //           )}
  //         </div>
  //       </div>
  //     </div>
  //   )
  // );

  return (
    pathname !== "/basicInfo" && (
      <div
        className="CartButtonMob_wrapper__2pVhL"
        data-type="cart"
        data-active="yes"
        onClick={() => {
          if (pathname === "/cart") {
            if (cartItems.length > 0) {
              router.push("/basicInfo");
            } else {
              router.push("/shop");
            }
          } else {
            router.push("/cart");
          }
        }}
      >
        <div className="CartButtonMob_goToCart__50kKk">
          <div className="CartButtonMob_sum__7e1nq">
            <div className="h-6 w-6 text-center rounded-full bg-white flex items-center justify-center font-bold">
              <p className="text-dark">{cartItems.length}</p>
            </div>
            <h5 className="Typography_h5__MRrA0 font-bold">
              <span>
                {convertPrice(totalPrice)}{" "}
                {isEnglish ? currencyCode.toUpperCase() : currency}
              </span>
            </h5>
          </div>
          <div className="CartButtonMob_goToCheckout__WILRU">
            <h5 className="Typography_h5__MRrA0 font-bold">
              {pathname === "/cart" && cartItems.length > 0
                ? t("المتابعة لمعلومات التوصيل")
                : cartItems.length > 0
                ? t("اذهب الى السلة")
                : t("سلة المنتجات فارغة")}
            </h5>
            {pathname === "/cart" && cartItems.length > 0 ? null : (
              <ShoppingCartIcon className="w-6 h-6" />
            )}
          </div>
        </div>
      </div>
    )
  );
};

export default StickyCart;
