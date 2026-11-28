"use client";

import React, { useState, useEffect } from "react";
import {
  Tag,
  Plus,
  CheckCircle,
  Edit,
  Trash2,
  X,
  Search,
  Download,
  RefreshCw,
  AlertTriangle,
  Clock,
  Sparkles,
  CreditCard,
  Check,
} from "@/lib/icons";
import { toast } from "@/components/ui";
import { cn } from "@/lib/utils";

export function DashboardDiscountsView() {
  const [discounts, setDiscounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusTab, setStatusTab] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
  });

  // Modal State for Add & Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDiscount, setEditingDiscount] = useState<any | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    code: "",
    title: "",
    description: "",
    type: "PERCENTAGE",
    value: "10",
    minOrder: "80",
    maxDiscount: "",
    expiresAt: "",
    isActive: true,
  });

  // Delete Modal State
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Load Discounts
  const loadDiscounts = async () => {
    setLoading(true);
    try {
      const url = new URL("/api/admin/discounts", window.location.origin);
      if (statusTab === "ACTIVE") url.searchParams.set("status", "active");
      if (statusTab === "INACTIVE") url.searchParams.set("status", "inactive");
      if (searchQuery.trim()) url.searchParams.set("search", searchQuery.trim());

      const res = await fetch(url.toString());
      if (res.ok) {
        const data = await res.json();
        if (data?.discounts) setDiscounts(data.discounts);
        if (data?.stats) setStats(data.stats);
      }
    } catch (err) {
      console.error("Failed to load discounts:", err);
      toast.error("Failed to load discounts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDiscounts();
  }, [statusTab]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadDiscounts();
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Modal Open Handlers
  const handleOpenAdd = () => {
    setEditingDiscount(null);
    setFormData({
      code: "",
      title: "",
      description: "",
      type: "PERCENTAGE",
      value: "10",
      minOrder: "80",
      maxDiscount: "",
      expiresAt: "",
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (d: any) => {
    setEditingDiscount(d);
    setFormData({
      code: d.code,
      title: d.title,
      description: d.description || "",
      type: d.type || "PERCENTAGE",
      value: d.value.toString(),
      minOrder: d.minOrder ? d.minOrder.toString() : "0",
      maxDiscount: d.maxDiscount ? d.maxDiscount.toString() : "",
      expiresAt: d.expiresAt ? new Date(d.expiresAt).toISOString().slice(0, 10) : "",
      isActive: d.isActive ?? true,
    });
    setIsModalOpen(true);
  };

  // Toggle Status Handler
  const handleToggleStatus = async (discount: any) => {
    try {
      const nextActive = !discount.isActive;
      const res = await fetch("/api/admin/discounts", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: discount.id, isActive: nextActive }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to update status");

      setDiscounts((prev) =>
        prev.map((d) => (d.id === discount.id ? { ...d, isActive: nextActive } : d))
      );
      toast.success(
        nextActive
          ? `Coupon ${discount.code} activated`
          : `Coupon ${discount.code} deactivated`
      );
      loadDiscounts();
    } catch (err: any) {
      toast.error(err.message || "Failed to update status");
    }
  };

  // Save Add/Edit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.code.trim() || !formData.title.trim() || !formData.value) {
      toast.error("Please enter coupon code, title, and value");
      return;
    }

    try {
      setIsSaving(true);
      if (editingDiscount) {
        const res = await fetch("/api/admin/discounts", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editingDiscount.id, ...formData }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Failed to update discount");

        toast.success(`Coupon ${formData.code.toUpperCase()} updated successfully`);
      } else {
        const res = await fetch("/api/admin/discounts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Failed to create discount");

        toast.success(`Coupon ${formData.code.toUpperCase()} created successfully`);
      }
      setIsModalOpen(false);
      loadDiscounts();
    } catch (err: any) {
      toast.error(err.message || "Error saving discount");
    } finally {
      setIsSaving(false);
    }
  };

  // Delete Action
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      const res = await fetch(`/api/admin/discounts?id=${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to delete discount");

      toast.success(`Coupon ${deleteTarget.code} deleted`);
      setDeleteTarget(null);
      loadDiscounts();
    } catch (err: any) {
      toast.error(err.message || "Error deleting coupon");
    } finally {
      setIsDeleting(false);
    }
  };

  // CSV Export
  const handleExportCSV = () => {
    const headers = [
      "Coupon Code",
      "Title",
      "Discount Type",
      "Value",
      "Min Order (BDT)",
      "Max Cap (BDT)",
      "Status",
      "Expiry Date",
      "Description",
    ];

    const rows = discounts.map((d) => [
      `"${d.code}"`,
      `"${d.title}"`,
      d.type,
      d.type === "PERCENTAGE" ? `${d.value}%` : `৳${d.value}`,
      d.minOrder || 0,
      d.maxDiscount || "None",
      d.isActive ? "Active" : "Inactive",
      d.expiresAt ? new Date(d.expiresAt).toLocaleDateString() : "Never",
      `"${(d.description || "").replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `campus_discounts_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Discounts exported to CSV");
  };

  return (
    <div className="space-y-6">
      {/* 1. Top Header & Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
              Campus Discounts & Promo Vouchers
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-black">
              {stats.total} Coupons
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            Configure student promo codes, minimum spend thresholds, student smart-pay perks, and seasonal campaign discounts.
          </p>
        </div>

        {/* View Switcher Tabs */}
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
            <span>All Coupons</span>
            <span className="text-xs px-1.5 py-0.2 rounded-full bg-muted font-normal">
              {stats.total}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setStatusTab("ACTIVE")}
            className={cn(
              "px-3 py-1.5 rounded-sm text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5",
              statusTab === "ACTIVE"
                ? "bg-white text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <CheckCircle size={14} className="text-emerald-500" />
            <span>Active & Redeemable</span>
            <span className="text-xs px-1.5 py-0.2 rounded-full bg-emerald-500/10 text-emerald-700 font-semibold">
              {stats.active}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setStatusTab("INACTIVE")}
            className={cn(
              "px-3 py-1.5 rounded-sm text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5",
              statusTab === "INACTIVE"
                ? "bg-white text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Tag size={14} className="text-muted-foreground" />
            <span>Deactivated</span>
            <span className="text-xs px-1.5 py-0.2 rounded-full bg-muted text-muted-foreground font-semibold">
              {stats.inactive}
            </span>
          </button>
        </div>
      </div>

      {/* 2. Control Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-3.5 bg-card rounded-sm border border-border/40 shadow-xs">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          {/* Search Input */}
          <div className="relative min-w-[220px] max-w-sm flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search coupon code, campaign, or details..."
              className="w-full pl-9 pr-3 py-2 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30 transition-all font-medium"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={loadDiscounts}
            disabled={loading}
            className="p-2 rounded-sm bg-muted hover:bg-muted/80 text-foreground text-sm font-semibold border border-border/40 transition-all cursor-pointer shadow-2xs"
            title="Refresh coupons"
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

          <button
            type="button"
            onClick={handleOpenAdd}
            className="px-4 py-2 rounded-sm bg-[#c34e31] hover:bg-[#a83c22] text-white text-sm font-bold transition-all shadow-xs flex items-center gap-2 border-0 cursor-pointer"
          >
            <Plus size={16} />
            <span>Create Coupon</span>
          </button>
        </div>
      </div>

      {/* 3. Coupons Cards Grid */}
      {loading ? (
        <div className="py-24 text-center text-sm font-medium text-muted-foreground bg-card rounded-sm border border-border/40">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          Loading promo coupons...
        </div>
      ) : discounts.length === 0 ? (
        <div className="py-20 text-center bg-card rounded-sm border border-border/40 p-6">
          <Tag className="w-12 h-12 text-muted-foreground/40 mx-auto mb-3" />
          <h3 className="text-base font-bold text-foreground">No Discounts Found</h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">
            {searchQuery
              ? `No discounts match "${searchQuery}".`
              : "Create your first campus voucher to reward students with special offers."}
          </p>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="mt-4 px-4 py-2 rounded-sm bg-[#c34e31] text-white text-sm font-bold inline-flex items-center gap-2"
          >
            <Plus size={16} />
            <span>Create New Coupon</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {discounts.map((d) => (
            <div
              key={d.id}
              className={cn(
                "rounded-sm bg-card border shadow-xs p-5 flex flex-col justify-between space-y-4 transition-all hover:border-primary/40",
                d.isActive ? "border-border/40" : "border-border/30 opacity-75 bg-muted/20"
              )}
            >
              {/* Header: Code & Value */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-black text-base px-2.5 py-1 rounded-sm bg-[#c34e31]/10 text-[#c34e31] border border-[#c34e31]/20 tracking-wider">
                      {d.code}
                    </span>
                    {d.isActive ? (
                      <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-700 border border-emerald-500/20">
                        Active
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-muted text-muted-foreground border border-border/40">
                        Disabled
                      </span>
                    )}
                  </div>

                  <span className="text-xl font-black text-foreground">
                    {d.type === "PERCENTAGE" ? `${d.value}% OFF` : `৳${d.value} OFF`}
                  </span>
                </div>

                <h3 className="text-base font-bold text-foreground line-clamp-1">{d.title}</h3>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  {d.description || "Campus dining promotional discount."}
                </p>
              </div>

              {/* Terms & Expiry */}
              <div className="space-y-1.5 p-3 rounded-sm bg-muted/40 text-xs text-muted-foreground border border-border/30">
                <div className="flex items-center justify-between">
                  <span>Minimum Spend:</span>
                  <span className="font-bold text-foreground">
                    {d.minOrder > 0 ? `৳${d.minOrder}` : "No minimum"}
                  </span>
                </div>
                {d.maxDiscount && (
                  <div className="flex items-center justify-between">
                    <span>Max Discount Cap:</span>
                    <span className="font-bold text-foreground">৳{d.maxDiscount}</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span>Valid Until:</span>
                  <span className="font-bold text-foreground">
                    {d.expiresAt
                      ? new Date(d.expiresAt).toLocaleDateString([], {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })
                      : "No Expiration"}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-border/40 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleToggleStatus(d)}
                  className={cn(
                    "text-xs font-bold px-2.5 py-1 rounded-sm border transition-colors cursor-pointer",
                    d.isActive
                      ? "bg-muted hover:bg-muted/80 text-muted-foreground border-border/40"
                      : "bg-emerald-500/15 text-emerald-700 border-emerald-500/30 hover:bg-emerald-500/25"
                  )}
                >
                  {d.isActive ? "Deactivate" : "Activate"}
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(d)}
                    title="Edit Coupon"
                    className="p-1.5 rounded-sm bg-muted/60 hover:bg-muted text-foreground transition-colors border-0 cursor-pointer"
                  >
                    <Edit size={14} />
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(d)}
                    title="Delete Coupon"
                    className="p-1.5 rounded-sm bg-muted/60 hover:bg-red-500/15 hover:text-red-600 text-muted-foreground transition-colors border-0 cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 4. MODAL: Create & Edit Coupon */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card w-full max-w-lg rounded-sm p-6 sm:p-7 shadow-xl border border-border/40 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-black text-foreground">
                  {editingDiscount ? "Edit Promo Coupon" : "Create New Promo Coupon"}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Configure discount code, spend rules, and validity.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-7 h-7 rounded-full bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center transition-colors cursor-pointer border-0"
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">
                    Coupon Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) =>
                      setFormData({ ...formData, code: e.target.value.toUpperCase() })
                    }
                    placeholder="e.g. CAMPUS20"
                    className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base font-mono uppercase text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30 font-bold"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">
                    Discount Type
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 text-base font-medium text-foreground outline-none border border-border/40 cursor-pointer"
                  >
                    <option value="PERCENTAGE">Percentage (%) Off</option>
                    <option value="FIXED_AMOUNT">Fixed BDT (৳) Off</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-1.5">
                  Campaign Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Midterm Midnight Fuel Discount"
                  className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30 font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">
                    {formData.type === "PERCENTAGE" ? "Discount (%) *" : "Discount (৳) *"}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.value}
                    onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                    placeholder={formData.type === "PERCENTAGE" ? "15" : "50"}
                    className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 text-base text-foreground outline-none border border-border/40 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">
                    Min Order (৳)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.minOrder}
                    onChange={(e) => setFormData({ ...formData, minOrder: e.target.value })}
                    placeholder="80"
                    className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 text-base text-foreground outline-none border border-border/40 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">
                    Max Cap (৳)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.maxDiscount}
                    onChange={(e) => setFormData({ ...formData, maxDiscount: e.target.value })}
                    placeholder="100"
                    className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 text-base text-foreground outline-none border border-border/40 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-1.5">
                  Expiration Date (Optional)
                </label>
                <input
                  type="date"
                  value={formData.expiresAt}
                  onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 text-base text-foreground outline-none border border-border/40 font-medium"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-1.5">
                  Description / Terms
                </label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Terms of the coupon (e.g. Valid across all dorm dining counters)..."
                  className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 text-base text-foreground outline-none border border-border/40 font-medium resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border/40">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-sm bg-muted hover:bg-muted/80 text-foreground text-sm font-bold transition-all border-0 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 rounded-sm bg-[#c34e31] hover:bg-[#a83c22] text-white text-sm font-bold transition-all shadow-xs border-0 cursor-pointer"
                >
                  {isSaving ? "Saving..." : editingDiscount ? "Update Coupon" : "Create Coupon"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. MODAL: Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card w-full max-w-md rounded-sm p-5 shadow-xl border border-border/40 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2 text-red-600 font-bold">
                <AlertTriangle size={18} />
                <h3 className="text-base text-foreground">Delete Coupon Code</h3>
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
              Are you sure you want to permanently delete coupon{" "}
              <strong className="text-foreground">{deleteTarget.code}</strong> (
              {deleteTarget.title})? Students will no longer be able to apply it.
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
                <span>{isDeleting ? "Deleting..." : "Delete Coupon"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
