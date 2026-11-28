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

    const restaurants = await prisma.restaurant.findMany({
      where: search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { address: { contains: search, mode: "insensitive" } },
              { category: { contains: search, mode: "insensitive" } },
            ],
          }
        : {},
      include: {
        owner: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        _count: {
          select: {
            meals: true,
            orders: true,
            reviews: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      restaurants,
    });
  } catch (error) {
    console.error("Vendors API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch vendors." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getAuthSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ success: false, error: "Admin access required." }, { status: 403 });
    }

    const body = await request.json();
    const { name, address, description, category, minOrder, deliveryFee, cover, featuredBadge } = body;

    if (!name || !address) {
      return NextResponse.json({ success: false, error: "Name and address are required" }, { status: 400 });
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + Math.floor(Math.random() * 1000);

    const restaurant = await prisma.restaurant.create({
      data: {
        name,
        slug,
        address,
        description: description || null,
        category: category || "Dining Halls",
        minOrder: minOrder ? parseInt(minOrder) : 80,
        deliveryFee: deliveryFee || "Free Dorm Delivery",
        cover: cover || "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=800&auto=format&fit=crop",
        featuredBadge: featuredBadge || null,
        isOpen: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Vendor created successfully",
      restaurant,
    });
  } catch (error) {
    console.error("Create vendor error:", error);
    return NextResponse.json({ success: false, error: "Failed to create vendor." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getAuthSession();
    if (!session || !["admin", "vendor"].includes(session.role)) {
      return NextResponse.json({ success: false, error: "Unauthorized access." }, { status: 403 });
    }

    const body = await request.json();
    const { id, name, address, description, category, minOrder, deliveryFee, cover, featuredBadge, isOpen } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: "Vendor ID is required" }, { status: 400 });
    }

    const updated = await prisma.restaurant.update({
      where: { id },
      data: {
        ...(name ? { name } : {}),
        ...(address ? { address } : {}),
        ...(description !== undefined ? { description } : {}),
        ...(category ? { category } : {}),
        ...(minOrder !== undefined ? { minOrder: parseInt(minOrder) } : {}),
        ...(deliveryFee !== undefined ? { deliveryFee } : {}),
        ...(cover ? { cover } : {}),
        ...(featuredBadge !== undefined ? { featuredBadge } : {}),
        ...(isOpen !== undefined ? { isOpen: !!isOpen } : {}),
      },
    });

    return NextResponse.json({
      success: true,
      message: "Vendor updated successfully",
      restaurant: updated,
    });
  } catch (error) {
    console.error("Update vendor error:", error);
    return NextResponse.json({ success: false, error: "Failed to update vendor." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getAuthSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ success: false, error: "Admin access required." }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, error: "Vendor ID is required" }, { status: 400 });
    }

    await prisma.restaurant.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Vendor deleted successfully",
    });
  } catch (error) {
    console.error("Delete vendor error:", error);
    return NextResponse.json({ success: false, error: "Failed to delete vendor." }, { status: 500 });
  }
}
