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

    const discounts = await prisma.discount.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      discounts,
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
    const { code, title, description, type, value, minOrder } = body;

    if (!code || !title || !value) {
      return NextResponse.json(
        { success: false, error: "Code, title, and value are required." },
        { status: 400 }
      );
    }

    const discount = await prisma.discount.create({
      data: {
        code: code.toUpperCase().trim(),
        title,
        description: description || null,
        type: type || "PERCENTAGE",
        value: parseFloat(value),
        minOrder: minOrder ? parseFloat(minOrder) : 0,
        isActive: true,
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
    const { id, code, title, description, type, value, minOrder, isActive } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: "Discount ID is required" }, { status: 400 });
    }

    const updated = await prisma.discount.update({
      where: { id },
      data: {
        ...(code ? { code: code.toUpperCase().trim() } : {}),
        ...(title ? { title } : {}),
        ...(description !== undefined ? { description } : {}),
        ...(type ? { type } : {}),
        ...(value ? { value: parseFloat(value) } : {}),
        ...(minOrder !== undefined ? { minOrder: parseFloat(minOrder) } : {}),
        ...(isActive !== undefined ? { isActive: !!isActive } : {}),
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
