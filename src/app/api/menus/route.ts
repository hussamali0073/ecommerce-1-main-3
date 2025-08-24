import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const revalidate = 300; // 5 minutes

// GET all menus - optimized for performance
export async function GET() {
  try {
    const menus = await prisma.menu.findMany({
      select: {
        id: true,
        title: true,
        categories: {
          select: {
            products: {
              where: {
                hidden: false,
              },
              select: {
                id: true,
                title: true,
                price: true,
                discountedPrice: true,
                status: true,
                weight: true,
                weightUnit: true,
                imgs: true,
              },
            },
          },
        },
      },
    });

    // Simplified processing using flatMap
    const formattedMenus = menus.map((menuItem) => ({
      menuId: menuItem.id,
      menuName: menuItem.title,
      products: menuItem.categories.flatMap((category) => category.products),
    }));

    return new NextResponse(JSON.stringify({ menus: formattedMenus }), {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=300",
      },
    });
  } catch (error) {
    console.error("Error fetching menus:", error);
    return NextResponse.json(
      { error: "Failed to fetch menus" },
      { status: 500 }
    );
  }
}

// POST new menu
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { title, path, newTab = false, categoryIds = [] } = body;

    if (!title || !path) {
      return new NextResponse("Missing required fields", { status: 400 });
    }

    const menu = await prisma.menu.create({
      data: {
        title,
        path,
        newTab,
        categories: {
          connect: categoryIds.map((id: string) => ({ id })),
        },
      },
      include: {
        categories: true,
      },
    });

    return NextResponse.json({ menu });
  } catch (error) {
    console.error("[MENUS_POST]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}

// PUT update menu
export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, title, path, newTab, categoryIds = [] } = body;

    if (!id || !title || !path) {
      return new NextResponse("Missing required fields", { status: 400 });
    }

    const menu = await prisma.menu.update({
      where: { id },
      data: {
        title,
        path,
        newTab,
        categories: {
          set: categoryIds.map((id: string) => ({ id })),
        },
      },
      include: {
        categories: true,
      },
    });

    return NextResponse.json({ menu });
  } catch (error) {
    console.error("[MENUS_PUT]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}

// DELETE menu
export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return new NextResponse("Menu ID required", { status: 400 });
    }

    await prisma.menu.delete({
      where: { id },
    });

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("[MENUS_DELETE]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}
