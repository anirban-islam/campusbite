import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession, hashPassword } from "@/lib/auth";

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
 * Admin creates a new user (admin, vendor, customer/student, faculty, staff)
 */
export async function POST(request: Request) {
  try {
    const session = await getAuthSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Admin privileges required to create accounts." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      firstName,
      lastName,
      email,
      password,
      phoneNumber,
      affiliationType,
      studentId,
      employeeId,
      roleName = "customer",
    } = body;

    if (!firstName?.trim() || !lastName?.trim() || !email?.trim() || !password?.trim()) {
      return NextResponse.json(
        { success: false, error: "First name, last name, email, and password are required." },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();
    const cleanStudentId = studentId?.trim() || null;
    const cleanEmployeeId = employeeId?.trim() || null;
    const cleanPhone = phoneNumber?.trim() || null;

    // Check if user already exists with email, studentId, employeeId or phone
    const orConditions: any[] = [{ email: normalizedEmail }];
    if (cleanStudentId) orConditions.push({ studentId: cleanStudentId });
    if (cleanEmployeeId) orConditions.push({ employeeId: cleanEmployeeId });
    if (cleanPhone) orConditions.push({ phoneNumber: cleanPhone });

    const existing = await prisma.user.findFirst({
      where: {
        OR: orConditions,
      },
    });

    if (existing) {
      if (existing.email === normalizedEmail) {
        return NextResponse.json(
          { success: false, error: "A user with this email address already exists." },
          { status: 409 }
        );
      }
      if (cleanStudentId && existing.studentId === cleanStudentId) {
        return NextResponse.json(
          { success: false, error: `A user with Student ID "${cleanStudentId}" already exists.` },
          { status: 409 }
        );
      }
      if (cleanEmployeeId && existing.employeeId === cleanEmployeeId) {
        return NextResponse.json(
          { success: false, error: `A user with Employee ID "${cleanEmployeeId}" already exists.` },
          { status: 409 }
        );
      }
      if (cleanPhone && existing.phoneNumber === cleanPhone) {
        return NextResponse.json(
          { success: false, error: `A user with phone number "${cleanPhone}" already exists.` },
          { status: 409 }
        );
      }
    }

    const passwordHash = await hashPassword(password);

    // Map role
    const normalizedRole = (roleName || "customer").toLowerCase().trim();
    let role = await prisma.role.findUnique({
      where: { name: normalizedRole },
    });

    if (!role) {
      role = await prisma.role.create({
        data: { name: normalizedRole },
      });
    }

    const newUser = await prisma.user.create({
      data: {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: normalizedEmail,
        passwordHash,
        phoneNumber: cleanPhone,
        affiliationType: affiliationType && affiliationType !== "NONE" ? affiliationType : null,
        studentId: cleanStudentId,
        employeeId: cleanEmployeeId,
        roles: {
          create: {
            roleId: role.id,
          },
        },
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
        createdAt: true,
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
    });

    return NextResponse.json({
      success: true,
      message: `User ${newUser.firstName} ${newUser.lastName} created successfully.`,
      user: newUser,
    });
  } catch (error: any) {
    console.error("Failed to create user:", error);
    if (error.code === "P2002") {
      const field = error.meta?.target?.[0] || "field";
      return NextResponse.json(
        { success: false, error: `A user with this ${field} already exists.` },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create user." },
      { status: 500 }
    );
  }
}

/**
 * Update user details & roles (Admin or Vendor)
 */
export async function PATCH(request: Request) {
  try {
    const session = await getAuthSession();
    if (!session || !["admin", "vendor"].includes(session.role)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Admin or Vendor access required." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      userId,
      firstName,
      lastName,
      phoneNumber,
      affiliationType,
      studentId,
      employeeId,
      departmentId,
      roleName,
    } = body;

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "User ID is required" },
        { status: 400 }
      );
    }

    // Prepare update data
    const updateData: Record<string, any> = {};

    if (firstName?.trim()) updateData.firstName = firstName.trim();
    if (lastName?.trim()) updateData.lastName = lastName.trim();
    if (phoneNumber !== undefined) updateData.phoneNumber = phoneNumber?.trim() || null;

    if (affiliationType !== undefined) {
      updateData.affiliationType = affiliationType && affiliationType !== "NONE" ? affiliationType : null;
    }

    if (studentId !== undefined) {
      updateData.studentId = studentId?.trim() || null;
    }

    if (employeeId !== undefined) {
      updateData.employeeId = employeeId?.trim() || null;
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

    // Optionally update/assign role if admin
    if (roleName && session.role === "admin") {
      const normalizedRole = roleName.toLowerCase().trim();
      let targetRole = await prisma.role.findUnique({
        where: { name: normalizedRole },
      });
      if (!targetRole) {
        targetRole = await prisma.role.create({
          data: { name: normalizedRole },
        });
      }

      // Reset roles and set new primary role
      await prisma.userRole.deleteMany({
        where: { userId: updatedUser.id },
      });
      await prisma.userRole.create({
        data: {
          userId: updatedUser.id,
          roleId: targetRole.id,
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: `User updated successfully.`,
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        affiliationType: updatedUser.affiliationType,
        studentId: updatedUser.studentId,
        employeeId: updatedUser.employeeId,
      },
    });
  } catch (error) {
    console.error("Failed to update user:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update user profile." },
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
