import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/products - Get all products
export const revalidate = 300; // Cache for 5 minutes with Next.js built-in cache instead of global objects

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get("limit");
    const menuId = searchParams.get("menu");
    const bestSeller = searchParams.get("bestSeller");
    const nocache = searchParams.get("nocache");

    let products;
    let query: any = {
      where: {
        hidden: false,
      },
      take: limit ? parseInt(limit) : undefined,
      orderBy: {
        createdAt: "desc",
      },
      include: {
        categories: {
          select: {
            id: true,
            name: true,
          },
        },
        reviews: {
          select: {
            id: true,
            rating: true,
            comment: true,
            userName: true,
            createdAt: true,
          },
        },
      },
    };

    // Add bestseller filter if requested
    if (bestSeller === "true") {
      query.where.bestSeller = true;
    }

    if (menuId) {
      // Optimize menu query to fetch only necessary data
      const menu = await prisma.menu.findUnique({
        where: { id: menuId },
        select: {
          categories: {
            select: {
              id: true,
            },
          },
        },
      });

      if (!menu) {
        return NextResponse.json({ products: [] });
      }

      // Get category IDs from the menu
      const categoryIds = menu.categories.map((cat) => cat.id);

      // Query products that belong to these categories
      products = await prisma.product.findMany({
        ...query,
        where: {
          ...query.where,
          categories: {
            some: {
              id: {
                in: categoryIds,
              },
            },
          },
        },
      });
    } else {
      // If no menu ID, fetch all products with the configured query
      products = await prisma.product.findMany(query);
    }

    const formattedProducts = products.map((product) => {
      const productReviews = product.reviews || [];

      // Calculating rating once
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
        categories: product.categories.map((category) => category.name),
        stock: product.stock,
        status: product.status,
        weight: product.weight,
        weightUnit: product.weightUnit,
        hidden: product.hidden,
        imgs: product.imgs,
        averageRating: averageRating,
        reviews: productReviews.length,
        productReviews: productReviews.map((review) => ({
          id: review.id,
          userName: review.userName,
          rating: review.rating,
          comment: review.comment,
          createdAt: review.createdAt.toString(),
        })),
      };
    });

    const response = { products: formattedProducts };
    return NextResponse.json(response, {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": nocache
          ? "no-store"
          : "public, s-maxage=300, stale-while-revalidate=300",
      },
    });
  } catch (error) {
    console.error("Failed to fetch products:", error);
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}

// POST /api/products - Create a new product
export async function POST(request: Request) {
  try {
    const data = await request.json();

    // Validate required fields
    if (!data.title || !data.price) {
      return NextResponse.json(
        { error: "Title and price are required" },
        { status: 400 }
      );
    }

    // Create the product
    const product = await prisma.product.create({
      data: {
        title: data.title,
        description: data.description,
        price: data.price,
        discountedPrice: data.discountedPrice,
        stock: data.stock,
        status: data.status,
        weight: data.weight,
        weightUnit: data.weightUnit,
        hidden: data.hidden,
        imgs: {
          previews: data.images,
          thumbnails: data.images,
        },
        ...(data.categoryId && {
          categories: {
            connect: [{ id: data.categoryId }],
          },
        }),
      },
      include: {
        categories: true,
        reviews: true,
      },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("Failed to create product:", error);
    return NextResponse.json(
      { error: "Failed to create product" },
      { status: 500 }
    );
  }
}
