"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Users,
  Search,
  Mail,
  GraduationCap,
  Store,
  Shield,
  Trash2,
  Edit,
  Clock,
  X,
  Plus,
  Download,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Phone,
  Briefcase,
} from "@/lib/icons";
import { toast } from "@/components/ui";
import { cn } from "@/lib/utils";
import { Modal, ConfirmDeleteModal } from "@/components/ui/Modal";

interface UsersViewProps {
  userType?: string; // "users-all" | "users-students" | "users-faculty" | "users-staff" | "users-vendors" | "users"
}

export function DashboardUsersView({ userType = "users-all" }: UsersViewProps) {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("ALL");
  const [affiliationFilterState, setAffiliationFilterState] = useState<string>("ALL");

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Create Form State
  const [createForm, setCreateForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phoneNumber: "",
    roleName: "customer",
    affiliationType: "STUDENT",
    studentId: "",
    employeeId: "",
  });

  // Edit Form State
  const [editForm, setEditForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    roleName: "customer",
    affiliationType: "STUDENT",
    studentId: "",
    employeeId: "",
  });

  // Sync affiliation from parent sidebar sub-item if provided
  useEffect(() => {
    if (userType === "users-students") {
      setAffiliationFilterState("STUDENT");
      setRoleFilter("ALL");
    } else if (userType === "users-faculty") {
      setAffiliationFilterState("FACULTY");
      setRoleFilter("ALL");
    } else if (userType === "users-staff") {
      setAffiliationFilterState("STAFF");
      setRoleFilter("ALL");
    } else if (userType === "users-vendors") {
      setAffiliationFilterState("ALL");
      setRoleFilter("vendor");
    } else {
      setAffiliationFilterState("ALL");
      setRoleFilter("ALL");
    }
    setCurrentPage(1);
  }, [userType]);

  const loadUsers = () => {
    setLoading(true);
    fetch(`/api/admin/users`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.users) {
          setUsers(data.users);
        }
      })
      .catch(() => {
        toast.error("Failed to load users list");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // Filter & Search Logic
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        u.firstName?.toLowerCase().includes(q) ||
        u.lastName?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.studentId?.toLowerCase().includes(q) ||
        u.employeeId?.toLowerCase().includes(q) ||
        u.phoneNumber?.toLowerCase().includes(q);

      const matchesAffiliation =
        affiliationFilterState === "ALL" ||
        u.affiliationType === affiliationFilterState;

      const userRoles = (u.roles || []).map((r: any) => r.role?.name?.toLowerCase());
      const matchesRole =
        roleFilter === "ALL" ||
        userRoles.includes(roleFilter.toLowerCase());

      return matchesSearch && matchesAffiliation && matchesRole;
    });
  }, [users, searchQuery, affiliationFilterState, roleFilter]);

  // Pagination calculation
  const totalItems = filteredUsers.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [filteredUsers, currentPage, pageSize]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const handleOpenCreate = () => {
    setCreateForm({
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      phoneNumber: "",
      roleName: userType === "users-vendors" ? "vendor" : "customer",
      affiliationType:
        userType === "users-students"
          ? "STUDENT"
          : userType === "users-faculty"
          ? "FACULTY"
          : userType === "users-staff"
          ? "STAFF"
          : "STUDENT",
      studentId: "",
      employeeId: "",
    });
    setIsCreateModalOpen(true);
  };

  const handleOpenEdit = (u: any) => {
    setSelectedUser(u);
    const primaryRole = u.roles?.[0]?.role?.name || "customer";
    setEditForm({
      firstName: u.firstName || "",
      lastName: u.lastName || "",
      email: u.email || "",
      phoneNumber: u.phoneNumber || "",
      roleName: primaryRole,
      affiliationType: u.affiliationType || "STUDENT",
      studentId: u.studentId || "",
      employeeId: u.employeeId || "",
    });
    setIsEditModalOpen(true);
  };

  const handleOpenDelete = (u: any) => {
    setSelectedUser(u);
    setIsDeleteModalOpen(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.firstName || !createForm.lastName || !createForm.email || !createForm.password) {
      toast.error("Please fill in first name, last name, email, and password.");
      return;
    }

    try {
      setActionLoading(true);
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(createForm),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(data.message || "User created successfully!");
        setIsCreateModalOpen(false);
        loadUsers();
      } else {
        toast.error(data.error || "Failed to create user");
      }
    } catch {
      toast.error("Error creating user account");
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    try {
      setActionLoading(true);
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: selectedUser.id,
          firstName: editForm.firstName,
          lastName: editForm.lastName,
          phoneNumber: editForm.phoneNumber,
          affiliationType: editForm.affiliationType,
          studentId: editForm.studentId,
          employeeId: editForm.employeeId,
          roleName: editForm.roleName,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success("User profile updated successfully");
        setIsEditModalOpen(false);
        loadUsers();
      } else {
        toast.error(data.error || "Failed to update user profile");
      }
    } catch {
      toast.error("Error updating user");
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!selectedUser) return;
    try {
      setActionLoading(true);
      const res = await fetch(`/api/admin/users?id=${selectedUser.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(`User "${selectedUser.firstName} ${selectedUser.lastName}" removed`);
        setIsDeleteModalOpen(false);
        setUsers((prev) => prev.filter((u) => u.id !== selectedUser.id));
      } else {
        toast.error(data.error || "Failed to delete user");
      }
    } catch {
      toast.error("Error deleting user");
    } finally {
      setActionLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (filteredUsers.length === 0) {
      toast.error("No user records to export");
      return;
    }

    const headers = ["ID", "First Name", "Last Name", "Email", "Phone", "Affiliation", "Campus ID", "Roles", "Created At"];
    const rows = filteredUsers.map((u) => [
      u.id,
      `"${u.firstName || ""}"`,
      `"${u.lastName || ""}"`,
      `"${u.email || ""}"`,
      `"${u.phoneNumber || ""}"`,
      `"${u.affiliationType || "GENERAL"}"`,
      `"${u.studentId || u.employeeId || ""}"`,
      `"${(u.roles || []).map((r: any) => r.role?.name).join(", ")}"`,
      `"${new Date(u.createdAt).toISOString()}"`,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `campusbite-users-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Exported ${filteredUsers.length} user records to CSV`);
  };

  // Color combination: terracotta (#c34e31) + warm amber (#e5732f) + emerald + rounded-sm
  const getRoleBadge = (roleName: string) => {
    const r = roleName.toLowerCase();
    if (r === "admin") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-sm font-semibold bg-[#c34e31]/10 text-[#c34e31] border border-[#c34e31]/20">
          <Shield size={14} /> Admin
        </span>
      );
    }
    if (r === "vendor") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-sm font-semibold bg-[#e5732f]/10 text-[#e5732f] border border-[#e5732f]/20">
          <Store size={14} /> Vendor
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-sm font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
        <Users size={14} /> Customer
      </span>
    );
  };

  const getAffiliationBadge = (type: string | null) => {
    switch (type) {
      case "STUDENT":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-sm font-medium bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20">
            <GraduationCap size={14} /> Student
          </span>
        );
      case "FACULTY":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-sm font-medium bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border border-indigo-500/20">
            <Briefcase size={14} /> Faculty
          </span>
        );
      case "STAFF":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-sm font-medium bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/20">
            <Shield size={14} /> Staff
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-sm font-medium bg-muted text-muted-foreground border border-border/40">
            General
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* =========================================================================
          TOP BAR & HEADER
          ========================================================================= */}
      <div className="bg-card rounded-sm p-6 border border-border/40 shadow-xs space-y-5">
        {/* Title & Primary Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-sm bg-[#c34e31]/10 text-[#c34e31] flex items-center justify-center shrink-0">
                <Users size={22} />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground">
                  {userType === "users-students"
                    ? "Registered Students"
                    : userType === "users-faculty"
                    ? "Campus Faculty"
                    : userType === "users-staff"
                    ? "Administrative Staff"
                    : userType === "users-vendors"
                    ? "Dining Vendors"
                    : "Campus Users & Members"}
                </h2>
                <p className="text-base text-muted-foreground mt-0.5">
                  University account directory, role governance, and verified campus credentials.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-base font-medium text-foreground bg-muted hover:bg-muted/80 rounded-sm transition-colors cursor-pointer border border-border/40"
              title="Export visible records to CSV spreadsheet"
            >
              <Download size={16} className="text-muted-foreground" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-base font-medium text-white bg-[#c34e31] hover:bg-[#c34e31]/90 rounded-sm transition-colors cursor-pointer shadow-xs"
            >
              <Plus size={18} />
              <span>Add Member</span>
            </button>
          </div>
        </div>

        {/* Dynamic Filters & Search Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 pt-3 border-t border-border/30">
          {/* Search Input */}
          <div className="sm:col-span-6 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by name, campus ID, phone, or university email..."
              className="w-full pl-10 pr-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none focus:ring-2 focus:ring-[#c34e31]/30 border border-border/40 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-0.5"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Affiliation Filter Dropdown */}
          <div className="sm:col-span-3">
            <div className="relative">
              <select
                value={affiliationFilterState}
                onChange={(e) => {
                  setAffiliationFilterState(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-3.5 py-2.5 text-base font-medium rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-foreground border border-border/40 outline-none focus:ring-2 focus:ring-[#c34e31]/30 transition-colors cursor-pointer appearance-none"
              >
                <option value="ALL">All Affiliations</option>
                <option value="STUDENT">Student</option>
                <option value="FACULTY">Faculty</option>
                <option value="STAFF">Administrative Staff</option>
              </select>
              <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            </div>
          </div>

          {/* Role Filter Dropdown */}
          <div className="sm:col-span-3">
            <div className="relative">
              <select
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-3.5 py-2.5 text-base font-medium rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-foreground border border-border/40 outline-none focus:ring-2 focus:ring-[#c34e31]/30 transition-colors cursor-pointer appearance-none"
              >
                <option value="ALL">All Account Roles</option>
                <option value="admin">Admin</option>
                <option value="vendor">Vendor</option>
                <option value="customer">Customer / Student</option>
              </select>
              <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          THEMED CLEAN USERS TABLE
          ========================================================================= */}
      {loading ? (
        <div className="py-24 text-center bg-card rounded-sm border border-border/40">
          <div className="inline-block animate-spin w-8 h-8 rounded-full border-3 border-[#c34e31] border-t-transparent mb-3" />
          <p className="text-base font-medium text-muted-foreground">
            Loading campus members directory...
          </p>
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="py-20 text-center bg-card rounded-sm border border-border/40">
          <div className="w-12 h-12 rounded-sm bg-[#c34e31]/10 text-[#c34e31] flex items-center justify-center mx-auto mb-3">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">No campus members found</h3>
          <p className="text-base text-muted-foreground mt-1 max-w-sm mx-auto">
            Try adjusting your search query, affiliation status, or role filter criteria.
          </p>
          {(searchQuery || affiliationFilterState !== "ALL" || roleFilter !== "ALL") && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setAffiliationFilterState("ALL");
                setRoleFilter("ALL");
              }}
              className="mt-4 px-4 py-2 text-sm font-medium text-[#c34e31] hover:bg-[#c34e31]/10 rounded-sm transition-colors cursor-pointer border-0"
            >
              Clear all filters
            </button>
          )}
        </div>
      ) : (
        <div className="bg-card rounded-sm border border-border/40 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-base">
              {/* Clean Table Header */}
              <thead className="bg-muted/50 text-muted-foreground font-semibold border-b border-border/40 text-sm uppercase tracking-wide">
                <tr>
                  <th className="px-5 py-4">Campus Member</th>
                  <th className="px-5 py-4">Affiliation</th>
                  <th className="px-5 py-4">Campus / Employee ID</th>
                  <th className="px-5 py-4">Access Role</th>
                  <th className="px-5 py-4">Phone & Contact</th>
                  <th className="px-5 py-4">Member Since</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/20">
                {paginatedUsers.map((u, idx) => {
                  const isEven = idx % 2 === 0;

                  return (
                    <tr
                      key={u.id}
                      className={cn(
                        "transition-colors hover:bg-muted/40",
                        isEven ? "bg-transparent" : "bg-muted/15"
                      )}
                    >
                      {/* Member Info */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3.5">
                          <div className="w-10 h-10 rounded-sm bg-[#c34e31]/15 text-[#c34e31] flex items-center justify-center font-bold text-base uppercase shrink-0">
                            {u.firstName?.[0] || "U"}
                            {u.lastName?.[0] || ""}
                          </div>
                          <div>
                            <div className="font-semibold text-foreground text-base">
                              {u.firstName} {u.lastName}
                            </div>
                            <div className="text-sm text-muted-foreground flex items-center gap-1.5 mt-0.5">
                              <Mail size={14} className="shrink-0" />
                              <span className="truncate max-w-[200px]">{u.email}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Affiliation */}
                      <td className="px-5 py-4">
                        <div className="flex flex-col gap-1 items-start">
                          {getAffiliationBadge(u.affiliationType)}
                          {u.department && (
                            <span className="text-sm text-muted-foreground">
                              {u.department.name}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Campus ID */}
                      <td className="px-5 py-4">
                        <span className="font-mono text-sm font-medium px-2.5 py-1 rounded-sm bg-muted/70 text-foreground border border-border/30">
                          {u.studentId || u.employeeId || "—"}
                        </span>
                      </td>

                      {/* Role */}
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          {u.roles?.length > 0 ? (
                            u.roles.map((r: any) => (
                              <React.Fragment key={r.role?.id || r.role?.name}>
                                {getRoleBadge(r.role?.name || "customer")}
                              </React.Fragment>
                            ))
                          ) : (
                            getRoleBadge("customer")
                          )}
                        </div>
                      </td>

                      {/* Contact */}
                      <td className="px-5 py-4 text-base text-muted-foreground">
                        {u.phoneNumber ? (
                          <span className="flex items-center gap-1.5 text-sm">
                            <Phone size={14} className="text-muted-foreground" />
                            {u.phoneNumber}
                          </span>
                        ) : (
                          <span className="text-muted-foreground/60 text-sm">Not provided</span>
                        )}
                      </td>

                      {/* Registered Date */}
                      <td className="px-5 py-4 text-sm text-muted-foreground whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Clock size={14} className="text-muted-foreground/70" />
                          <span>{new Date(u.createdAt).toLocaleDateString()}</span>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          {/* Edit Button */}
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(u)}
                            title="Edit Member Profile"
                            className="p-2 rounded-sm bg-muted hover:bg-muted/80 text-foreground transition-colors border-0 cursor-pointer"
                          >
                            <Edit size={16} />
                          </button>

                          {/* Delete Button with DANGER VARIANT */}
                          <button
                            type="button"
                            onClick={() => handleOpenDelete(u)}
                            title="Delete User"
                            className="p-2 rounded-sm bg-red-500/10 hover:bg-red-500 hover:text-white text-red-600 transition-colors border border-red-500/20 cursor-pointer"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* =========================================================================
              PAGINATION & PAGE PER VIEW CONTROLS
              ========================================================================= */}
          <div className="p-5 border-t border-border/30 bg-muted/20 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 text-base text-muted-foreground">
              <span>
                Showing{" "}
                <strong className="text-foreground font-semibold">
                  {totalItems > 0 ? (currentPage - 1) * pageSize + 1 : 0}
                </strong>{" "}
                to{" "}
                <strong className="text-foreground font-semibold">
                  {Math.min(currentPage * pageSize, totalItems)}
                </strong>{" "}
                of <strong className="text-foreground font-semibold">{totalItems}</strong> members
              </span>

              {/* Items Per Page Selector */}
              <div className="flex items-center gap-2 ml-2 border-l border-border/40 pl-3.5">
                <span className="hidden sm:inline text-sm text-muted-foreground">Per page:</span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="px-2.5 py-1 text-sm font-medium rounded-sm bg-background border border-border/40 text-foreground outline-none focus:ring-1 focus:ring-[#c34e31] cursor-pointer"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
              </div>
            </div>

            {/* Pagination Buttons */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-sm bg-card border border-border/40 text-foreground disabled:opacity-40 disabled:cursor-not-allowed hover:bg-muted transition-colors cursor-pointer"
                title="Previous page"
              >
                <ChevronLeft size={18} />
              </button>

              <div className="flex items-center gap-1.5 px-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter((p) => {
                    return p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1;
                  })
                  .map((p, idx, arr) => {
                    const prev = arr[idx - 1];
                    const showEllipsis = prev && p - prev > 1;

                    return (
                      <React.Fragment key={p}>
                        {showEllipsis && (
                          <span className="px-1 text-sm text-muted-foreground">...</span>
                        )}
                        <button
                          type="button"
                          onClick={() => setCurrentPage(p)}
                          className={cn(
                            "w-9 h-9 rounded-sm text-sm font-semibold transition-colors border-0 cursor-pointer",
                            currentPage === p
                              ? "bg-[#c34e31] text-white shadow-xs"
                              : "bg-card hover:bg-muted text-foreground border border-border/30"
                          )}
                        >
                          {p}
                        </button>
                      </React.Fragment>
                    );
                  })}
              </div>

              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages || totalPages === 0}
                className="p-2 rounded-sm bg-card border border-border/40 text-foreground disabled:opacity-40 disabled:cursor-not-allowed hover:bg-muted transition-colors cursor-pointer"
                title="Next page"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          CREATE USER MODAL
          ========================================================================= */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        maxWidth="lg"
        title="Add New Campus Member"
        description="Create an account with role permissions and campus affiliation."
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4 pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">
                First Name *
              </label>
              <input
                type="text"
                required
                value={createForm.firstName}
                onChange={(e) => setCreateForm({ ...createForm, firstName: e.target.value })}
                placeholder="e.g. Sarah"
                className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">
                Last Name *
              </label>
              <input
                type="text"
                required
                value={createForm.lastName}
                onChange={(e) => setCreateForm({ ...createForm, lastName: e.target.value })}
                placeholder="e.g. Jenkins"
                className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">
                Campus / Corporate Email *
              </label>
              <input
                type="email"
                required
                value={createForm.email}
                onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                placeholder="name@university.edu"
                className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">
                Password *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={createForm.password}
                onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                placeholder="Minimum 6 characters"
                className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">
                Phone Number
              </label>
              <input
                type="tel"
                value={createForm.phoneNumber}
                onChange={(e) => setCreateForm({ ...createForm, phoneNumber: e.target.value })}
                placeholder="+1 (555) 000-0000"
                className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">
                System Role *
              </label>
              <select
                value={createForm.roleName}
                onChange={(e) => setCreateForm({ ...createForm, roleName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30 cursor-pointer"
              >
                <option value="customer">Customer (Student / Buyer)</option>
                <option value="vendor">Vendor (Station / Kitchen Manager)</option>
                <option value="admin">Administrator (Full Campus Access)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border/30">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">
                Affiliation Category
              </label>
              <select
                value={createForm.affiliationType}
                onChange={(e) => setCreateForm({ ...createForm, affiliationType: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30 cursor-pointer"
              >
                <option value="STUDENT">Student</option>
                <option value="FACULTY">Faculty Member</option>
                <option value="STAFF">Administrative Staff</option>
                <option value="NONE">None / External</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">
                {createForm.affiliationType === "STUDENT"
                  ? "Student ID"
                  : "Employee / Staff ID"}
              </label>
              <input
                type="text"
                value={
                  createForm.affiliationType === "STUDENT"
                    ? createForm.studentId
                    : createForm.employeeId
                }
                onChange={(e) => {
                  if (createForm.affiliationType === "STUDENT") {
                    setCreateForm({ ...createForm, studentId: e.target.value });
                  } else {
                    setCreateForm({ ...createForm, employeeId: e.target.value });
                  }
                }}
                placeholder={
                  createForm.affiliationType === "STUDENT" ? "e.g. STU-2026-88" : "e.g. EMP-9921"
                }
                className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30 font-mono"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/30">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="px-4 py-2.5 text-sm font-medium text-foreground bg-muted hover:bg-muted/80 rounded-sm transition-colors border-0 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#c34e31] hover:bg-[#c34e31]/90 active:scale-95 rounded-sm shadow-xs transition-all border-0 cursor-pointer flex items-center gap-2"
            >
              {actionLoading ? "Creating..." : "Create Member"}
            </button>
          </div>
        </form>
      </Modal>

      {/* =========================================================================
          EDIT USER MODAL
          ========================================================================= */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        maxWidth="lg"
        title="Edit Campus Member"
        description="Update contact information, system role, and campus affiliation records."
      >
        <form onSubmit={handleEditSubmit} className="space-y-4 pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">
                First Name
              </label>
              <input
                type="text"
                required
                value={editForm.firstName}
                onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">
                Last Name
              </label>
              <input
                type="text"
                required
                value={editForm.lastName}
                onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                disabled
                value={editForm.email}
                className="w-full px-3.5 py-2.5 rounded-sm bg-muted/70 text-base text-muted-foreground outline-none border border-border/40 cursor-not-allowed"
                title="Email address cannot be modified directly"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">
                Phone Number
              </label>
              <input
                type="tel"
                value={editForm.phoneNumber}
                onChange={(e) => setEditForm({ ...editForm, phoneNumber: e.target.value })}
                placeholder="+1 (555) 000-0000"
                className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border/30">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">
                System Role
              </label>
              <select
                value={editForm.roleName}
                onChange={(e) => setEditForm({ ...editForm, roleName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30 cursor-pointer"
              >
                <option value="customer">Customer (Student / Buyer)</option>
                <option value="vendor">Vendor (Station / Kitchen Manager)</option>
                <option value="admin">Administrator (Full Campus Access)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">
                Affiliation Category
              </label>
              <select
                value={editForm.affiliationType}
                onChange={(e) => setEditForm({ ...editForm, affiliationType: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30 cursor-pointer"
              >
                <option value="STUDENT">Student</option>
                <option value="FACULTY">Faculty Member</option>
                <option value="STAFF">Administrative Staff</option>
                <option value="NONE">None / External</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">
                Student ID
              </label>
              <input
                type="text"
                value={editForm.studentId}
                onChange={(e) => setEditForm({ ...editForm, studentId: e.target.value })}
                placeholder="e.g. STU-2026-10"
                className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30 font-mono"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">
                Employee / Staff ID
              </label>
              <input
                type="text"
                value={editForm.employeeId}
                onChange={(e) => setEditForm({ ...editForm, employeeId: e.target.value })}
                placeholder="e.g. EMP-9921"
                className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30 font-mono"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/30">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2.5 text-sm font-medium text-foreground bg-muted hover:bg-muted/80 rounded-sm transition-colors border-0 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#c34e31] hover:bg-[#c34e31]/90 active:scale-95 rounded-sm shadow-xs transition-all border-0 cursor-pointer flex items-center gap-2"
            >
              {actionLoading ? "Saving Changes..." : "Save Changes"}
            </button>
          </div>
        </form>
      </Modal>

      {/* =========================================================================
          DELETE CONFIRMATION MODAL
          ========================================================================= */}
      <ConfirmDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Campus Member"
        itemName={selectedUser ? `${selectedUser.firstName} ${selectedUser.lastName} (${selectedUser.email})` : ""}
        itemType="account"
        loading={actionLoading}
      />
    </div>
  );
}
