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

    const orders = await prisma.order.findMany({
      where: {
        AND: [
          status && status !== "ALL" ? { status: status as any } : {},
          restaurantId ? { restaurantId } : {},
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
          },
        },
        restaurant: {
          select: {
            id: true,
            name: true,
          },
        },
        items: {
          include: {
            meal: {
              select: {
                id: true,
                name: true,
                image: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const pendingCount = orders.filter((o) => o.status === "PENDING").length;
    const cookingCount = orders.filter((o) => o.status === "COOKING" || o.status === "CONFIRMED").length;
    const completedCount = orders.filter((o) => o.status === "DELIVERED").length;

    return NextResponse.json({
      success: true,
      orders,
      stats: {
        total: orders.length,
        pending: pendingCount,
        cooking: cookingCount,
        completed: completedCount,
      },
    });
  } catch (error) {
    console.error("Orders API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch orders." },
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
    const { orderId, status } = body;

    if (!orderId || !status) {
      return NextResponse.json(
        { success: false, error: "Order ID and status are required." },
        { status: 400 }
      );
    }

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: { status },
    });

    return NextResponse.json({
      success: true,
      message: "Order status updated successfully",
      order: updated,
    });
  } catch (error) {
    console.error("Order status update error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update order status." },
      { status: 500 }
    );
  }
}
