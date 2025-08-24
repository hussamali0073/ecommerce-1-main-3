import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // Fetch highly rated reviews (4-5 stars) from the database
    const reviews = await prisma.review.findMany({
      where: {
        rating: {
          gte: 4, // Only get 4 and 5 star reviews
        },
      },
      orderBy: {
        createdAt: "desc", // Get most recent first
      },
      take: 6, // Limit to 6 reviews
      include: {
        product: {
          select: {
            title: true, // Include product title
          },
        },
      },
    });

    // Transform the reviews into the testimonial format
    const testimonials = reviews.map((review, index) => {
      // Rotate between user images
      const imageNumber = (index % 3) + 1;

      return {
        id: review.id,
        review: review.comment,
        authorName: review.userName,
        authorImg: `/images/users/user-0${imageNumber}.jpg`,
        authorRole: review.rating === 5 ? "Verified Buyer" : "Customer",
        productTitle: review.product.title,
        rating: review.rating,
        createdAt: review.createdAt.toString(),
      };
    });

    return NextResponse.json({ testimonials });
  } catch (error) {
    console.error("Error fetching testimonials:", error);
    return NextResponse.json(
      { error: "Failed to fetch testimonials" },
      { status: 500 }
    );
  }
}
