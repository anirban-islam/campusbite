"use client";

import React, { useState, useEffect } from "react";
import {
  Clock,
  Search,
  CheckCircle,
  Store,
  Bike,
  CreditCard,
  User,
  Filter,
} from "@/lib/icons";
import { toast } from "@/components/ui";
import { cn } from "@/lib/utils";

interface OrdersViewProps {
  orderFilter?: string; // "orders-pending" | "orders-success" | "orders-all"
}

export function DashboardOrdersView({ orderFilter = "orders-all" }: OrdersViewProps) {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusTab, setStatusTab] = useState<string>(
    orderFilter === "orders-pending"
      ? "PENDING"
      : orderFilter === "orders-success"
      ? "DELIVERED"
      : "ALL"
  );

  const fetchOrders = () => {
    setLoading(true);
    fetch(`/api/admin/orders?status=${statusTab}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.orders) {
          setOrders(data.orders);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders();
  }, [statusTab]);

  const handleUpdateStatus = async (orderId: string, nextStatus: string) => {
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status: nextStatus }),
      });
      if (res.ok) {
        toast.success(`Order marked as ${nextStatus}`);
        fetchOrders();
      }
    } catch {
      toast.error("Failed to update status");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
            Campus Meal Orders
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Track kitchen preparation queues, courier dispatch, and completed deliveries.
          </p>
        </div>

        {/* Status Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          {["ALL", "PENDING", "CONFIRMED", "COOKING", "DELIVERED"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusTab(st)}
              className={cn(
                "px-3 py-1.5 rounded-md text-xs font-bold transition-all border-0 cursor-pointer",
                statusTab === st
                  ? "bg-primary text-white shadow-xs"
                  : "bg-muted/40 text-muted-foreground hover:text-foreground"
              )}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-xs text-muted-foreground">
          Loading order queues...
        </div>
      ) : orders.length === 0 ? (
        <div className="py-16 text-center bg-card rounded-xl border border-border/40">
          <Clock className="w-10 h-10 text-muted-foreground/40 mx-auto mb-2" />
          <h3 className="text-sm font-bold text-foreground">No orders in this queue</h3>
          <p className="text-xs text-muted-foreground mt-1">New student orders will appear live</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {orders.map((o) => (
            <div
              key={o.id}
              className="p-5 rounded-xl bg-card border border-border/40 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-foreground text-sm">
                    {o.orderNumber}
                  </span>
                  <span
                    className={cn(
                      "px-2 py-0.5 rounded-md text-[10px] font-bold uppercase",
                      o.status === "DELIVERED"
                        ? "bg-emerald-500/10 text-emerald-600"
                        : o.status === "PENDING"
                        ? "bg-amber-500/10 text-amber-600"
                        : "bg-primary/10 text-primary"
                    )}
                  >
                    {o.status}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    • {new Date(o.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <User size={13} className="text-primary" />
                    <span className="font-semibold text-foreground">
                      {o.user?.firstName} {o.user?.lastName}
                    </span>
                  </div>
                  <span>•</span>
                  <div className="flex items-center gap-1">
                    <Store size={13} className="text-primary" />
                    <span>{o.restaurant?.name}</span>
                  </div>
                </div>

                {o.deliveryDorm && (
                  <div className="flex items-center gap-1 text-xs text-stone-600 dark:text-stone-300 font-medium">
                    <Bike size={13} className="text-emerald-600" />
                    <span>Dorm Drop-off: {o.deliveryDorm} ({o.deliveryRoom || "Lobby"})</span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-4 self-end md:self-auto">
                <div className="text-right">
                  <div className="text-base font-black text-foreground">৳{o.total}</div>
                  <div className="text-[10px] text-muted-foreground">Smart Pay</div>
                </div>

                {o.status === "PENDING" && (
                  <button
                    type="button"
                    onClick={() => handleUpdateStatus(o.id, "COOKING")}
                    className="px-3.5 py-1.5 rounded-md bg-primary hover:bg-primary/90 text-white text-xs font-bold transition-all shadow-xs border-0 cursor-pointer"
                  >
                    Send to Kitchen
                  </button>
                )}

                {o.status === "COOKING" && (
                  <button
                    type="button"
                    onClick={() => handleUpdateStatus(o.id, "DELIVERED")}
                    className="px-3.5 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-xs border-0 cursor-pointer"
                  >
                    Mark Delivered
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
