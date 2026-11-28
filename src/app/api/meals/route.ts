import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim().toLowerCase();
    const category = searchParams.get("category");
    const restaurantId = searchParams.get("restaurantId");
    const isTopMeal = searchParams.get("topMeal");
    const limit = searchParams.get("limit") ? parseInt(searchParams.get("limit")!) : undefined;

    const meals = await prisma.meal.findMany({
      where: {
        AND: [
          search
            ? {
                OR: [
                  { name: { contains: search, mode: "insensitive" } },
                  { description: { contains: search, mode: "insensitive" } },
                  { tags: { has: search } },
                ],
              }
            : {},
          category && category !== "ALL"
            ? { category: { slug: category } }
            : {},
          restaurantId ? { restaurantId } : {},
          isTopMeal === "true" ? { isPopular: true } : {},
          { isAvailable: true },
        ],
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        restaurant: {
          select: {
            id: true,
            name: true,
            address: true,
            rating: true,
            isOpen: true,
          },
        },
      },
      take: limit,
      orderBy: isTopMeal === "true" ? { rating: "desc" } : { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      meals,
      count: meals.length,
    });
  } catch (error) {
    console.error("Public meals API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch meals." },
      { status: 500 }
    );
  }
}
