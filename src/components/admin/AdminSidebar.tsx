"use client";

import React from "react";
import Link from "next/link";
import {
  Layers,
  User,
  Package,
  Sparkles,
  FileText,
  Clock,
  Store,
  Globe,
  AlertCircle,
  Shield,
  BarChart,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
} from "@/lib/icons";
import type { SessionUser } from "@/lib/auth";

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  hasSub?: boolean;
  count?: number;
}

export const ADMIN_NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: <Layers size={18} /> },
  { id: "orders", label: "Kitchen Orders", icon: <Clock size={18} />, count: 4 },
  { id: "menu", label: "Menu Catalog", icon: <Package size={18} />, hasSub: true },
  { id: "stations", label: "Dining Stations", icon: <Store size={18} /> },
  { id: "users", label: "Campus Members", icon: <User size={18} />, hasSub: true },
  { id: "inventory", label: "Inventory & Stock", icon: <Sparkles size={18} /> },
  { id: "analytics", label: "Sales & Analytics", icon: <BarChart size={18} /> },
  { id: "configurations", label: "Settings", icon: <Shield size={18} /> },
  { id: "support", label: "Support Tickets", icon: <AlertCircle size={18} /> },
];

interface AdminSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  activeNav: string;
  onSelectNav: (id: string) => void;
  currentUser: SessionUser | null;
  onSignOut: () => void;
  isDarkMode?: boolean;
}

export function AdminSidebar({
  collapsed,
  onToggleCollapse,
  activeNav,
  onSelectNav,
  currentUser,
  onSignOut,
  isDarkMode = false,
}: AdminSidebarProps) {
  return (
    <aside
      className={`h-full flex flex-col justify-between transition-all duration-200 select-none shrink-0 ${
        isDarkMode ? "bg-[#202024]" : "bg-white"
      } ${collapsed ? "w-20" : "w-64"}`}
      style={{
        boxShadow: isDarkMode
          ? "4px 0 24px rgba(0,0,0,0.3)"
          : "4px 0 20px rgba(0,0,0,0.03)",
      }}
    >
      {/* Top: Logo & Toggle */}
      <div>
        <div className="h-16 flex items-center justify-between px-4">
          <Link href="/dashboard" className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#c34e31] to-[#e5732f] flex items-center justify-center text-white font-black text-sm shadow-sm shrink-0">
              CB
            </div>
            {!collapsed && (
              <div className="flex flex-col">
                <span className="font-extrabold tracking-tight text-base text-[#1c1917] dark:text-white flex items-center gap-1">
                  Campus<span className="text-[#c34e31]">Bite</span>
                </span>
                <span className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider -mt-1">
                  Food Delivery Admin
                </span>
              </div>
            )}
          </Link>

          <button
            onClick={onToggleCollapse}
            className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {/* Navigation items */}
        <nav className="px-3 py-2 space-y-1 overflow-y-auto max-h-[calc(100vh-190px)] scrollbar-thin">
          {ADMIN_NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectNav(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all group ${
                  isActive
                    ? "bg-[#c34e31]/10 text-[#c34e31] font-bold"
                    : "text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/60 hover:text-[#1c1917]"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`transition-colors ${
                      isActive
                        ? "text-[#c34e31]"
                        : "text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-200"
                    }`}
                  >
                    {item.icon}
                  </span>
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </div>

                {!collapsed && (
                  <div className="flex items-center gap-1.5">
                    {item.count !== undefined && (
                      <span className="px-1.5 py-0.2 rounded text-[10px] bg-[#c34e31] text-white font-bold">
                        {item.count}
                      </span>
                    )}
                    {item.hasSub && (
                      <ChevronRight
                        size={12}
                        className="text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-300"
                      />
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile card & Sign Out */}
      <div className="p-3">
        <div
          className={`p-2.5 rounded-lg mb-2 flex items-center gap-2.5 transition-colors ${
            isDarkMode ? "bg-zinc-800/70" : "bg-zinc-50"
          }`}
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#c34e31] to-[#e5732f] flex items-center justify-center text-white font-black text-xs uppercase shadow-sm shrink-0">
            {currentUser?.firstName ? currentUser.firstName.charAt(0) : "A"}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                  {currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : "Campus Admin"}
                </p>
                <span className="px-1 py-0.2 rounded text-[9px] font-extrabold uppercase bg-amber-500 text-white">
                  Super
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 truncate">
                {currentUser?.email || "admin@campusbite.com"}
              </p>
            </div>
          )}
        </div>

        <button
          onClick={onSignOut}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-all shadow-sm shadow-red-600/20 active:scale-[0.98]"
        >
          <ArrowRight size={13} className="rotate-180" />
          {!collapsed && <span>Sign out</span>}
        </button>
      </div>
    </aside>
  );
}
