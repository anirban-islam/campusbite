import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const session = await getAuthSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Admin privileges required." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim().toLowerCase();

    const subscribers = await prisma.subscriber.findMany({
      where: search
        ? {
            email: { contains: search, mode: "insensitive" },
          }
        : {},
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      subscribers,
      count: subscribers.length,
    });
  } catch (error) {
    console.error("Admin subscribers API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch subscribers." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getAuthSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Admin privileges required." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { email } = body;

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { success: false, error: "Valid email address is required" },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existing = await prisma.subscriber.findUnique({
      where: { email: normalizedEmail },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: "This email is already on the subscriber list." },
        { status: 409 }
      );
    }

    const subscriber = await prisma.subscriber.create({
      data: {
        email: normalizedEmail,
        isActive: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Subscriber added successfully.",
      subscriber,
    });
  } catch (error: any) {
    console.error("Create subscriber error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to add subscriber." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getAuthSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Admin privileges required." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { id, isActive } = body;

    if (!id || isActive === undefined) {
      return NextResponse.json(
        { success: false, error: "Subscriber ID and isActive state are required." },
        { status: 400 }
      );
    }

    const updated = await prisma.subscriber.update({
      where: { id },
      data: { isActive: !!isActive },
    });

    return NextResponse.json({
      success: true,
      message: `Subscriber marked as ${updated.isActive ? "Active" : "Unsubscribed"}.`,
      subscriber: updated,
    });
  } catch (error) {
    console.error("Update subscriber error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update subscriber." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getAuthSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Admin privileges required." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Subscriber ID is required" },
        { status: 400 }
      );
    }

    await prisma.subscriber.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Subscriber removed successfully.",
    });
  } catch (error) {
    console.error("Delete subscriber error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete subscriber." },
      { status: 500 }
    );
  }
}
