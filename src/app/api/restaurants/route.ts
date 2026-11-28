import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim().toLowerCase();
    const isPopular = searchParams.get("popular");

    const restaurants = await prisma.restaurant.findMany({
      where: {
        AND: [
          search
            ? {
                OR: [
                  { name: { contains: search, mode: "insensitive" } },
                  { address: { contains: search, mode: "insensitive" } },
                  { category: { contains: search, mode: "insensitive" } },
                ],
              }
            : {},
          isPopular === "true" ? { rating: { gte: 4.5 } } : {},
          { isOpen: true },
        ],
      },
      include: {
        _count: {
          select: {
            meals: true,
            reviews: true,
          },
        },
      },
      orderBy: { rating: "desc" },
    });

    return NextResponse.json({
      success: true,
      restaurants,
      count: restaurants.length,
    });
  } catch (error) {
    console.error("Public restaurants API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch restaurants." },
      { status: 500 }
    );
  }
}
