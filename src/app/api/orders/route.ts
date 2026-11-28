import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const session = await getAuthSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Please sign in to place an order." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { items, fulfillment, deliveryDorm, deliveryRoom, notes, couponCode } = body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, error: "Cart is empty. Please select food items." },
        { status: 400 }
      );
    }

    // Verify items and fetch fresh meal prices from DB
    const mealIds = items.map((i: any) => i.id);
    const dbMeals = await prisma.meal.findMany({
      where: { id: { in: mealIds } },
      include: {
        restaurant: true,
      },
    });

    if (dbMeals.length === 0) {
      return NextResponse.json(
        { success: false, error: "Selected meals could not be found." },
        { status: 400 }
      );
    }

    // Primary restaurant from first meal (or restaurant with highest order proportion)
    const primaryRestaurantId = dbMeals[0].restaurantId;

    // Calculate subtotal from database prices
    let subtotal = 0;
    const orderItemsData = items.map((cartItem: any) => {
      const dbMeal = dbMeals.find((m) => m.id === cartItem.id);
      const price = dbMeal ? dbMeal.price : cartItem.price;
      const quantity = Math.max(1, cartItem.quantity || 1);
      subtotal += price * quantity;
      return {
        mealId: cartItem.id,
        quantity,
        price,
      };
    });

    // Check Coupon / Discount if applied
    let discountAmount = 0;
    if (couponCode && typeof couponCode === "string") {
      const discount = await prisma.discount.findUnique({
        where: { code: couponCode.trim().toUpperCase() },
      });

      if (discount && discount.isActive) {
        if (!discount.minOrder || subtotal >= discount.minOrder) {
          if (discount.type === "PERCENTAGE") {
            const calculated = (subtotal * discount.value) / 100;
            discountAmount = discount.maxDiscount
              ? Math.min(calculated, discount.maxDiscount)
              : calculated;
          } else {
            discountAmount = discount.value;
          }
        }
      }
    }

    const deliveryFee = 0; // Free campus dorm delivery
    const total = Math.max(0, subtotal - discountAmount + deliveryFee);

    // Generate unique order number (e.g. ORD-9418)
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `ORD-${randomSuffix}`;

    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId: session.id,
        restaurantId: primaryRestaurantId,
        status: "PENDING",
        fulfillment: fulfillment === "PICKUP" ? "PICKUP" : "DELIVERY",
        deliveryDorm: deliveryDorm?.trim() || "West Residence Hall",
        deliveryRoom: deliveryRoom?.trim() || "Room 304",
        subtotal: parseFloat(subtotal.toFixed(2)),
        discount: parseFloat(discountAmount.toFixed(2)),
        deliveryFee,
        total: parseFloat(total.toFixed(2)),
        notes: notes?.trim() || null,
        items: {
          create: orderItemsData,
        },
      },
      include: {
        restaurant: {
          select: { name: true, address: true },
        },
        items: {
          include: {
            meal: {
              select: { name: true, image: true },
            },
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: `Order #${order.orderNumber} placed successfully!`,
      order,
    });
  } catch (error) {
    console.error("Order creation API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to place order. Please try again." },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const session = await getAuthSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized." },
        { status: 401 }
      );
    }

    const orders = await prisma.order.findMany({
      where: { userId: session.id },
      include: {
        restaurant: {
          select: { name: true, address: true },
        },
        items: {
          include: {
            meal: {
              select: { name: true, image: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      orders,
    });
  } catch (error) {
    console.error("Student orders GET error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch orders." },
      { status: 500 }
    );
  }
}
