"use client";

import React from "react";
import { RefreshCw, Users, Shield } from "@/lib/icons";

export interface CampusUserRecord {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  affiliationType?: "STUDENT" | "FACULTY" | "STAFF" | null;
  studentId?: string | null;
  employeeId?: string | null;
  department?: { id: string; name: string } | null;
  roles: { role: { id: string; name: string } }[];
}

interface CampusStaffAssignmentProps {
  users: CampusUserRecord[];
  isLoading: boolean;
  onRefresh: () => void;
  onOpenAssignModal: (user: CampusUserRecord) => void;
  isDarkMode?: boolean;
}

export function CampusStaffAssignmentPanel({
  users,
  isLoading,
  onRefresh,
  onOpenAssignModal,
  isDarkMode = false,
}: CampusStaffAssignmentProps) {
  return (
    <div
      className={`p-5 rounded-xl ${
        isDarkMode ? "bg-[#202024]" : "bg-white shadow-sm"
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
            Campus Staff & Vendor Accounts
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            Admin/Vendor assigned staff with verified Employee IDs
          </p>
        </div>
        <button
          onClick={onRefresh}
          className="p-1.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          title="Refresh members"
        >
          <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
        </button>
      </div>

      <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1 scrollbar-thin">
        {users.length === 0 ? (
          <div className="text-center py-8 text-zinc-400 text-xs">
            {isLoading ? "Loading campus members..." : "No members found."}
          </div>
        ) : (
          users.slice(0, 6).map((user) => {
            const isStaff = user.affiliationType === "STAFF";
            return (
              <div
                key={user.id}
                className={`p-2.5 rounded-lg flex items-center justify-between gap-3 ${
                  isDarkMode ? "bg-zinc-800/50" : "bg-zinc-50"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                      {user.firstName} {user.lastName}
                    </p>
                    <span
                      className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                        isStaff
                          ? "bg-purple-500/10 text-purple-600"
                          : user.affiliationType === "FACULTY"
                          ? "bg-blue-500/10 text-blue-600"
                          : "bg-emerald-500/10 text-emerald-600"
                      }`}
                    >
                      {user.affiliationType || "STUDENT"}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400 truncate">{user.email}</p>
                  {user.employeeId && (
                    <p className="text-[10px] text-zinc-500 font-mono mt-0.5">
                      Emp ID: {user.employeeId}
                    </p>
                  )}
                  {user.studentId && (
                    <p className="text-[10px] text-zinc-500 font-mono mt-0.5">
                      Student ID: {user.studentId}
                    </p>
                  )}
                </div>

                {!isStaff && (
                  <button
                    onClick={() => onOpenAssignModal(user)}
                    className="px-2.5 py-1 rounded-md bg-[#c34e31]/10 text-[#c34e31] hover:bg-[#c34e31] hover:text-white text-[11px] font-bold transition-all shrink-0"
                  >
                    Assign Staff
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
