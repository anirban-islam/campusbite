import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const session = await getAuthSession();
    if (!session || !["admin", "vendor"].includes(session.role)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Admin or Vendor access required." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim().toLowerCase();
    const affiliation = searchParams.get("affiliation");

    const users = await prisma.user.findMany({
      where: {
        AND: [
          search
            ? {
                OR: [
                  { firstName: { contains: search, mode: "insensitive" } },
                  { lastName: { contains: search, mode: "insensitive" } },
                  { email: { contains: search, mode: "insensitive" } },
                  { studentId: { contains: search, mode: "insensitive" } },
                  { employeeId: { contains: search, mode: "insensitive" } },
                ],
              }
            : {},
          affiliation && affiliation !== "ALL"
            ? { affiliationType: affiliation as any }
            : {},
        ],
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phoneNumber: true,
        affiliationType: true,
        studentId: true,
        employeeId: true,
        avatarUrl: true,
        createdAt: true,
        department: {
          select: {
            id: true,
            name: true,
          },
        },
        roles: {
          select: {
            role: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Compute stats
    const totalUsers = users.length;
    const studentCount = users.filter((u) => u.affiliationType === "STUDENT").length;
    const facultyCount = users.filter((u) => u.affiliationType === "FACULTY").length;
    const staffCount = users.filter((u) => u.affiliationType === "STAFF").length;
    const vendorCount = users.filter((u) =>
      u.roles.some((r) => r.role.name === "vendor")
    ).length;

    return NextResponse.json({
      success: true,
      users,
      stats: {
        totalUsers,
        studentCount,
        facultyCount,
        staffCount,
        vendorCount,
      },
    });
  } catch (error) {
    console.error("Failed to fetch admin users:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load users" },
      { status: 500 }
    );
  }
}

/**
 * Assign Staff affiliation / update user role
 * Accessible by Admin and Vendor
 */
export async function POST(request: Request) {
  try {
    const session = await getAuthSession();
    if (!session || !["admin", "vendor"].includes(session.role)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Admin or Vendor access required." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { userId, affiliationType, employeeId, departmentId, roleName } = body;

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "User ID is required" },
        { status: 400 }
      );
    }

    // Prepare update data
    const updateData: Record<string, any> = {};

    if (affiliationType) {
      updateData.affiliationType = affiliationType;
      if (affiliationType === "STAFF" && employeeId) {
        updateData.employeeId = employeeId.trim();
      }
    }

    if (departmentId !== undefined) {
      updateData.departmentId = departmentId || null;
    }

    // Perform user update
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      include: {
        department: true,
        roles: { include: { role: true } },
      },
    });

    // Optionally update/assign role (e.g. vendor or customer)
    if (roleName) {
      const targetRole = await prisma.role.findUnique({
        where: { name: roleName.toLowerCase() },
      });
      if (targetRole) {
        // Upsert user role
        await prisma.userRole.upsert({
          where: {
            userId_roleId: {
              userId: updatedUser.id,
              roleId: targetRole.id,
            },
          },
          update: {},
          create: {
            userId: updatedUser.id,
            roleId: targetRole.id,
          },
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: `User updated successfully. Affiliation: ${updatedUser.affiliationType}`,
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        affiliationType: updatedUser.affiliationType,
        employeeId: updatedUser.employeeId,
      },
    });
  } catch (error) {
    console.error("Failed to assign staff/update user:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update user affiliation." },
      { status: 500 }
    );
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
      return NextResponse.json({ success: false, error: "User ID is required" }, { status: 400 });
    }

    if (id === session.id) {
      return NextResponse.json({ success: false, error: "Cannot delete your own admin account" }, { status: 400 });
    }

    await prisma.user.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error("Delete user error:", error);
    return NextResponse.json({ success: false, error: "Failed to delete user." }, { status: 500 });
  }
}
