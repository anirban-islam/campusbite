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
    const status = searchParams.get("status");
    const restaurantId = searchParams.get("restaurantId");
    const search = searchParams.get("search")?.trim().toLowerCase();

    // If session is vendor, filter to restaurants they own
    let vendorFilter: any = {};
    if (session.role === "vendor") {
      const ownedRestaurants = await prisma.restaurant.findMany({
        where: { ownerId: session.id },
        select: { id: true },
      });
      const ownedIds = ownedRestaurants.map((r) => r.id);
      if (ownedIds.length > 0) {
        vendorFilter = { restaurantId: { in: ownedIds } };
      }
    }

    const reviews = await prisma.review.findMany({
      where: {
        AND: [
          status && status !== "ALL" ? { status: status as any } : {},
          restaurantId && restaurantId !== "ALL" ? { restaurantId } : {},
          vendorFilter,
          search
            ? {
                OR: [
                  { comment: { contains: search, mode: "insensitive" } },
                  { dishName: { contains: search, mode: "insensitive" } },
                  {
                    user: {
                      OR: [
                        { firstName: { contains: search, mode: "insensitive" } },
                        { lastName: { contains: search, mode: "insensitive" } },
                        { email: { contains: search, mode: "insensitive" } },
                        { studentId: { contains: search, mode: "insensitive" } },
                      ],
                    },
                  },
                  {
                    restaurant: {
                      name: { contains: search, mode: "insensitive" },
                    },
                  },
                ],
              }
            : {},
        ],
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            studentId: true,
            avatarUrl: true,
          },
        },
        restaurant: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Counts
    const allCount = reviews.length;
    const pendingCount = reviews.filter((r) => r.status === "PENDING").length;
    const approvedCount = reviews.filter((r) => r.status === "APPROVED").length;
    const rejectedCount = reviews.filter((r) => r.status === "REJECTED").length;

    return NextResponse.json({
      success: true,
      reviews,
      stats: {
        total: allCount,
        pending: pendingCount,
        approved: approvedCount,
        rejected: rejectedCount,
      },
    });
  } catch (error) {
    console.error("Reviews API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch reviews." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getAuthSession();
    if (!session || !["admin", "vendor"].includes(session.role)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized access." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { reviewId, status } = body;

    if (!reviewId || !status) {
      return NextResponse.json(
        { success: false, error: "Review ID and status are required." },
        { status: 400 }
      );
    }

    const updated = await prisma.review.update({
      where: { id: reviewId },
      data: { status },
      include: {
        restaurant: true,
        user: true,
      },
    });

    // If approved or rejected, recalculate restaurant rating
    if (updated.restaurantId) {
      const approvedReviews = await prisma.review.findMany({
        where: {
          restaurantId: updated.restaurantId,
          status: "APPROVED",
        },
        select: { rating: true },
      });

      if (approvedReviews.length > 0) {
        const avgRating =
          approvedReviews.reduce((sum, r) => sum + r.rating, 0) / approvedReviews.length;
        await prisma.restaurant.update({
          where: { id: updated.restaurantId },
          data: {
            rating: parseFloat(avgRating.toFixed(1)),
            reviewCount: approvedReviews.length,
          },
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: `Review marked as ${status.toLowerCase()}`,
      review: updated,
    });
  } catch (error) {
    console.error("Review PATCH error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update review status." },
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
      return NextResponse.json(
        { success: false, error: "Review ID is required." },
        { status: 400 }
      );
    }

    const review = await prisma.review.findUnique({
      where: { id },
      select: { restaurantId: true },
    });

    await prisma.review.delete({
      where: { id },
    });

    // Recalculate rating if review was approved
    if (review?.restaurantId) {
      const approvedReviews = await prisma.review.findMany({
        where: {
          restaurantId: review.restaurantId,
          status: "APPROVED",
        },
        select: { rating: true },
      });

      const avgRating =
        approvedReviews.length > 0
          ? approvedReviews.reduce((sum, r) => sum + r.rating, 0) / approvedReviews.length
          : 4.8;

      await prisma.restaurant.update({
        where: { id: review.restaurantId },
        data: {
          rating: parseFloat(avgRating.toFixed(1)),
          reviewCount: approvedReviews.length,
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: "Review deleted successfully",
    });
  } catch (error) {
    console.error("Delete review error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete review." },
      { status: 500 }
    );
  }
}
