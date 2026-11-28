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

    // If session is vendor and owns specific restaurants, limit to their restaurant unless admin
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

    const orders = await prisma.order.findMany({
      where: {
        AND: [
          status && status !== "ALL" ? { status: status as any } : {},
          restaurantId && restaurantId !== "ALL" ? { restaurantId } : {},
          vendorFilter,
          search
            ? {
                OR: [
                  { orderNumber: { contains: search, mode: "insensitive" } },
                  { deliveryDorm: { contains: search, mode: "insensitive" } },
                  { deliveryRoom: { contains: search, mode: "insensitive" } },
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
            phoneNumber: true,
            affiliationType: true,
          },
        },
        restaurant: {
          select: {
            id: true,
            name: true,
            address: true,
          },
        },
        items: {
          include: {
            meal: {
              select: {
                id: true,
                name: true,
                image: true,
                price: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Compute stats
    const allCount = orders.length;
    const pendingCount = orders.filter((o) => o.status === "PENDING").length;
    const confirmedCount = orders.filter((o) => o.status === "CONFIRMED").length;
    const cookingCount = orders.filter((o) => o.status === "COOKING").length;
    const outCount = orders.filter((o) => o.status === "OUT_FOR_DELIVERY" || o.status === "READY_FOR_PICKUP").length;
    const deliveredCount = orders.filter((o) => o.status === "DELIVERED").length;
    const cancelledCount = orders.filter((o) => o.status === "CANCELLED").length;

    return NextResponse.json({
      success: true,
      orders,
      stats: {
        total: allCount,
        pending: pendingCount,
        confirmed: confirmedCount,
        cooking: cookingCount,
        outForDelivery: outCount,
        delivered: deliveredCount,
        cancelled: cancelledCount,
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
    const { orderId, status, notes } = body;

    if (!orderId || !status) {
      return NextResponse.json(
        { success: false, error: "Order ID and status are required." },
        { status: 400 }
      );
    }

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: {
        status,
        ...(notes !== undefined ? { notes } : {}),
      },
      include: {
        user: true,
        restaurant: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Order status updated to ${status}`,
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

export async function DELETE(request: Request) {
  try {
    const session = await getAuthSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json(
        { success: false, error: "Only administrators can delete orders." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Order ID is required." },
        { status: 400 }
      );
    }

    await prisma.order.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Order record deleted successfully",
    });
  } catch (error) {
    console.error("Delete order error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete order record." },
      { status: 500 }
    );
  }
}
