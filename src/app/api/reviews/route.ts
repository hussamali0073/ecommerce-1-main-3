import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getProducts } from "@/components/Shop/shopData";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId, rating, comment, userName, userEmail } = body;

    // Validate required fields
    if (!productId || !rating || !comment || !userName || !userEmail) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Validate rating
    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Rating must be between 1 and 5" },
        { status: 400 }
      );
    }

    // Create new review in database
    const newReview = await prisma.review.create({
      data: {
        rating,
        comment,
        userName,
        userEmail,
        product: {
          connect: { id: productId },
        },
      },
    });

    // For backward compatibility with shopData
    // Find product and update its reviews
    const products = await getProducts();
    const product = products.find((p) => p.id === productId);
    if (product) {
      product.productReviews.push({
        id: newReview.id,
        userName: newReview.userName,
        rating: newReview.rating,
        comment: newReview.comment,
        createdAt: newReview.createdAt.toString(),
      });

      // Update average rating
      const totalRating = product.productReviews.reduce(
        (sum, review) => sum + review.rating,
        0
      );
      product.averageRating = totalRating / product.productReviews.length;
      product.reviews = product.productReviews.length;
    }

    return NextResponse.json({ review: newReview });
  } catch (error) {
    console.error("Error creating review:", error);
    return NextResponse.json(
      { error: "Failed to create review" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get("productId");

    if (!productId) {
      return NextResponse.json(
        { error: "Product ID is required" },
        { status: 400 }
      );
    }

    // Fetch reviews from database
    const productReviews = await prisma.review.findMany({
      where: {
        productId: productId,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ reviews: productReviews });
  } catch (error) {
    console.error("Error fetching reviews:", error);
    return NextResponse.json(
      { error: "Failed to fetch reviews" },
      { status: 500 }
    );
  }
}
