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
  Download,
  Eye,
  X,
  AlertTriangle,
  RefreshCw,
  ChevronRight,
  MapPin,
  Phone,
  FileText,
  Utensils,
  Check,
  Flame,
  ArrowRight,
  Trash2,
} from "@/lib/icons";
import { toast } from "@/components/ui";
import { cn } from "@/lib/utils";

interface OrdersViewProps {
  orderFilter?: string; // "orders-pending" | "orders-success" | "orders-all" | "orders"
}

export function DashboardOrdersView({
  orderFilter = "orders-all",
}: OrdersViewProps) {
  const [orders, setOrders] = useState<any[]>([]);
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    confirmed: 0,
    cooking: 0,
    outForDelivery: 0,
    delivered: 0,
    cancelled: 0,
  });

  // Filters
  const [statusTab, setStatusTab] = useState<string>(() => {
    if (orderFilter === "orders-pending") return "PENDING";
    if (orderFilter === "orders-success") return "DELIVERED";
    return "ALL";
  });

  useEffect(() => {
    if (orderFilter === "orders-pending") {
      setStatusTab("PENDING");
    } else if (orderFilter === "orders-success") {
      setStatusTab("DELIVERED");
    } else if (orderFilter === "orders-all") {
      setStatusTab("ALL");
    }
  }, [orderFilter]);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStation, setSelectedStation] = useState("ALL");
  const [selectedFulfillment, setSelectedFulfillment] = useState("ALL");

  // Selected Order for Detail Modal
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);

  // Status Change Confirmation Modal
  const [statusChangeTarget, setStatusChangeTarget] = useState<{
    orderId: string;
    orderNumber: string;
    nextStatus: string;
    label: string;
  } | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Delete Order State
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch orders
  const fetchOrders = async () => {
    setLoading(true);
    try {
      const url = new URL("/api/admin/orders", window.location.origin);
      if (statusTab !== "ALL") url.searchParams.set("status", statusTab);
      if (selectedStation !== "ALL") url.searchParams.set("restaurantId", selectedStation);
      if (searchQuery.trim()) url.searchParams.set("search", searchQuery.trim());

      const [ordersRes, vendorsRes] = await Promise.all([
        fetch(url.toString()),
        fetch("/api/admin/vendors"),
      ]);

      if (ordersRes.ok) {
        const data = await ordersRes.json();
        if (data?.orders) setOrders(data.orders);
        if (data?.stats) setStats(data.stats);
      }

      if (vendorsRes.ok) {
        const vData = await vendorsRes.json();
        if (vData?.restaurants) setRestaurants(vData.restaurants);
      }
    } catch (err) {
      console.error("Failed to load orders:", err);
      toast.error("Failed to load campus orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusTab, selectedStation]);

  // Debounced search trigger
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchOrders();
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Status Update Handler
  const handleConfirmStatusUpdate = async () => {
    if (!statusChangeTarget) return;
    setIsUpdatingStatus(true);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: statusChangeTarget.orderId,
          status: statusChangeTarget.nextStatus,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Status update failed");

      toast.success(`Order ${statusChangeTarget.orderNumber} set to ${statusChangeTarget.label}`);
      setStatusChangeTarget(null);

      // If detail modal is open with this order, update it
      if (selectedOrder && selectedOrder.id === statusChangeTarget.orderId) {
        setSelectedOrder((prev: any) => ({
          ...prev,
          status: statusChangeTarget.nextStatus,
        }));
      }

      fetchOrders();
    } catch (err: any) {
      toast.error(err.message || "Failed to update order status");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Delete Order Handler
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/admin/orders?id=${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to delete order");

      toast.success("Order record deleted");
      setDeleteTarget(null);
      if (selectedOrder?.id === deleteTarget.id) setSelectedOrder(null);
      fetchOrders();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete order");
    } finally {
      setIsDeleting(false);
    }
  };

  // Export Orders to CSV
  const handleExportCSV = () => {
    const headers = [
      "Order Number",
      "Date",
      "Customer",
      "Email",
      "Student ID",
      "Phone",
      "Affiliation",
      "Kitchen Station",
      "Status",
      "Fulfillment",
      "Drop-off Dorm",
      "Room",
      "Items Count",
      "Total (BDT)",
    ];

    const rows = orders.map((o) => [
      `"${o.orderNumber}"`,
      `"${new Date(o.createdAt).toLocaleString()}"`,
      `"${o.user?.firstName || ""} ${o.user?.lastName || ""}"`,
      `"${o.user?.email || ""}"`,
      `"${o.user?.studentId || "N/A"}"`,
      `"${o.user?.phone || "N/A"}"`,
      `"${o.user?.affiliation || "STUDENT"}"`,
      `"${o.restaurant?.name || ""}"`,
      o.status,
      o.fulfillment,
      `"${o.deliveryDorm || "Campus Counter"}"`,
      `"${o.deliveryRoom || ""}"`,
      o.items?.length || 0,
      o.total,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `campus_orders_${statusTab.toLowerCase()}_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Orders exported to CSV");
  };

  // Status Badge Helper
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING":
        return {
          bg: "bg-amber-500/10 text-amber-700 border-amber-500/30",
          dot: "bg-amber-500",
          label: "Pending Kitchen",
        };
      case "CONFIRMED":
        return {
          bg: "bg-blue-500/10 text-blue-700 border-blue-500/30",
          dot: "bg-blue-500",
          label: "Confirmed",
        };
      case "COOKING":
        return {
          bg: "bg-orange-500/10 text-orange-700 border-orange-500/30",
          dot: "bg-orange-500",
          label: "In Kitchen / Cooking",
        };
      case "READY_FOR_PICKUP":
        return {
          bg: "bg-purple-500/10 text-purple-700 border-purple-500/30",
          dot: "bg-purple-500",
          label: "Ready for Pickup",
        };
      case "OUT_FOR_DELIVERY":
        return {
          bg: "bg-sky-500/10 text-sky-700 border-sky-500/30",
          dot: "bg-sky-500",
          label: "Courier Dispatched",
        };
      case "DELIVERED":
        return {
          bg: "bg-emerald-500/10 text-emerald-700 border-emerald-500/30",
          dot: "bg-emerald-500",
          label: "Delivered & Complete",
        };
      case "CANCELLED":
        return {
          bg: "bg-rose-500/10 text-rose-700 border-rose-500/30",
          dot: "bg-rose-500",
          label: "Cancelled",
        };
      default:
        return {
          bg: "bg-muted text-muted-foreground border-border/40",
          dot: "bg-muted-foreground",
          label: status,
        };
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (selectedFulfillment === "DELIVERY" && o.fulfillment !== "DELIVERY") return false;
    if (selectedFulfillment === "PICKUP" && o.fulfillment !== "PICKUP") return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* 1. Header with Title & Stats Overview */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
              Campus Dining & Delivery Orders
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-black">
              {stats.total} Orders
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            Monitor real-time kitchen queues, verify student Dorm drop-offs, and advance order turnaround.
          </p>
        </div>

        {/* View Switcher Tabs matching sidebar sub-items */}
        <div className="flex items-center gap-1.5 p-1 bg-muted/60 rounded-sm border border-border/40 shrink-0">
          <button
            type="button"
            onClick={() => setStatusTab("ALL")}
            className={cn(
              "px-3 py-1.5 rounded-sm text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5",
              statusTab === "ALL"
                ? "bg-white text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <span>All Orders</span>
            <span className="text-xs px-1.5 py-0.2 rounded-full bg-muted font-normal">
              {stats.total}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setStatusTab("PENDING")}
            className={cn(
              "px-3 py-1.5 rounded-sm text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5",
              statusTab === "PENDING"
                ? "bg-white text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Clock size={14} className="text-amber-500" />
            <span>Pending</span>
            <span className="text-xs px-1.5 py-0.2 rounded-full bg-amber-500/10 text-amber-700 font-semibold">
              {stats.pending}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setStatusTab("COOKING")}
            className={cn(
              "px-3 py-1.5 rounded-sm text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5",
              statusTab === "COOKING"
                ? "bg-white text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Flame size={14} className="text-orange-500" />
            <span>Kitchen</span>
            <span className="text-xs px-1.5 py-0.2 rounded-full bg-orange-500/10 text-orange-700 font-semibold">
              {stats.cooking}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setStatusTab("DELIVERED")}
            className={cn(
              "px-3 py-1.5 rounded-sm text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5",
              statusTab === "DELIVERED"
                ? "bg-white text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <CheckCircle size={14} className="text-emerald-500" />
            <span>Completed</span>
            <span className="text-xs px-1.5 py-0.2 rounded-full bg-emerald-500/10 text-emerald-700 font-semibold">
              {stats.delivered}
            </span>
          </button>
        </div>
      </div>

      {/* 2. Control Toolbar: Search, Kitchen Filter, Fulfillment, Export, Refresh */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-3.5 bg-card rounded-sm border border-border/40 shadow-xs">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          {/* Search Input */}
          <div className="relative min-w-[220px] max-w-sm flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Order #, Student, Room, or Station..."
              className="w-full pl-9 pr-3 py-2 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30 transition-all font-medium"
            />
          </div>

          {/* Kitchen Station Dropdown */}
          <select
            value={selectedStation}
            onChange={(e) => setSelectedStation(e.target.value)}
            className="px-3 py-2 rounded-sm bg-muted/40 text-sm font-medium text-foreground border border-border/40 outline-none cursor-pointer"
          >
            <option value="ALL">All Kitchen Stations ({restaurants.length})</option>
            {restaurants.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>

          {/* Fulfillment Dropdown */}
          <select
            value={selectedFulfillment}
            onChange={(e) => setSelectedFulfillment(e.target.value)}
            className="px-3 py-2 rounded-sm bg-muted/40 text-sm font-medium text-foreground border border-border/40 outline-none cursor-pointer"
          >
            <option value="ALL">All Delivery Types</option>
            <option value="DELIVERY">Dorm Delivery</option>
            <option value="PICKUP">Counter Pickup</option>
          </select>
        </div>

        {/* Action Buttons: Export & Refresh */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={fetchOrders}
            disabled={loading}
            className="p-2 rounded-sm bg-muted hover:bg-muted/80 text-foreground text-sm font-semibold border border-border/40 transition-all cursor-pointer shadow-2xs"
            title="Refresh order queue"
          >
            <RefreshCw size={15} className={cn(loading && "animate-spin text-primary")} />
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-sm bg-muted hover:bg-muted/80 text-foreground text-sm font-semibold border border-border/40 transition-all flex items-center gap-2 cursor-pointer shadow-2xs"
          >
            <Download size={15} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* 3. Orders Table View */}
      {loading ? (
        <div className="py-24 text-center text-sm font-medium text-muted-foreground bg-card rounded-sm border border-border/40">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          Loading orders queue...
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="py-20 text-center bg-card rounded-sm border border-border/40 p-6">
          <Clock className="w-12 h-12 text-muted-foreground/40 mx-auto mb-3" />
          <h3 className="text-base font-bold text-foreground">No Orders Found</h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">
            {searchQuery
              ? `No orders match your query "${searchQuery}".`
              : statusTab !== "ALL"
              ? `No orders are currently in ${statusTab} status.`
              : "No orders have been placed yet."}
          </p>
        </div>
      ) : (
        <div className="bg-card rounded-sm border border-border/40 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-muted/60 text-muted-foreground text-xs uppercase font-bold tracking-wider border-b border-border/40">
                  <th className="py-3 px-4">Order Details</th>
                  <th className="py-3 px-4">Student / Customer</th>
                  <th className="py-3 px-4">Station / Kitchen</th>
                  <th className="py-3 px-4">Fulfillment / Drop-off</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30 text-sm">
                {filteredOrders.map((o) => {
                  const badge = getStatusBadge(o.status);
                  return (
                    <tr
                      key={o.id}
                      className="hover:bg-muted/30 transition-colors group cursor-pointer"
                      onClick={() => setSelectedOrder(o)}
                    >
                      {/* Order Details */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <span className="font-mono font-bold text-foreground text-sm flex items-center gap-1.5">
                            {o.orderNumber}
                          </span>
                          <span className="text-xs text-muted-foreground mt-0.5">
                            {new Date(o.createdAt).toLocaleDateString([], {
                              month: "short",
                              day: "numeric",
                            })}{" "}
                            •{" "}
                            {new Date(o.createdAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                          <span className="text-[11px] text-muted-foreground/80 font-medium mt-0.5">
                            {o.items?.length || 0} item(s) ordered
                          </span>
                        </div>
                      </td>

                      {/* Customer Info */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-foreground text-sm">
                            {o.user?.firstName} {o.user?.lastName}
                          </span>
                          <span className="text-xs text-muted-foreground font-mono">
                            {o.user?.studentId || o.user?.email}
                          </span>
                          <span className="text-[11px] text-primary font-semibold mt-0.5">
                            {o.user?.affiliation || "STUDENT"}
                          </span>
                        </div>
                      </td>

                      {/* Station */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                          <Store size={14} className="text-[#c34e31] shrink-0" />
                          <span className="truncate max-w-[150px]">
                            {o.restaurant?.name || "Campus Kitchen"}
                          </span>
                        </div>
                      </td>

                      {/* Fulfillment */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                            {o.fulfillment === "DELIVERY" ? (
                              <Bike size={13} className="text-emerald-600 shrink-0" />
                            ) : (
                              <Store size={13} className="text-sky-600 shrink-0" />
                            )}
                            <span>{o.fulfillment === "DELIVERY" ? "Dorm Delivery" : "Counter Pickup"}</span>
                          </div>
                          {o.deliveryDorm && (
                            <span className="text-xs text-muted-foreground mt-0.5">
                              {o.deliveryDorm} {o.deliveryRoom ? `(Room ${o.deliveryRoom})` : ""}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Amount */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <span className="text-base font-black text-foreground">
                            ৳{o.total}
                          </span>
                          <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                            <CreditCard size={10} /> Smart Pay
                          </span>
                        </div>
                      </td>

                      {/* Status Badge */}
                      <td className="py-3.5 px-4">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border",
                            badge.bg
                          )}
                        >
                          <span className={cn("w-2 h-2 rounded-full", badge.dot)} />
                          <span>{badge.label}</span>
                        </span>
                      </td>

                      {/* Quick Advance Actions */}
                      <td
                        className="py-3.5 px-4 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-end gap-1.5">
                          {o.status === "PENDING" && (
                            <button
                              type="button"
                              onClick={() =>
                                setStatusChangeTarget({
                                  orderId: o.id,
                                  orderNumber: o.orderNumber,
                                  nextStatus: "CONFIRMED",
                                  label: "Confirmed",
                                })
                              }
                              className="px-2.5 py-1.5 rounded-sm bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all border-0 cursor-pointer"
                              title="Accept & Confirm Order"
                            >
                              Confirm
                            </button>
                          )}

                          {o.status === "CONFIRMED" && (
                            <button
                              type="button"
                              onClick={() =>
                                setStatusChangeTarget({
                                  orderId: o.id,
                                  orderNumber: o.orderNumber,
                                  nextStatus: "COOKING",
                                  label: "In Kitchen / Cooking",
                                })
                              }
                              className="px-2.5 py-1.5 rounded-sm bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold transition-all border-0 cursor-pointer"
                              title="Send to kitchen stove"
                            >
                              Kitchen
                            </button>
                          )}

                          {o.status === "COOKING" && (
                            <button
                              type="button"
                              onClick={() =>
                                setStatusChangeTarget({
                                  orderId: o.id,
                                  orderNumber: o.orderNumber,
                                  nextStatus: "OUT_FOR_DELIVERY",
                                  label: "Courier Dispatched",
                                })
                              }
                              className="px-2.5 py-1.5 rounded-sm bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition-all border-0 cursor-pointer"
                              title="Dispatch delivery courier"
                            >
                              Dispatch
                            </button>
                          )}

                          {o.status === "OUT_FOR_DELIVERY" && (
                            <button
                              type="button"
                              onClick={() =>
                                setStatusChangeTarget({
                                  orderId: o.id,
                                  orderNumber: o.orderNumber,
                                  nextStatus: "DELIVERED",
                                  label: "Delivered",
                                })
                              }
                              className="px-2.5 py-1.5 rounded-sm bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all border-0 cursor-pointer"
                              title="Confirm delivery drop-off"
                            >
                              Delivered
                            </button>
                          )}

                          {/* View Detail Button */}
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(o)}
                            className="p-1.5 rounded-sm bg-muted/60 hover:bg-muted text-foreground transition-colors border-0 cursor-pointer"
                            title="Inspect Order Details"
                          >
                            <Eye size={14} />
                          </button>

                          {/* Delete Button */}
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(o)}
                            className="p-1.5 rounded-sm bg-muted/60 hover:bg-red-500/15 hover:text-red-600 text-muted-foreground transition-colors border-0 cursor-pointer"
                            title="Delete Order Record"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. MODAL: Order Detail & Items Breakdown */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card w-full max-w-2xl rounded-sm p-6 shadow-xl border border-border/40 space-y-4 max-h-[92vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-3 border-b border-border/40">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-black text-foreground">
                    Order Details: {selectedOrder.orderNumber}
                  </h3>
                  <span
                    className={cn(
                      "px-2.5 py-0.5 rounded-full text-xs font-bold border",
                      getStatusBadge(selectedOrder.status).bg
                    )}
                  >
                    {getStatusBadge(selectedOrder.status).label}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Placed on {new Date(selectedOrder.createdAt).toLocaleString()}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="w-7 h-7 rounded-full bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center transition-colors cursor-pointer border-0"
              >
                <X size={15} />
              </button>
            </div>

            {/* Customer & Location Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3.5 bg-muted/40 rounded-sm border border-border/40 text-sm">
              <div className="space-y-1">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">
                  Student / Customer
                </span>
                <div className="font-bold text-foreground">
                  {selectedOrder.user?.firstName} {selectedOrder.user?.lastName}
                </div>
                <div className="text-xs text-muted-foreground">
                  Email: {selectedOrder.user?.email}
                </div>
                {selectedOrder.user?.phone && (
                  <div className="text-xs text-muted-foreground">
                    Phone: {selectedOrder.user?.phone}
                  </div>
                )}
                <div className="text-xs text-primary font-semibold">
                  Affiliation: {selectedOrder.user?.affiliation || "STUDENT"} (ID: {selectedOrder.user?.studentId || "N/A"})
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">
                  Fulfillment & Location
                </span>
                <div className="font-bold text-foreground flex items-center gap-1.5">
                  <Store size={14} className="text-[#c34e31]" />
                  <span>{selectedOrder.restaurant?.name}</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  Location: {selectedOrder.restaurant?.address}
                </div>
                <div className="text-xs text-foreground font-semibold flex items-center gap-1 pt-1">
                  <Bike size={13} className="text-emerald-600" />
                  <span>
                    {selectedOrder.fulfillment === "DELIVERY"
                      ? `Drop-off: ${selectedOrder.deliveryDorm || "Campus Dorm"} (Room ${selectedOrder.deliveryRoom || "Lobby"})`
                      : "Counter Pickup at Station"}
                  </span>
                </div>
              </div>
            </div>

            {/* Order Items Table */}
            <div>
              <h4 className="text-sm font-bold text-foreground mb-2 flex items-center gap-1.5">
                <Utensils size={15} className="text-[#c34e31]" />
                <span>Dishes in Order ({selectedOrder.items?.length || 0})</span>
              </h4>

              <div className="rounded-sm border border-border/40 overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-muted/60 text-xs font-bold text-muted-foreground uppercase">
                    <tr>
                      <th className="py-2.5 px-3">Item</th>
                      <th className="py-2.5 px-3 text-center">Qty</th>
                      <th className="py-2.5 px-3 text-right">Price</th>
                      <th className="py-2.5 px-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/30">
                    {selectedOrder.items?.map((item: any) => (
                      <tr key={item.id} className="hover:bg-muted/20">
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-2.5">
                            {item.meal?.image && (
                              <img
                                src={item.meal.image}
                                alt={item.meal.name}
                                className="w-10 h-10 rounded-sm object-cover bg-muted shrink-0"
                              />
                            )}
                            <div>
                              <span className="font-bold text-foreground block">
                                {item.meal?.name || "Custom Meal"}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-center font-bold text-foreground">
                          {item.quantity}x
                        </td>
                        <td className="py-2.5 px-3 text-right text-muted-foreground">
                          ৳{item.price}
                        </td>
                        <td className="py-2.5 px-3 text-right font-black text-foreground">
                          ৳{(item.price * item.quantity).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Cost Summary */}
            <div className="p-3.5 bg-muted/40 rounded-sm border border-border/40 space-y-1.5 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>৳{selectedOrder.subtotal?.toFixed(2) || selectedOrder.total}</span>
              </div>
              {selectedOrder.discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Student Discount</span>
                  <span>-৳{selectedOrder.discount.toFixed(2)}</span>
                </div>
              )}
              {selectedOrder.deliveryFee > 0 && (
                <div className="flex justify-between text-muted-foreground">
                  <span>Delivery Fee</span>
                  <span>৳{selectedOrder.deliveryFee.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-black text-foreground pt-1.5 border-t border-border/40">
                <span>Total Paid</span>
                <span>৳{selectedOrder.total?.toFixed(2)}</span>
              </div>
            </div>

            {/* Quick Status Advance Actions in Modal */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-border/40">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-muted-foreground">Update Status:</span>
                {["PENDING", "CONFIRMED", "COOKING", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"].map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      disabled={selectedOrder.status === st}
                      onClick={() =>
                        setStatusChangeTarget({
                          orderId: selectedOrder.id,
                          orderNumber: selectedOrder.orderNumber,
                          nextStatus: st,
                          label: getStatusBadge(st).label,
                        })
                      }
                      className={cn(
                        "px-2.5 py-1 rounded-sm text-xs font-bold transition-all border-0 cursor-pointer",
                        selectedOrder.status === st
                          ? "bg-primary text-white"
                          : "bg-muted hover:bg-muted/80 text-foreground"
                      )}
                    >
                      {st === "OUT_FOR_DELIVERY" ? "Courier" : st}
                    </button>
                  )
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-1.5 rounded-sm bg-muted hover:bg-muted/80 text-foreground text-sm font-bold border-0 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. MODAL: Confirm Status Transition */}
      {statusChangeTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card w-full max-w-md rounded-sm p-5 shadow-xl border border-border/40 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2 text-foreground font-bold">
                <Clock size={18} className="text-[#c34e31]" />
                <h3 className="text-base">Advance Order Status</h3>
              </div>
              <button
                type="button"
                onClick={() => setStatusChangeTarget(null)}
                className="w-7 h-7 rounded-full bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center transition-colors cursor-pointer border-0"
              >
                <X size={15} />
              </button>
            </div>

            <p className="text-sm text-muted-foreground">
              Update order <strong className="text-foreground">{statusChangeTarget.orderNumber}</strong> status to{" "}
              <strong className="text-primary">{statusChangeTarget.label}</strong>?
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setStatusChangeTarget(null)}
                className="px-3.5 py-1.5 rounded-sm bg-muted hover:bg-muted/80 text-foreground text-sm font-bold border-0 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmStatusUpdate}
                disabled={isUpdatingStatus}
                className="px-4 py-1.5 rounded-sm bg-[#c34e31] hover:bg-[#a83c22] text-white text-sm font-bold border-0 cursor-pointer flex items-center gap-1.5"
              >
                <Check size={14} />
                <span>{isUpdatingStatus ? "Updating..." : "Confirm Update"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. MODAL: Delete Order Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card w-full max-w-md rounded-sm p-5 shadow-xl border border-border/40 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2 text-red-600 font-bold">
                <AlertTriangle size={18} />
                <h3 className="text-base text-foreground">Delete Order Record</h3>
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="w-7 h-7 rounded-full bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center transition-colors cursor-pointer border-0"
              >
                <X size={15} />
              </button>
            </div>

            <p className="text-sm text-muted-foreground">
              Are you sure you want to permanently delete order{" "}
              <strong className="text-foreground">{deleteTarget.orderNumber}</strong>? This action cannot be undone.
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-3.5 py-1.5 rounded-sm bg-muted hover:bg-muted/80 text-foreground text-sm font-bold border-0 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-4 py-1.5 rounded-sm bg-red-600 hover:bg-red-700 text-white text-sm font-bold border-0 cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 size={14} />
                <span>{isDeleting ? "Deleting..." : "Delete Order"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
