"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface KitchenOrder {
  id: string;
  customer: string;
  customerAffiliation?: string;
  items: string;
  station: string;
  deliveryLocation: string;
  amount: string;
  status: "In Kitchen" | "Courier Dispatched" | "Ready for Pickup" | "Delivered" | "Cancelled" | string;
  orderTime: string;
}

interface KitchenQueueProps {
  orders: KitchenOrder[];
  onUpdateStatus?: (orderId: string, newStatus: KitchenOrder["status"]) => void;
  isDarkMode?: boolean;
}

export function LiveKitchenQueueTable({
  orders,
}: KitchenQueueProps) {
  const getStatusBadge = (status: KitchenOrder["status"]) => {
    switch (status) {
      case "Delivered":
        return "bg-emerald-500/10 text-emerald-700 border border-emerald-500/20";
      case "Ready for Pickup":
        return "bg-blue-500/10 text-blue-700 border border-blue-500/20";
      case "Courier Dispatched":
        return "bg-purple-500/10 text-purple-700 border border-purple-500/20";
      case "Cancelled":
        return "bg-rose-500/10 text-rose-700 border border-rose-500/20";
      default:
        return "bg-amber-500/10 text-amber-700 border border-amber-500/20";
    }
  };

  return (
    <div className="p-5 rounded-sm bg-card border border-border/40 shadow-2xs">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-foreground">
            Live Kitchen Prep & Delivery Dispatches
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Active campus dining stations and residence delivery routes
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-sm bg-[#c34e31]/10 text-[#c34e31] font-bold text-xs border border-[#c34e31]/20">
          {orders.length} Active Orders
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="text-xs text-muted-foreground uppercase font-bold tracking-wider border-b border-border/40 bg-muted/40">
              <th className="py-2.5 px-3">Order</th>
              <th className="py-2.5 px-3">Customer & Drop-off</th>
              <th className="py-2.5 px-3">Dishes Ordered</th>
              <th className="py-2.5 px-3">Dining Station</th>
              <th className="py-2.5 px-3">Amount</th>
              <th className="py-2.5 px-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/30">
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-muted/30 transition-colors">
                <td className="py-3 px-3 font-mono font-bold text-foreground text-xs">
                  {order.id}
                  <span className="block text-[11px] font-normal text-muted-foreground font-sans">
                    {order.orderTime}
                  </span>
                </td>
                <td className="py-3 px-3">
                  <div className="font-bold text-foreground text-sm">{order.customer}</div>
                  <div className="text-xs text-muted-foreground">{order.deliveryLocation}</div>
                </td>
                <td className="py-3 px-3 text-xs text-foreground/90 font-medium max-w-xs truncate">
                  {order.items}
                </td>
                <td className="py-3 px-3 text-xs font-semibold text-foreground">
                  {order.station}
                </td>
                <td className="py-3 px-3 font-black text-foreground text-sm">
                  {order.amount}
                </td>
                <td className="py-3 px-3 text-right">
                  <span
                    className={cn(
                      "inline-flex items-center px-2 py-0.5 rounded-sm text-xs font-bold",
                      getStatusBadge(order.status)
                    )}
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
