import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/products/[id] - Get a single product
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        categories: true,
        reviews: true,
      },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ product });
  } catch (error) {
    console.error("Failed to fetch product:", error);
    return NextResponse.json(
      { error: "Failed to fetch product" },
      { status: 500 }
    );
  }
}

// PUT /api/products/[id] - Update a product
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const data = await request.json();

    // Get the current product to check its categories
    const currentProduct = await prisma.product.findUnique({
      where: { id },
      include: {
        categories: true,
      },
    });

    if (!currentProduct) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Update the product
    const product = await prisma.product.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        price: data.price,
        discountedPrice: data.discountedPrice,
        stock: data.stock,
        weight: data.weight,
        weightUnit: data.weightUnit || "kilo",
        status: data.status,
        bestSeller: data.bestSeller,
        hidden: data.hidden,
        imgs: {
          previews: data.images,
          thumbnails: data.images,
        },
        categories: {
          // Disconnect all current categories
          disconnect: currentProduct.categories.map((cat) => ({ id: cat.id })),
          // Connect the new category if provided
          ...(data.categoryId && {
            connect: [{ id: data.categoryId }],
          }),
        },
      },
      include: {
        categories: true,
        reviews: true,
      },
    });

    return NextResponse.json({ product });
  } catch (error) {
    console.error("Failed to update product:", error);
    return NextResponse.json(
      { error: "Failed to update product" },
      { status: 500 }
    );
  }
}

// DELETE /api/products/[id] - Delete a product
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.product.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("Failed to delete product:", error);
    return NextResponse.json(
      { error: "Failed to delete product" },
      { status: 500 }
    );
  }
}
