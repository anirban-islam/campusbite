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
    const status = searchParams.get("status"); // "active" | "inactive" | "all"

    const discounts = await prisma.discount.findMany({
      where: {
        AND: [
          status === "active" ? { isActive: true } : status === "inactive" ? { isActive: false } : {},
          search
            ? {
                OR: [
                  { code: { contains: search, mode: "insensitive" } },
                  { title: { contains: search, mode: "insensitive" } },
                  { description: { contains: search, mode: "insensitive" } },
                ],
              }
            : {},
        ],
      },
      orderBy: { createdAt: "desc" },
    });

    const activeCount = discounts.filter((d) => d.isActive).length;
    const inactiveCount = discounts.filter((d) => !d.isActive).length;

    return NextResponse.json({
      success: true,
      discounts,
      stats: {
        total: discounts.length,
        active: activeCount,
        inactive: inactiveCount,
      },
    });
  } catch (error) {
    console.error("Discounts API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch discounts." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getAuthSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json(
        { success: false, error: "Admin privilege required." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { code, title, description, type, value, minOrder, maxDiscount, expiresAt } = body;

    if (!code || !title || value === undefined || value === "") {
      return NextResponse.json(
        { success: false, error: "Promo code, title, and discount value are required." },
        { status: 400 }
      );
    }

    const normalizedCode = code.toUpperCase().trim();

    // Check existing
    const existing = await prisma.discount.findUnique({
      where: { code: normalizedCode },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: `Discount coupon with code "${normalizedCode}" already exists.` },
        { status: 400 }
      );
    }

    const discount = await prisma.discount.create({
      data: {
        code: normalizedCode,
        title: title.trim(),
        description: description?.trim() || null,
        type: type || "PERCENTAGE",
        value: parseFloat(value),
        minOrder: minOrder ? parseFloat(minOrder) : 0,
        maxDiscount: maxDiscount ? parseFloat(maxDiscount) : null,
        isActive: true,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Discount coupon created successfully",
      discount,
    });
  } catch (error) {
    console.error("Create discount error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create discount code." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getAuthSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ success: false, error: "Admin access required." }, { status: 403 });
    }

    const body = await request.json();
    const { id, code, title, description, type, value, minOrder, maxDiscount, isActive, expiresAt } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: "Discount ID is required" }, { status: 400 });
    }

    const updated = await prisma.discount.update({
      where: { id },
      data: {
        ...(code ? { code: code.toUpperCase().trim() } : {}),
        ...(title ? { title: title.trim() } : {}),
        ...(description !== undefined ? { description: description?.trim() || null } : {}),
        ...(type ? { type } : {}),
        ...(value !== undefined ? { value: parseFloat(value) } : {}),
        ...(minOrder !== undefined ? { minOrder: parseFloat(minOrder) } : {}),
        ...(maxDiscount !== undefined ? { maxDiscount: maxDiscount ? parseFloat(maxDiscount) : null } : {}),
        ...(isActive !== undefined ? { isActive: !!isActive } : {}),
        ...(expiresAt !== undefined ? { expiresAt: expiresAt ? new Date(expiresAt) : null } : {}),
      },
    });

    return NextResponse.json({
      success: true,
      message: "Discount updated successfully",
      discount: updated,
    });
  } catch (error) {
    console.error("Update discount error:", error);
    return NextResponse.json({ success: false, error: "Failed to update discount." }, { status: 500 });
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
      return NextResponse.json({ success: false, error: "Discount ID is required" }, { status: 400 });
    }

    await prisma.discount.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Discount code deleted successfully",
    });
  } catch (error) {
    console.error("Delete discount error:", error);
    return NextResponse.json({ success: false, error: "Failed to delete discount." }, { status: 500 });
  }
}
