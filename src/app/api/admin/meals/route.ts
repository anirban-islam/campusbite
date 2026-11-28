import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const session = await getAuthSession();
    if (!session || !["admin", "vendor"].includes(session.role)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized access." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim().toLowerCase();
    const category = searchParams.get("category");

    const meals = await prisma.meal.findMany({
      where: {
        AND: [
          search
            ? {
                OR: [
                  { name: { contains: search, mode: "insensitive" } },
                  { description: { contains: search, mode: "insensitive" } },
                ],
              }
            : {},
          category && category !== "ALL" ? { category: { slug: category } } : {},
        ],
      },
      include: {
        category: true,
        restaurant: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" },
    });

    return NextResponse.json({
      success: true,
      meals,
      categories,
    });
  } catch (error) {
    console.error("Catalog API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch catalog meals." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getAuthSession();
    if (!session || !["admin", "vendor"].includes(session.role)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized access." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      name,
      price,
      originalPrice,
      prepTime,
      image,
      badge,
      isSpicy,
      isTopMeal,
      categoryId,
      restaurantId,
    } = body;

    if (!name || !price || !categoryId || !restaurantId) {
      return NextResponse.json(
        { success: false, error: "Name, price, category, and restaurant are required." },
        { status: 400 }
      );
    }

    const newMeal = await prisma.meal.create({
      data: {
        name,
        price: parseFloat(price),
        originalPrice: originalPrice ? parseFloat(originalPrice) : null,
        prepTime: prepTime || "10-15 min",
        image: image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=600&auto=format&fit=crop",
        badge: badge || null,
        isSpicy: !!isSpicy,
        isTopMeal: !!isTopMeal,
        categoryId,
        restaurantId,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Meal added successfully",
      meal: newMeal,
    });
  } catch (error) {
    console.error("Add meal error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create meal." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getAuthSession();
    if (!session || !["admin", "vendor"].includes(session.role)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized access." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { id, name, price, originalPrice, prepTime, image, badge, isSpicy, isTopMeal, categoryId, restaurantId } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: "Meal ID is required" }, { status: 400 });
    }

    const updated = await prisma.meal.update({
      where: { id },
      data: {
        ...(name ? { name } : {}),
        ...(price ? { price: parseFloat(price) } : {}),
        ...(originalPrice !== undefined ? { originalPrice: originalPrice ? parseFloat(originalPrice) : null } : {}),
        ...(prepTime ? { prepTime } : {}),
        ...(image ? { image } : {}),
        ...(badge !== undefined ? { badge } : {}),
        ...(isSpicy !== undefined ? { isSpicy: !!isSpicy } : {}),
        ...(isTopMeal !== undefined ? { isTopMeal: !!isTopMeal } : {}),
        ...(categoryId ? { categoryId } : {}),
        ...(restaurantId ? { restaurantId } : {}),
      },
      include: {
        category: true,
        restaurant: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Meal updated successfully",
      meal: updated,
    });
  } catch (error) {
    console.error("Update meal error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update meal." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getAuthSession();
    if (!session || !["admin", "vendor"].includes(session.role)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized access." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, error: "Meal ID is required" }, { status: 400 });
    }

    await prisma.meal.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Meal deleted successfully",
    });
  } catch (error) {
    console.error("Delete meal error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete meal." },
      { status: 500 }
    );
  }
}
