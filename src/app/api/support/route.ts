import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, studentId, category, subject, message } = body;

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return NextResponse.json(
        { success: false, error: "Name, email, and message are required." },
        { status: 400 }
      );
    }

    // Generate readable ticket number like TKT-2026-XXXX
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const ticketNumber = `TKT-${new Date().getFullYear()}-${randomSuffix}`;

    const ticket = await prisma.supportTicket.create({
      data: {
        ticketNumber,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        studentId: studentId?.trim() || null,
        category: category?.trim() || "General Inquiry",
        subject: subject?.trim() || category?.trim() || "Campus Dining Inquiry",
        message: message.trim(),
        status: "OPEN",
        priority: "MEDIUM",
      },
    });

    return NextResponse.json({
      success: true,
      message: "Support ticket created successfully. Our team will contact you.",
      ticket,
    });
  } catch (error) {
    console.error("Public support ticket POST error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to submit support request." },
      { status: 500 }
    );
  }
}
