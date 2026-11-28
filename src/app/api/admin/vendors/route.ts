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

    // If session is vendor, filter to their owned restaurant or all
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
      currentUserRole: session.role,
    });
  } catch (error) {
    console.error("Vendors API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch vendors." },
      { status: 500 }
    );
  }
}

/**
 * Create a new vendor station
 * If created by a Vendor: defaults to isOpen: false (Pending Admin Approval)
 * If created by an Admin: can be immediately active or pending
 */
export async function POST(request: Request) {
  try {
    const session = await getAuthSession();
    if (!session || !["admin", "vendor"].includes(session.role)) {
      return NextResponse.json(
        { success: false, error: "Admin or Vendor access required." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      name,
      address,
      description,
      category,
      minOrder,
      deliveryFee,
      cover,
      featuredBadge,
      isOpen,
    } = body;

    if (!name || !address) {
      return NextResponse.json(
        { success: false, error: "Name and address are required" },
        { status: 400 }
      );
    }

    const slug =
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") +
      "-" +
      Math.floor(Math.random() * 1000);

    // If creator is admin: respect isOpen selection (default true)
    // If creator is vendor: MUST default to isOpen: false (Pending Admin Approval)
    const approvedStatus = session.role === "admin" ? (isOpen !== undefined ? !!isOpen : true) : false;

    const restaurant = await prisma.restaurant.create({
      data: {
        name,
        slug,
        address,
        description: description || null,
        category: category || "Dining Halls",
        minOrder: minOrder ? parseInt(minOrder) : 80,
        deliveryFee: deliveryFee || "Free Dorm Delivery",
        cover:
          cover ||
          "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=800&auto=format&fit=crop",
        featuredBadge: featuredBadge || null,
        isOpen: approvedStatus,
        ownerId: session.id,
      },
    });

    const statusMessage = approvedStatus
      ? "Vendor station created and live on campus"
      : "Vendor registration submitted. Station is pending Admin approval to go live.";

    return NextResponse.json({
      success: true,
      message: statusMessage,
      restaurant,
      isApproved: approvedStatus,
    });
  } catch (error) {
    console.error("Create vendor error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create vendor." },
      { status: 500 }
    );
  }
}

/**
 * Update vendor or Approve/Decline Station
 * Only Admin can change the 'isOpen' approval status
 */
export async function PUT(request: Request) {
  try {
    const session = await getAuthSession();
    if (!session || !["admin", "vendor"].includes(session.role)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized access." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      id,
      name,
      address,
      description,
      category,
      minOrder,
      deliveryFee,
      cover,
      featuredBadge,
      isOpen,
    } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Vendor ID is required" },
        { status: 400 }
      );
    }

    // Prepare update data
    const updateData: Record<string, any> = {};

    if (name) updateData.name = name;
    if (address) updateData.address = address;
    if (description !== undefined) updateData.description = description;
    if (category) updateData.category = category;
    if (minOrder !== undefined) updateData.minOrder = parseInt(minOrder);
    if (deliveryFee !== undefined) updateData.deliveryFee = deliveryFee;
    if (cover) updateData.cover = cover;
    if (featuredBadge !== undefined) updateData.featuredBadge = featuredBadge;

    // Only Admin can approve / activate / deactivate vendor station
    if (isOpen !== undefined) {
      if (session.role === "admin") {
        updateData.isOpen = !!isOpen;
      }
    }

    const updated = await prisma.restaurant.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      message:
        isOpen !== undefined && session.role === "admin"
          ? `Vendor station status set to ${updated.isOpen ? "Approved & Live" : "Pending Approval"}`
          : "Vendor details updated successfully",
      restaurant: updated,
    });
  } catch (error) {
    console.error("Update vendor error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update vendor." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getAuthSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json(
        { success: false, error: "Admin access required." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Vendor ID is required" },
        { status: 400 }
      );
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
    return NextResponse.json(
      { success: false, error: "Failed to delete vendor." },
      { status: 500 }
    );
  }
}
