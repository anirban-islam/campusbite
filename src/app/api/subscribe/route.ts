import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { success: false, error: "A valid email address is required." },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Upsert or check existing
    const existing = await prisma.subscriber.findUnique({
      where: { email: normalizedEmail },
    });

    if (existing) {
      if (!existing.isActive) {
        await prisma.subscriber.update({
          where: { id: existing.id },
          data: { isActive: true },
        });
      }
      return NextResponse.json({
        success: true,
        message: "You are already subscribed to CampusBite perks!",
      });
    }

    const subscriber = await prisma.subscriber.create({
      data: {
        email: normalizedEmail,
        isActive: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Subscribed successfully! Welcome to campus dining perks.",
      subscriber,
    });
  } catch (error: any) {
    console.error("Subscribe API error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to process subscription." },
      { status: 500 }
    );
  }
}
