"use client";

import React, { useState, useEffect } from "react";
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
} from "@/lib/icons";
import { toast } from "@/components/ui";
import { cn } from "@/lib/utils";

interface UsersViewProps {
  userType?: string; // "users-students" | "users-faculty" | "users-staff" | "users-vendors" | "users"
}

export function DashboardUsersView({ userType = "users" }: UsersViewProps) {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any | null>(null);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    affiliationType: "STUDENT",
    studentId: "",
    employeeId: "",
  });

  const affiliationFilter =
    userType === "users-students"
      ? "STUDENT"
      : userType === "users-faculty"
      ? "FACULTY"
      : userType === "users-staff"
      ? "STAFF"
      : "ALL";

  const loadUsers = () => {
    setLoading(true);
    fetch(`/api/admin/users?affiliation=${affiliationFilter}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.users) {
          setUsers(data.users);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadUsers();
  }, [affiliationFilter]);

  const handleOpenEdit = (u: any) => {
    setEditingUser(u);
    setFormData({
      firstName: u.firstName,
      lastName: u.lastName,
      email: u.email,
      affiliationType: u.affiliationType || "STUDENT",
      studentId: u.studentId || "",
      employeeId: u.employeeId || "",
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to remove user "${name}"?`)) return;

    try {
      const res = await fetch(`/api/admin/users?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        toast.success("User deleted successfully");
        setUsers((prev) => prev.filter((u) => u.id !== id));
      } else {
        toast.error(data.error || "Failed to delete user");
      }
    } catch {
      toast.error("Error deleting user");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.email) {
      toast.error("Please fill in required fields");
      return;
    }

    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: editingUser.id,
          affiliationType: formData.affiliationType,
          employeeId: formData.employeeId || null,
        }),
      });
      if (res.ok) {
        toast.success("User profile updated");
        setIsModalOpen(false);
        loadUsers();
      } else {
        toast.error("Failed to update user");
      }
    } catch {
      toast.error("Error updating user");
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.toLowerCase();
    return (
      u.firstName.toLowerCase().includes(q) ||
      u.lastName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.studentId && u.studentId.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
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
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Manage university member profiles, department affiliations, and account roles.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, ID, or email..."
            className="w-full pl-9 pr-3 py-1.5 rounded-md bg-muted/40 hover:bg-muted/60 focus:bg-background text-xs sm:text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0"
          />
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-xs text-muted-foreground">
          Loading campus members...
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="py-16 text-center bg-card rounded-xl border border-border/40">
          <Users className="w-10 h-10 text-muted-foreground/40 mx-auto mb-2" />
          <h3 className="text-sm font-bold text-foreground">No users found</h3>
          <p className="text-xs text-muted-foreground mt-1">Try adjusting your search criteria</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border/40 bg-card shadow-xs">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-muted/40 text-muted-foreground font-semibold border-b border-border/40">
              <tr>
                <th className="px-4 py-3">Member</th>
                <th className="px-4 py-3">Affiliation / Dept</th>
                <th className="px-4 py-3">Campus ID</th>
                <th className="px-4 py-3">Roles</th>
                <th className="px-4 py-3">Registered</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-muted/20 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-bold text-foreground">
                      {u.firstName} {u.lastName}
                    </div>
                    <div className="text-[11px] text-muted-foreground">{u.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-primary/10 text-primary">
                      {u.affiliationType || "GENERAL"}
                    </span>
                    {u.department && (
                      <div className="text-[11px] text-muted-foreground mt-0.5">
                        {u.department.name}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">
                    {u.studentId || u.employeeId || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {u.roles?.map((r: any) => (
                        <span
                          key={r.role.id}
                          className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-muted text-foreground uppercase"
                        >
                          {r.role.name}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(u)}
                        title="Edit User"
                        className="p-1.5 rounded-md bg-muted/60 hover:bg-muted text-foreground transition-colors border-0 cursor-pointer"
                      >
                        <Edit size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(u.id, `${u.firstName} ${u.lastName}`)}
                        title="Delete User"
                        className="p-1.5 rounded-md bg-muted/60 hover:bg-red-500/15 hover:text-red-600 text-muted-foreground transition-colors border-0 cursor-pointer"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card w-full max-w-md rounded-2xl p-6 sm:p-7 shadow-xl border border-border/40 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-black text-foreground">
                  Edit Campus Member
                </h3>
                <p className="text-xs text-muted-foreground">
                  Update affiliation type, employee ID, and user credentials.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-muted-foreground hover:text-foreground p-1"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">
                    First Name
                  </label>
                  <input
                    type="text"
                    disabled
                    value={formData.firstName}
                    className="w-full px-3 py-2 rounded-md bg-muted/60 text-sm text-foreground/70 outline-none border-0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">
                    Last Name
                  </label>
                  <input
                    type="text"
                    disabled
                    value={formData.lastName}
                    className="w-full px-3 py-2 rounded-md bg-muted/60 text-sm text-foreground/70 outline-none border-0"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1">
                  University Email
                </label>
                <input
                  type="email"
                  disabled
                  value={formData.email}
                  className="w-full px-3 py-2 rounded-md bg-muted/60 text-sm text-foreground/70 outline-none border-0"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1">
                  Affiliation Type
                </label>
                <select
                  value={formData.affiliationType}
                  onChange={(e) => setFormData({ ...formData, affiliationType: e.target.value })}
                  className="w-full px-3 py-2 rounded-md bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0 cursor-pointer"
                >
                  <option value="STUDENT">Student</option>
                  <option value="FACULTY">Faculty</option>
                  <option value="STAFF">Staff</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1">
                  Employee ID (for Faculty / Staff)
                </label>
                <input
                  type="text"
                  value={formData.employeeId}
                  onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                  placeholder="e.g. EMP-2026-09"
                  className="w-full px-3 py-2 rounded-md bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border/40">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-md bg-muted hover:bg-muted/80 text-foreground text-xs font-bold transition-all border-0 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-md bg-primary hover:bg-primary/90 text-white text-xs font-bold transition-all shadow-xs border-0 cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
