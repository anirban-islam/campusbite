"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/ui";
import {
  Layers,
  Clock,
  Store,
  Users,
  AlertCircle,
  Shield,
  ChevronRight,
  ChevronLeft,
  LogOut,
  Tag,
  Package,
  Mail,
  Utensils,
  MessageSquare,
  Star,
} from "@/lib/icons";
import type { SessionUser } from "@/lib/auth";

export interface FoodDeliveryNavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: string | number;
  badgeVariant?: "primary" | "warning" | "success";
  subItems?: { id: string; label: string }[];
  roles?: ("admin" | "vendor")[];
}

export const FOOD_DELIVERY_NAV: FoodDeliveryNavItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: <Layers size={20} />,
    roles: ["admin", "vendor"],
  },
  {
    id: "users",
    label: "Users",
    icon: <Users size={20} />,
    roles: ["admin"],
    subItems: [
      { id: "users-all", label: "All Users" },
      { id: "users-students", label: "Students" },
      { id: "users-faculty", label: "Faculty" },
      { id: "users-staff", label: "Staff" },
      { id: "users-vendors", label: "Vendors" },
    ],
  },
  {
    id: "vendors",
    label: "Vendors",
    icon: <Store size={20} />,
    badge: 3,
    badgeVariant: "success",
    roles: ["admin", "vendor"],
  },
  {
    id: "subscribers",
    label: "Subscribers",
    icon: <Mail size={20} />,
    roles: ["admin"],
  },
  {
    id: "catalog",
    label: "Catalog",
    icon: <Package size={20} />,
    roles: ["admin", "vendor"],
    subItems: [
      { id: "catalog-categories", label: "Categories" },
      { id: "catalog-meals", label: "Meals & Menu Items" },
      { id: "top-meals", label: "Top Meals / Specials" },
    ],
  },
  {
    id: "orders",
    label: "Orders",
    icon: <Clock size={20} />,
    badge: 8,
    badgeVariant: "primary",
    roles: ["admin", "vendor"],
    subItems: [
      { id: "orders-all", label: "All Orders" },
      { id: "orders-pending", label: "Pending Orders" },
      { id: "orders-success", label: "Completed Orders" },
    ],
  },
  {
    id: "reviews",
    label: "Reviews",
    icon: <Star size={20} />,
    badge: 5,
    badgeVariant: "warning",
    roles: ["admin", "vendor"],
    subItems: [
      { id: "reviews-pending", label: "Pending Approval" },
      { id: "reviews-approved", label: "Approved Reviews" },
      { id: "reviews-all", label: "All Reviews" },
    ],
  },
  {
    id: "discounts",
    label: "Discounts & Offers",
    icon: <Tag size={20} />,
    badge: "Active",
    badgeVariant: "warning",
    roles: ["admin"],
  },
  {
    id: "support",
    label: "Customer Support",
    icon: <AlertCircle size={20} />,
    roles: ["admin"],
  },
  {
    id: "settings",
    label: "Storefront Settings",
    icon: <Shield size={20} />,
    roles: ["admin"],
    subItems: [
      { id: "settings-hero-slider", label: "Hero Slider" },
      { id: "settings-header-menu", label: "Header Menu" },
      { id: "settings-announcement", label: "Announcement Bar" },
      { id: "settings-top-meals", label: "Top Meals / Specials" },
    ],
  },
];

interface AdminSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  activeNav: string;
  onSelectNav: (id: string) => void;
  currentUser: SessionUser | null;
  onSignOut: () => void;
}

