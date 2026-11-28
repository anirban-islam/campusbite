"use client";

import React from "react";
import {
  Package,
  Clock,
  Check,
  X,
  Store,
  Users,
  CreditCard,
  Plus,
} from "@/lib/icons";

interface FoodMetricsProps {
  totalItems: number;
  totalOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  paidRevenue: string;
  activeVendors: number;
  totalUsers: number;
  pendingOrders: number;
  onQuickAction: (action: string) => void;
  isDarkMode?: boolean;
}

export function FoodDeliveryMetrics({
  totalItems,
  totalOrders,
  deliveredOrders,
  cancelledOrders,
  paidRevenue,
  activeVendors,
  totalUsers,
  pendingOrders,
  onQuickAction,
}: FoodMetricsProps) {
  return (
    <div className="space-y-4">
      {/* 4 Quick Action Cards tailored for Food Delivery Operations */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => onQuickAction("add-item")}
          className="p-3.5 rounded-sm bg-card border border-border/40 text-left transition-all hover:border-primary/50 shadow-2xs flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-sm bg-[#c34e31]/10 text-[#c34e31] flex items-center justify-center font-bold shrink-0 group-hover:bg-[#c34e31] group-hover:text-white transition-colors">
            <Plus size={18} />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">Add Menu Item</p>
            <p className="text-xs text-muted-foreground mt-0.5">Publish to station</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onQuickAction("view-orders")}
          className="p-3.5 rounded-sm bg-card border border-border/40 text-left transition-all hover:border-primary/50 shadow-2xs flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-sm bg-blue-500/10 text-blue-600 flex items-center justify-center font-bold shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors">
            <Clock size={18} />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">Kitchen Queue</p>
            <p className="text-xs text-muted-foreground mt-0.5">{pendingOrders} active orders</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onQuickAction("stations")}
          className="p-3.5 rounded-sm bg-card border border-border/40 text-left transition-all hover:border-primary/50 shadow-2xs flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-sm bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
            <Store size={18} />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">Dining Stations</p>
            <p className="text-xs text-muted-foreground mt-0.5">{activeVendors} counters live</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onQuickAction("stock")}
          className="p-3.5 rounded-sm bg-card border border-border/40 text-left transition-all hover:border-primary/50 shadow-2xs flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-sm bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold shrink-0 group-hover:bg-amber-600 group-hover:text-white transition-colors">
            <CreditCard size={18} />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">Revenue Settled</p>
            <p className="text-xs text-muted-foreground mt-0.5">{paidRevenue}</p>
          </div>
        </button>
      </div>

      {/* Row 1 Metrics: Food delivery metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {/* Total Food Items */}
        <div className="p-3.5 rounded-sm bg-card border border-border/40 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-sm bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
            <Package size={18} />
          </div>
          <div>
            <p className="text-lg font-black text-foreground leading-none">
              {totalItems}
            </p>
            <p className="text-xs text-muted-foreground font-medium mt-1">Menu items</p>
          </div>
        </div>

        {/* Total Orders */}
        <div className="p-3.5 rounded-sm bg-card border border-border/40 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-sm bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0">
            <Clock size={18} />
          </div>
          <div>
            <p className="text-lg font-black text-foreground leading-none">
              {totalOrders}
            </p>
            <p className="text-xs text-muted-foreground font-medium mt-1">Total orders</p>
          </div>
        </div>

        {/* Delivered Orders */}
        <div className="p-3.5 rounded-sm bg-card border border-border/40 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-sm bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
            <Check size={18} />
          </div>
          <div>
            <p className="text-lg font-black text-foreground leading-none">
              {deliveredOrders}
            </p>
            <p className="text-xs text-muted-foreground font-medium mt-1">Delivered</p>
          </div>
        </div>

        {/* Cancelled Orders */}
        <div className="p-3.5 rounded-sm bg-card border border-border/40 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-sm bg-rose-500/10 text-rose-600 flex items-center justify-center shrink-0">
            <X size={18} />
          </div>
          <div>
            <p className="text-lg font-black text-foreground leading-none">
              {cancelledOrders}
            </p>
            <p className="text-xs text-muted-foreground font-medium mt-1">Cancelled</p>
          </div>
        </div>

        {/* Total Users */}
        <div className="p-3.5 rounded-sm bg-card border border-border/40 shadow-2xs flex items-center gap-3 col-span-2 sm:col-span-1">
          <div className="w-10 h-10 rounded-sm bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Users size={18} />
          </div>
          <div>
            <p className="text-lg font-black text-foreground leading-none">
              {totalUsers}
            </p>
            <p className="text-xs text-muted-foreground font-medium mt-1">Campus users</p>
          </div>
        </div>
      </div>
    </div>
  );
}
