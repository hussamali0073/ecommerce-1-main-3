import { prisma } from "@/lib/prisma";
import ShopWithoutSidebar from "@/components/ShopWithoutSidebar";

import { redirect } from "next/navigation";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "المتجر",
};

interface Menu {
  id: string;
  title: string;
}

interface Props {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function ShopWithoutSidebarPage({ searchParams }: Props) {
  const menuId = (await searchParams.then((params) => params.menu)) as string;

  let currentMenu: Menu | null = null;
  let finalProducts = [];

  if (menuId) {
    const menu = await prisma.menu.findUnique({
      where: { id: menuId },
      include: {
        categories: {
          include: {
            products: {
              include: {
                reviews: true,
              },
            },
          },
        },
      },
    });

    if (menu) {
      console.log(menu.title);
      currentMenu = { id: menu.id, title: menu.title };

      // First get all products from menu categories
      const products = menu.categories.flatMap((category) =>
        category.products.map((product) => ({
          ...product,
          categories: [category.name],
        }))
      );

      // Then format the products with reviews and ratings
      finalProducts = products.map((product) => {
        const productReviews = product.reviews.map((review) => ({
          id: review.id,
          userName: review.userName,
          rating: review.rating,
          comment: review.comment,
          createdAt: review.createdAt.toString(),
        }));

        const totalRating = productReviews.reduce(
          (sum, review) => sum + review.rating,
          0
        );
        const averageRating =
          productReviews.length > 0 ? totalRating / productReviews.length : 0;

        return {
          id: product.id,
          title: product.title,
          description: product.description,
          price: product.price,
          discountedPrice: product.discountedPrice,
          categories: product.categories,
          stock: product.stock,
          status: product.status,
          weight: product.weight,
          weightUnit: product.weightUnit,
          imgs: product.imgs,
          averageRating: averageRating,
          reviews: productReviews.length,
          productReviews: productReviews,
        };
      });
    } else {
      redirect("/");
    }
  } else {
    redirect("/");
  }

  return (
    <div className="pt-40 space-y-10  bg-[#f3f4f6]">
      <h1 className="text-xl text-center font-bold mb-4 text-black">
        {currentMenu?.title}
      </h1>
      <ShopWithoutSidebar
        key={menuId}
        menuId={menuId}
        initialProducts={finalProducts}
      />
    </div>
  );
}