export function AdminSidebar({
  collapsed,
  onToggleCollapse,
  activeNav,
  onSelectNav,
  currentUser,
  onSignOut,
}: AdminSidebarProps) {
  const [openSubMenus, setOpenSubMenus] = useState<Record<string, boolean>>({
    orders: true,
    reviews: true,
    users: false,
    catalog: false,
    settings: false,
  });

  const toggleSubMenu = (id: string) => {
    setOpenSubMenus((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleItemClick = (item: FoodDeliveryNavItem, e?: React.MouseEvent) => {
    // If collapsed, clicking any menu automatically uncollapses
    if (collapsed) {
      onToggleCollapse();
    }

    // If item has sub-menu, toggle its open/close state
    if (item.subItems && item.subItems.length > 0) {
      const willBeOpen = !openSubMenus[item.id];
      toggleSubMenu(item.id);

      // If opening and current activeNav is not already inside this sub-menu, select first sub-item
      const isCurrentlyInSub = item.subItems.some((s) => s.id === activeNav);
      if (willBeOpen && !isCurrentlyInSub) {
        onSelectNav(item.subItems[0].id);
      }
      return;
    }

    onSelectNav(item.id);
  };

  return (
    <aside
      className={`h-full flex flex-col justify-between transition-all duration-300 ease-in-out select-none shrink-0 bg-card rounded-2xl shadow-xs ${
        collapsed ? "w-16 px-1.5" : "w-60 px-2.5"
      }`}
    >
      {/* Top Header: On collapse shows LOGO ONLY (no arrow icon). When expanded shows logo, text & collapse button */}
      <div>
        <div
          className={`h-16 flex items-center border-b border-border/30 transition-all ${
            collapsed ? "justify-center px-1" : "justify-between px-2.5"
          }`}
        >
          {collapsed ? (
            /* On collapse: Show ONLY the logo (clicking logo expands sidebar) */
            <button
              onClick={onToggleCollapse}
              className="w-10 h-10 flex items-center justify-center rounded-md hover:bg-muted/80 transition-transform active:scale-95 cursor-pointer"
              title="Click to expand sidebar"
            >
              <Logo variant="icon" size="sm" asLink={false} />
            </button>
          ) : (
            <>
              <Link
                href="/dashboard"
                className="flex items-center gap-2.5 overflow-hidden group"
              >
                <Logo variant="icon" size="sm" asLink={false} />
                <div className="flex flex-col">
                  <span className="font-extrabold tracking-tight text-[16px] text-foreground flex items-center gap-1 leading-tight group-hover:text-primary transition-colors">
                    Campus<span className="text-primary">Bite</span>
                  </span>
                  <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">
                    Kitchen Portal
                  </span>
                </div>
              </Link>

              {/* Arrow collapse button visible only when expanded */}
              <button
                onClick={onToggleCollapse}
                className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors cursor-pointer"
                title="Collapse sidebar"
              >
                <ChevronLeft size={17} />
              </button>
            </>
          )}
        </div>

        {/* Navigation Section: 6px rounded, balanced typography and padding */}
        <nav className="py-2.5 space-y-1 overflow-y-auto max-h-[calc(100vh-230px)] scrollbar-thin">
          {FOOD_DELIVERY_NAV.filter((item) => {
            const role = (currentUser?.role || "admin").toLowerCase();
            if (role === "admin") return true;
            if (role === "vendor") {
              return !item.roles || item.roles.includes("vendor");
            }
            return false;
          }).map((item) => {
            const hasSub = item.subItems && item.subItems.length > 0;
            const isSubOpen = !!openSubMenus[item.id];
            const isActive =
              activeNav === item.id ||
              (hasSub && item.subItems!.some((sub) => sub.id === activeNav));

            return (
              <div key={item.id} className="space-y-0.5">
                <button
                  onClick={() => handleItemClick(item)}
                  title={collapsed ? item.label : undefined}
                  className={`w-full flex items-center rounded-md text-[14.5px] font-medium transition-all duration-200 group cursor-pointer ${
                    collapsed
                      ? "justify-center py-2.5 px-0"
                      : "justify-between px-3 py-2.5"
                  } ${
                    isActive
                      ? "bg-primary-subtle text-primary font-bold shadow-2xs"
                      : "text-stone-700 hover:bg-muted/70 hover:text-foreground"
                  }`}
                >
                  <div
                    className={`flex items-center ${collapsed ? "justify-center" : "gap-2.5 min-w-0"}`}
                  >
                    <span
                      className={`transition-colors shrink-0 ${
                        isActive
                          ? "text-primary"
                          : "text-stone-400 group-hover:text-stone-700"
                      }`}
                    >
                      {item.icon}
                    </span>
                    {!collapsed && (
                      <span className="truncate tracking-tight text-[14.5px] leading-snug">
                        {item.label}
                      </span>
                    )}
                  </div>

                  {!collapsed && (
                    <div className="flex items-center gap-1.5 shrink-0 ml-1.5">
                      {item.badge !== undefined && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold tracking-tight shadow-2xs ${
                            item.badgeVariant === "warning"
                              ? "bg-amber-100 text-amber-900 border border-amber-300/60"
                              : item.badgeVariant === "success"
                                ? "bg-emerald-100 text-emerald-900 border border-emerald-300/60"
                                : "bg-primary text-white"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                      {hasSub && (
                        <ChevronRight
                          size={14}
                          className={`text-stone-400 group-hover:text-stone-700 transition-transform duration-200 ${
                            isSubOpen ? "rotate-90" : ""
                          }`}
                        />
                      )}
                    </div>
                  )}
                </button>

                {/* Sub Menu Links (when expanded) */}
                {!collapsed && hasSub && isSubOpen && (
                  <div className="pl-8 pr-1 py-1 space-y-0.5 transition-all">
                    {item.subItems!.map((sub) => {
                      const isSubActive = activeNav === sub.id;
                      return (
                        <button
                          key={sub.id}
                          onClick={() => onSelectNav(sub.id)}
                          className={`w-full text-left px-2.5 py-1.5 rounded-md text-[13px] font-medium transition-colors cursor-pointer ${
                            isSubActive
                              ? "text-primary font-bold bg-primary-subtle/80"
                              : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                          }`}
                        >
                          {sub.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile Card & Sign Out with Official LogOut Icon (6px rounded) */}
      <div
        className={`border-t border-border/30 bg-muted/20 ${collapsed ? "p-1.5" : "p-3"}`}
      >
        {collapsed ? (
          /* Collapsed view: Avatar and LogOut Icon button */
          <div className="flex flex-col items-center gap-2 py-1">
            <div
              className="w-9 h-9 rounded-md bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-primary-foreground font-black text-sm uppercase shadow-xs cursor-pointer"
              title={currentUser?.email || "Admin Profile"}
              onClick={onToggleCollapse}
            >
              {currentUser?.firstName ? currentUser.firstName.charAt(0) : "A"}
            </div>
            <button
              onClick={onSignOut}
              className="w-9 h-9 flex items-center justify-center rounded-md bg-destructive hover:bg-destructive-hover text-destructive-foreground shadow-xs shadow-destructive/25 transition-all active:scale-95 cursor-pointer"
              title="Sign out"
            >
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          /* Expanded view: Full Profile card & Sign out button with default danger variant */
          <>
            <div className="p-2.5 rounded-md mb-2.5 flex items-center gap-3 bg-muted/60 transition-colors hover:bg-muted/80">
              <div className="w-9.5 h-9.5 rounded-md bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-primary-foreground font-black text-sm uppercase shadow-xs shrink-0">
                {currentUser?.firstName ? currentUser.firstName.charAt(0) : "A"}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-bold text-foreground truncate">
                    {currentUser
                      ? `${currentUser.firstName} ${currentUser.lastName}`
                      : "Campus Staff"}
                  </p>
                  <span className={`px-1.5 py-0.2 rounded text-[9px] font-extrabold uppercase shadow-2xs ${
                    (currentUser?.role || "admin").toLowerCase() === "vendor"
                      ? "bg-amber-500 text-white"
                      : "bg-secondary text-secondary-foreground"
                  }`}>
                    {currentUser?.role ? currentUser.role : "Admin"}
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground truncate">
                  {currentUser?.email || "admin@campusbite.com"}
                </p>
              </div>
            </div>

            <button
              onClick={onSignOut}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-md bg-destructive hover:bg-destructive-hover text-destructive-foreground text-sm font-semibold shadow-xs shadow-destructive/25 transition-all duration-200 active:scale-[0.98] cursor-pointer"
            >
              <LogOut size={16} />
              <span>Sign out</span>
            </button>
          </>
        )}
      </div>
    </aside>
  );
}
