import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAuthSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: "You must be logged in to leave a review." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const { rating, comment, dishName } = body;

    if (!rating || !comment?.trim()) {
      return NextResponse.json(
        { success: false, error: "Star rating and review comment are required." },
        { status: 400 }
      );
    }

    // Find restaurant by id or slug
    const restaurant = await prisma.restaurant.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
      select: { id: true },
    });

    if (!restaurant) {
      return NextResponse.json(
        { success: false, error: "Restaurant not found." },
        { status: 404 }
      );
    }

    const review = await prisma.review.create({
      data: {
        userId: session.id,
        restaurantId: restaurant.id,
        rating: parseInt(rating),
        comment: comment.trim(),
        dishName: dishName?.trim() || null,
        status: "PENDING", // Requires Admin/Vendor moderation
      },
    });

    return NextResponse.json({
      success: true,
      message: "Review submitted successfully! It will appear once approved by campus administrators.",
      review,
    });
  } catch (error) {
    console.error("Submit review API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to submit review." },
      { status: 500 }
    );
  }
}
