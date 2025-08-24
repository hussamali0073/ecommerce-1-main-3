"use client";
import React, { useEffect, useState } from "react";
import HeroCarousel from "./HeroCarousel";
import HeroFeature from "./HeroFeature";
import Image from "next/image";
import { getProducts } from "@/components/Shop/shopData";
import Link from "next/link";
import { Product } from "@/types/product";

const Hero = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [promoProducts, setPromoProducts] = useState<Product[]>([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const products = await getProducts();
        // Get random products for the carousel (3 products)
        const randomProducts = products.slice(0, 3);

        setFeaturedProducts(randomProducts);

        // Get different products for the promo sections (2 products)
        const remainingProducts = products.filter(
          (product) => !randomProducts.some((p) => p.id === product.id)
        );
        const selectedPromoProducts = remainingProducts.slice(3, 5);
        setPromoProducts(selectedPromoProducts);
      } catch (error) {
        console.error("Error fetching products:", error);
      }
    };
    fetchProducts();
  }, []);

  return (
    <section className="overflow-hidden pb-10 lg:pb-12.5 xl:pb-15 pt-57.5 sm:pt-45 lg:pt-30 xl:pt-51.5 bg-[#E5EAF4]">
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        <div className="flex flex-wrap items-center gap-5">
          <div className="xl:max-w-[757px] w-full">
            <div className="relative z-10 rounded-[10px] bg-white overflow-hidden">
              {/* <!-- bg shapes --> */}
              <Image
                src="/images/hero/hero-bg.png"
                alt="hero bg shapes"
                className="absolute right-0 bottom-0 -z-10"
                width={534}
                height={520}
              />

              <HeroCarousel products={featuredProducts} />
            </div>
          </div>

          <div className="xl:max-w-[393px] w-full">
            <div className="flex flex-col sm:flex-row xl:flex-col gap-5">
              {promoProducts.map((product, index) => (
                <div
                  key={product.id}
                  className="w-full relative rounded-[10px] bg-white p-4 sm:p-7.5"
                >
                  <Link href={`/shop-details/${product.id}`}>
                    <div className="flex items-center gap-14">
                      <div>
                        <h2 className="max-w-[153px] font-semibold text-dark text-xl mb-20">
                          {product.title}
                        </h2>

                        <div>
                          <p className="font-medium text-dark-4 text-custom-sm mb-1.5">
                            limited time offer
                          </p>
                          <span className="flex flex-col items-start gap-1">
                            <span className="font-medium text-2xl text-red">
                              KWD {product.discountedPrice}
                            </span>
                            <span className="font-medium text-lg text-dark-4 line-through">
                              KWD {product.price}
                            </span>
                          </span>
                        </div>
                      </div>

                      <div>
                        <Image
                          src={
                            product.imgs?.thumbnails[0] ||
                            `/images/hero/hero-0${index + 1}.png`
                          }
                          alt={product.title}
                          width={123}
                          height={161}
                        />
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* <!-- Hero features --> */}
      <HeroFeature />
    </section>
  );
};

export default Hero;
