import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getAuthSession();
    if (!session || !["admin", "vendor"].includes(session.role)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized access." },
        { status: 403 }
      );
    }

    // Run parallel counts for fast response
    const [
      totalMeals,
      totalOrders,
      deliveredOrders,
      cancelledOrders,
      pendingOrders,
      cookingOrders,
      activeVendors,
      totalUsers,
      recentOrders,
      allOrdersWithTotal,
      adminRolesCount,
      vendorRolesCount,
      staffUsers,
    ] = await Promise.all([
      prisma.meal.count(),
      prisma.order.count(),
      prisma.order.count({ where: { status: "DELIVERED" } }),
      prisma.order.count({ where: { status: "CANCELLED" } }),
      prisma.order.count({ where: { status: "PENDING" } }),
      prisma.order.count({ where: { status: "COOKING" } }),
      prisma.restaurant.count({ where: { isOpen: true } }),
      prisma.user.count(),
      prisma.order.findMany({
        take: 8,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true,
              affiliationType: true,
            },
          },
          restaurant: {
            select: {
              name: true,
            },
          },
          items: {
            include: {
              meal: {
                select: {
                  name: true,
                },
              },
            },
          },
        },
      }),
      prisma.order.findMany({
        where: { status: { not: "CANCELLED" } },
        select: { total: true },
      }),
      prisma.userRole.count({
        where: { role: { name: "admin" } },
      }),
      prisma.userRole.count({
        where: { role: { name: "vendor" } },
      }),
      prisma.user.findMany({
        where: {
          OR: [
            { roles: { some: { role: { name: { in: ["admin", "vendor"] } } } } },
            { affiliationType: "STAFF" },
          ],
        },
        take: 6,
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          affiliationType: true,
          roles: {
            include: {
              role: true,
            },
          },
        },
      }),
    ]);

    // Calculate total revenue
    const rawRevenue = allOrdersWithTotal.reduce(
      (sum, ord) => sum + (ord.total || 0),
      0
    );
    const paidRevenue = `৳${rawRevenue.toLocaleString("en-BD", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

    const customerCount = Math.max(0, totalUsers - (adminRolesCount + vendorRolesCount));

    // Format recent orders for Live Kitchen Queue
    const formattedQueue = recentOrders.map((ord) => {
      const itemsSummary =
        ord.items.length > 0
          ? ord.items.map((i) => `${i.meal?.name || "Dish"} (x${i.quantity})`).join(", ")
          : "Chef Special Combo";

      const timeDiffMinutes = Math.floor(
        (Date.now() - new Date(ord.createdAt).getTime()) / (1000 * 60)
      );
      const orderTime =
        timeDiffMinutes < 1
          ? "Just now"
          : timeDiffMinutes < 60
          ? `${timeDiffMinutes}m ago`
          : `${Math.floor(timeDiffMinutes / 60)}h ago`;

      const deliveryLocation = ord.deliveryDorm
        ? `${ord.deliveryDorm}${ord.deliveryRoom ? `, Room ${ord.deliveryRoom}` : ""}`
        : "Campus Dining Hall Pickup";

      return {
        id: ord.orderNumber || ord.id.slice(0, 8),
        customer: `${ord.user.firstName} ${ord.user.lastName}`,
        customerAffiliation: ord.user.affiliationType || "STUDENT",
        items: itemsSummary,
        station: ord.restaurant?.name || "Central Campus Dining",
        deliveryLocation,
        amount: `৳${ord.total.toFixed(2)}`,
        status:
          ord.status === "PENDING"
            ? "Order Placed"
            : ord.status === "COOKING"
            ? "In Kitchen"
            : ord.status === "READY_FOR_PICKUP"
            ? "Ready for Pickup"
            : ord.status === "OUT_FOR_DELIVERY"
            ? "Courier Dispatched"
            : ord.status === "DELIVERED"
            ? "Delivered"
            : "Cancelled",
        orderTime,
      };
    });

    return NextResponse.json({
      success: true,
      metrics: {
        totalItems: totalMeals,
        totalOrders,
        deliveredOrders,
        cancelledOrders,
        pendingOrders,
        cookingOrders,
        paidRevenue,
        activeVendors,
        totalUsers,
      },
      roleBreakdown: {
        admins: adminRolesCount,
        vendors: vendorRolesCount,
        customers: customerCount,
        total: totalUsers,
      },
      staffUsers: staffUsers.map((u) => ({
        id: u.id,
        name: `${u.firstName} ${u.lastName}`,
        email: u.email,
        role: u.roles.map((r) => r.role.name).join(", ") || u.affiliationType || "STAFF",
        status: "Active",
      })),
      kitchenQueue: formattedQueue,
    });
  } catch (error) {
    console.error("Dashboard metrics error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load dashboard metrics." },
      { status: 500 }
    );
  }
}
