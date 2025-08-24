import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import slugify from "slugify";

// GET /api/categories/[categoryId] - Get a single category
export async function GET(
  request: Request,
  { params }: { params: Promise<{ categoryId: string }> }
) {
  const { categoryId } = await params;
  try {
    const category = await prisma.category.findUnique({
      where: { id: categoryId },
      include: {
        products: true,
      },
    });

    if (!category) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ category });
  } catch (error) {
    console.error("Failed to fetch category:", error);
    return NextResponse.json(
      { error: "Failed to fetch category" },
      { status: 500 }
    );
  }
}

// PUT /api/categories/[categoryId] - Update a category
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ categoryId: string }> }
) {
  const { categoryId } = await params;
  try {
    const data = await request.json();
    const { name, description } = data;

    // Check if category exists
    const existingCategory = await prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!existingCategory) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }

    // Check if new name conflicts with other categories
    if (name !== existingCategory.name) {
      const nameConflict = await prisma.category.findFirst({
        where: {
          name,
          NOT: { id: categoryId },
        },
      });

      if (nameConflict) {
        return NextResponse.json(
          { error: "A category with this name already exists" },
          { status: 400 }
        );
      }
    }

    // Update the category
    const category = await prisma.category.update({
      where: { id: categoryId },
      data: {
        name,
        description,
        slug: slugify(name.toLowerCase()),
      },
    });

    return NextResponse.json({ category });
  } catch (error) {
    console.error("Failed to update category:", error);
    return NextResponse.json(
      { error: "Failed to update category" },
      { status: 500 }
    );
  }
}

// DELETE /api/categories/[categoryId] - Delete a category
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ categoryId: string }> }
) {
  const { categoryId } = await params;
  try {
    // Use a transaction to handle both operations
    const deletedCategory = await prisma.$transaction(async (tx) => {
      // First find all products with this category
      const products = await tx.product.findMany({
        where: {
          categories: {
            some: {
              id: categoryId,
            },
          },
        },
        select: {
          id: true,
        },
      });

      // Update each product to remove the category
      for (const product of products) {
        await tx.product.update({
          where: { id: product.id },
          data: {
            categories: {
              disconnect: {
                id: categoryId,
              },
            },
          },
        });
      }

      // Then delete the category
      return tx.category.delete({
        where: {
          id: categoryId,
        },
      });
    });

    return NextResponse.json(deletedCategory);
  } catch (error) {
    console.error("Error deleting category:", error);
    return NextResponse.json(
      { error: "Failed to delete category" },
      { status: 500 }
    );
  }
}
