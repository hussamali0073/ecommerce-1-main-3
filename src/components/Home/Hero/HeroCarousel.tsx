"use client";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import Link from "next/link";
import { Product } from "@/types/product";

// Import Swiper styles
import "swiper/css/pagination";
import "swiper/css";

import Image from "next/image";

interface HeroCarouselProps {
  products: Product[];
}

const HeroCarousal = ({ products }: HeroCarouselProps) => {
  return (
    <Swiper
      spaceBetween={30}
      centeredSlides={true}
      autoplay={{
        delay: 2500,
        disableOnInteraction: false,
      }}
      pagination={{
        clickable: true,
      }}
      modules={[Autoplay, Pagination]}
      className="hero-carousel h-[500px]"
    >
      {products.map((product) => (
        <SwiperSlide key={product.id} className="h-full">
          <div className="flex items-end justify-center pt-4 sm:pt-6 flex-col sm:flex-row-reverse h-full w-full">
            <div className="w-full sm:w-auto flex items-center justify-center h-[200px] sm:h-[300px] md:h-[500px] flex-1">
              <Image
                src={product.imgs?.previews[0] || "/images/hero/hero-01.png"}
                alt={product.title}
                width={300}
                height={358}
                className="mix-blend-multiply w-[200px] sm:w-[300px] h-auto object-contain"
              />
            </div>

            <div className="w-full sm:max-w-[394px] py-6 sm:py-10 px-4 sm:pl-7.5 lg:pl-12.5 space-y-5 md:space-y-10">
              <div className="flex items-center gap-2 mb-4 sm:mb-7.5">
                <span className="block font-semibold text-5xl sm:text-heading-3 lg:text-heading-1 text-blue">
                  {Math.round(
                    ((product.price - product.discountedPrice) /
                      product.price) *
                      100
                  )}
                  %
                </span>
                <span className="block text-dark text-lg sm:text-custom-1 sm:leading-[24px]">
                  Sale Off
                </span>
              </div>

              <div>
                <h1 className="font-semibold text-dark text-lg sm:text-xl lg:text-3xl mb-2 sm:mb-3">
                  <Link href={`/shop-details/${product.id}`}>
                    {product.title}
                  </Link>
                </h1>

                <p className="text-sm sm:text-base">
                  Limited time offer. Purchase now to get this amazing product
                  at a discounted price.
                </p>
              </div>

              <Link
                href={`/shop-details/${product.id}`}
                className="inline-flex font-medium text-white text-sm sm:text-custom-sm rounded-md bg-dark py-2.5 sm:py-3 px-6 sm:px-9 ease-out duration-200 hover:bg-theme-main mt-6 sm:mt-10"
              >
                Shop Now
              </Link>
            </div>
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  );
};

export default HeroCarousal;
