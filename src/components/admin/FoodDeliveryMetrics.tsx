"use client";

import React from "react";
import {
  Package,
  Clock,
  Check,
  X,
  BarChart,
  Store,
  Users,
  AlertCircle,
  Plus,
  CreditCard,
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
  isDarkMode = false,
}: FoodMetricsProps) {
  return (
    <div className="space-y-4">
      {/* 4 Quick Action Cards tailored for Food Delivery Operations */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          onClick={() => onQuickAction("add-item")}
          className={`p-3.5 rounded-xl text-left transition-all hover:scale-[1.01] flex items-center gap-3 ${
            isDarkMode ? "bg-[#202024] hover:bg-zinc-800" : "bg-white hover:bg-zinc-50 shadow-sm"
          }`}
        >
          <div className="w-9 h-9 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
            <Plus size={18} />
          </div>
          <div>
            <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">Add Meal / Item</p>
            <p className="text-[11px] text-zinc-400">Add to dining station</p>
          </div>
        </button>

        <button
          onClick={() => onQuickAction("view-orders")}
          className={`p-3.5 rounded-xl text-left transition-all hover:scale-[1.01] flex items-center gap-3 ${
            isDarkMode ? "bg-[#202024] hover:bg-zinc-800" : "bg-white hover:bg-zinc-50 shadow-sm"
          }`}
        >
          <div className="w-9 h-9 rounded-lg bg-blue-500/10 text-blue-600 flex items-center justify-center font-bold">
            <Clock size={18} />
          </div>
          <div>
            <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">Live Kitchen Queue</p>
            <p className="text-[11px] text-zinc-400">{pendingOrders} active in prep</p>
          </div>
        </button>

        <button
          onClick={() => onQuickAction("stations")}
          className={`p-3.5 rounded-xl text-left transition-all hover:scale-[1.01] flex items-center gap-3 ${
            isDarkMode ? "bg-[#202024] hover:bg-zinc-800" : "bg-white hover:bg-zinc-50 shadow-sm"
          }`}
        >
          <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold">
            <Store size={18} />
          </div>
          <div>
            <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">Dining Stations</p>
            <p className="text-[11px] text-zinc-400">{activeVendors} counters active</p>
          </div>
        </button>

        <button
          onClick={() => onQuickAction("stock")}
          className={`p-3.5 rounded-xl text-left transition-all hover:scale-[1.01] flex items-center gap-3 ${
            isDarkMode ? "bg-[#202024] hover:bg-zinc-800" : "bg-white hover:bg-zinc-50 shadow-sm"
          }`}
        >
          <div className="w-9 h-9 rounded-lg bg-orange-500/10 text-orange-600 flex items-center justify-center font-bold">
            <AlertCircle size={18} />
          </div>
          <div>
            <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">Stock & Ingredients</p>
            <p className="text-[11px] text-zinc-400">All supplies in stock</p>
          </div>
        </button>
      </div>

      {/* Row 1 Metrics: Food delivery metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {/* Total Food Items */}
        <div
          className={`p-3.5 rounded-xl flex items-center gap-3 ${
            isDarkMode ? "bg-[#202024]" : "bg-white shadow-sm"
          }`}
        >
          <div className="w-9 h-9 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
            <Package size={17} />
          </div>
          <div>
            <p className="text-lg font-extrabold text-zinc-900 dark:text-white leading-none">
              {totalItems}
            </p>
            <p className="text-[11px] text-zinc-400 font-semibold mt-1">Menu items</p>
          </div>
        </div>

        {/* Total Orders */}
        <div
          className={`p-3.5 rounded-xl flex items-center gap-3 ${
            isDarkMode ? "bg-[#202024]" : "bg-white shadow-sm"
          }`}
        >
          <div className="w-9 h-9 rounded-lg bg-orange-500/10 text-orange-600 flex items-center justify-center shrink-0">
            <Clock size={17} />
          </div>
          <div>
            <p className="text-lg font-extrabold text-zinc-900 dark:text-white leading-none">
              {totalOrders}
            </p>
            <p className="text-[11px] text-zinc-400 font-semibold mt-1">Total orders</p>
          </div>
        </div>

        {/* Delivered Orders */}
        <div
          className={`p-3.5 rounded-xl flex items-center gap-3 ${
            isDarkMode ? "bg-[#202024]" : "bg-white shadow-sm"
          }`}
        >
          <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
            <Check size={17} />
          </div>
          <div>
            <p className="text-lg font-extrabold text-zinc-900 dark:text-white leading-none">
              {deliveredOrders}
            </p>
            <p className="text-[11px] text-zinc-400 font-semibold mt-1">Delivered</p>
          </div>
        </div>

        {/* Cancelled */}
        <div
          className={`p-3.5 rounded-xl flex items-center gap-3 ${
            isDarkMode ? "bg-[#202024]" : "bg-white shadow-sm"
          }`}
        >
          <div className="w-9 h-9 rounded-lg bg-red-500/10 text-red-600 flex items-center justify-center shrink-0">
            <X size={17} />
          </div>
          <div>
            <p className="text-lg font-extrabold text-zinc-900 dark:text-white leading-none">
              {cancelledOrders}
            </p>
            <p className="text-[11px] text-zinc-400 font-semibold mt-1">Cancelled</p>
          </div>
        </div>

        {/* Paid Revenue */}
        <div
          className={`p-3.5 rounded-xl flex items-center gap-3 col-span-2 sm:col-span-1 ${
            isDarkMode ? "bg-[#202024]" : "bg-white shadow-sm"
          }`}
        >
          <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
            <BarChart size={17} />
          </div>
          <div>
            <p className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 leading-none">
              {paidRevenue}
            </p>
            <p className="text-[11px] text-zinc-400 font-semibold mt-1">Daily revenue</p>
          </div>
        </div>
      </div>

      {/* Row 2 Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Dining Counters / Vendors */}
        <div
          className={`p-3.5 rounded-xl flex items-center gap-3 ${
            isDarkMode ? "bg-[#202024]" : "bg-white shadow-sm"
          }`}
        >
          <div className="w-9 h-9 rounded-lg bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0">
            <Store size={17} />
          </div>
          <div>
            <p className="text-lg font-extrabold text-zinc-900 dark:text-white leading-none">
              {activeVendors}
            </p>
            <p className="text-[11px] text-zinc-400 font-semibold mt-1">Dining stations</p>
          </div>
        </div>

        {/* Campus Members */}
        <div
          className={`p-3.5 rounded-xl flex items-center gap-3 ${
            isDarkMode ? "bg-[#202024]" : "bg-white shadow-sm"
          }`}
        >
          <div className="w-9 h-9 rounded-lg bg-purple-500/10 text-purple-600 flex items-center justify-center shrink-0">
            <Users size={17} />
          </div>
          <div>
            <p className="text-lg font-extrabold text-zinc-900 dark:text-white leading-none">
              {totalUsers}
            </p>
            <p className="text-[11px] text-zinc-400 font-semibold mt-1">Campus eaters</p>
          </div>
        </div>

        {/* In-Kitchen Active Queue */}
        <div
          className={`p-3.5 rounded-xl flex items-center gap-3 ${
            isDarkMode ? "bg-[#202024]" : "bg-white shadow-sm"
          }`}
        >
          <div className="w-9 h-9 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
            <Clock size={17} />
          </div>
          <div>
            <p className="text-lg font-extrabold text-zinc-900 dark:text-white leading-none">
              {pendingOrders}
            </p>
            <p className="text-[11px] text-zinc-400 font-semibold mt-1">Orders in prep</p>
          </div>
        </div>

        {/* Courier Handover */}
        <div
          className={`p-3.5 rounded-xl flex items-center gap-3 ${
            isDarkMode ? "bg-[#202024]" : "bg-white shadow-sm"
          }`}
        >
          <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
            <CreditCard size={17} />
          </div>
          <div>
            <p className="text-lg font-extrabold text-zinc-900 dark:text-white leading-none">
              100%
            </p>
            <p className="text-[11px] text-zinc-400 font-semibold mt-1">Digital payments</p>
          </div>
        </div>
      </div>
    </div>
  );
}
