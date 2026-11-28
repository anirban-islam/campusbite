import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Search by UUID id or unique slug
    const restaurant = await prisma.restaurant.findFirst({
      where: {
        OR: [{ id: id }, { slug: id }],
      },
      include: {
        meals: {
          where: { isAvailable: true },
          include: {
            category: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
        },
        reviews: {
          where: { status: "APPROVED" },
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                avatarUrl: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!restaurant) {
      return NextResponse.json(
        { success: false, error: "Restaurant station not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      restaurant,
    });
  } catch (error) {
    console.error("Public restaurant detail API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch restaurant details." },
      { status: 500 }
    );
  }
}
