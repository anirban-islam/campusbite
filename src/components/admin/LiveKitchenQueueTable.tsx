"use client";

import React from "react";
import { Badge } from "@/components/ui";

export interface KitchenOrder {
  id: string;
  customer: string;
  customerAffiliation?: string;
  items: string;
  station: string;
  deliveryLocation: string;
  amount: string;
  status: "In Kitchen" | "Courier Dispatched" | "Ready for Pickup" | "Delivered" | "Cancelled";
  orderTime: string;
}

interface KitchenQueueProps {
  orders: KitchenOrder[];
  onUpdateStatus?: (orderId: string, newStatus: KitchenOrder["status"]) => void;
  isDarkMode?: boolean;
}

export function LiveKitchenQueueTable({
  orders,
  onUpdateStatus,
  isDarkMode = false,
}: KitchenQueueProps) {
  const getStatusBadgeClass = (status: KitchenOrder["status"]) => {
    switch (status) {
      case "Delivered":
        return "bg-emerald-500/10 text-emerald-600";
      case "Ready for Pickup":
        return "bg-blue-500/10 text-blue-600";
      case "Courier Dispatched":
        return "bg-purple-500/10 text-purple-600";
      case "Cancelled":
        return "bg-red-500/10 text-red-600";
      default:
        return "bg-amber-500/10 text-amber-600";
    }
  };

  return (
    <div
      className={`p-5 rounded-xl ${
        isDarkMode ? "bg-[#202024]" : "bg-white shadow-sm"
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
            Live Kitchen Prep & Delivery Dispatches
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            Active campus dining stations and residence delivery routes
          </p>
        </div>
        <Badge variant="outline" className="border-0 bg-[#c34e31]/10 text-[#c34e31] font-bold text-xs rounded-md">
          {orders.length} Active Orders
        </Badge>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="text-zinc-400 border-b border-zinc-100 dark:border-zinc-800">
              <th className="pb-2.5 font-semibold">Order</th>
              <th className="pb-2.5 font-semibold">Customer & Delivery Drop</th>
              <th className="pb-2.5 font-semibold">Meal Items</th>
              <th className="pb-2.5 font-semibold">Station</th>
              <th className="pb-2.5 font-semibold">Amount</th>
              <th className="pb-2.5 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30">
                <td className="py-3 font-bold text-[#c34e31]">
                  {order.id}
                  <span className="block text-[10px] text-zinc-400 font-normal">{order.orderTime}</span>
                </td>
                <td className="py-3">
                  <div className="flex items-center gap-1.5">
                    <p className="font-bold text-zinc-900 dark:text-white">{order.customer}</p>
                    {order.customerAffiliation && (
                      <span className="px-1 py-0.2 rounded text-[9px] font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                        {order.customerAffiliation}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-400 truncate max-w-xs">{order.deliveryLocation}</p>
                </td>
                <td className="py-3 text-zinc-700 dark:text-zinc-300 font-medium max-w-xs truncate">
                  {order.items}
                </td>
                <td className="py-3 text-zinc-600 dark:text-zinc-400 text-[11px]">
                  {order.station}
                </td>
                <td className="py-3 font-bold text-zinc-900 dark:text-white">{order.amount}</td>
                <td className="py-3">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${getStatusBadgeClass(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
