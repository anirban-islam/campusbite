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
    const status = searchParams.get("status"); // "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED" | "ALL"
    const priority = searchParams.get("priority");
    const search = searchParams.get("search")?.trim().toLowerCase();

    const tickets = await prisma.supportTicket.findMany({
      where: {
        AND: [
          status && status !== "ALL" ? { status: status as any } : {},
          priority && priority !== "ALL" ? { priority: priority as any } : {},
          search
            ? {
                OR: [
                  { ticketNumber: { contains: search, mode: "insensitive" } },
                  { name: { contains: search, mode: "insensitive" } },
                  { email: { contains: search, mode: "insensitive" } },
                  { studentId: { contains: search, mode: "insensitive" } },
                  { subject: { contains: search, mode: "insensitive" } },
                  { message: { contains: search, mode: "insensitive" } },
                  { category: { contains: search, mode: "insensitive" } },
                ],
              }
            : {},
        ],
      },
      orderBy: { createdAt: "desc" },
    });

    const openCount = tickets.filter((t) => t.status === "OPEN").length;
    const inProgressCount = tickets.filter((t) => t.status === "IN_PROGRESS").length;
    const resolvedCount = tickets.filter((t) => t.status === "RESOLVED").length;
    const closedCount = tickets.filter((t) => t.status === "CLOSED").length;

    return NextResponse.json({
      success: true,
      tickets,
      stats: {
        total: tickets.length,
        open: openCount,
        inProgress: inProgressCount,
        resolved: resolvedCount,
        closed: closedCount,
      },
    });
  } catch (error) {
    console.error("Admin support GET error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch support tickets." },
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
    const { ticketId, status, priority, reply } = body;

    if (!ticketId) {
      return NextResponse.json(
        { success: false, error: "Ticket ID is required." },
        { status: 400 }
      );
    }

    const data: any = {};
    if (status) {
      data.status = status;
      if (status === "RESOLVED" || status === "CLOSED") {
        data.resolvedAt = new Date();
      }
    }
    if (priority) data.priority = priority;
    if (reply !== undefined) data.reply = reply ? reply.trim() : null;

    const updated = await prisma.supportTicket.update({
      where: { id: ticketId },
      data,
    });

    return NextResponse.json({
      success: true,
      message: "Ticket updated successfully",
      ticket: updated,
    });
  } catch (error) {
    console.error("Admin support PATCH error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update support ticket." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getAuthSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json(
        { success: false, error: "Admin privilege required to delete tickets." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Ticket ID is required." },
        { status: 400 }
      );
    }

    await prisma.supportTicket.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Support ticket deleted permanently",
    });
  } catch (error) {
    console.error("Admin support DELETE error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete ticket." },
      { status: 500 }
    );
  }
}
