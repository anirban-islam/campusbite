"use client";

import React, { useState, useEffect } from "react";
import { Tag, Plus, CheckCircle, Edit, Trash2, X } from "@/lib/icons";
import { toast } from "@/components/ui";
import { cn } from "@/lib/utils";

export function DashboardDiscountsView() {
  const [discounts, setDiscounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDiscount, setEditingDiscount] = useState<any | null>(null);
  const [formData, setFormData] = useState({
    code: "",
    title: "",
    description: "",
    type: "PERCENTAGE",
    value: "10",
    minOrder: "80",
  });

  const loadDiscounts = () => {
    setLoading(true);
    fetch("/api/admin/discounts")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.discounts) setDiscounts(data.discounts);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadDiscounts();
  }, []);

  const handleOpenAdd = () => {
    setEditingDiscount(null);
    setFormData({
      code: "",
      title: "",
      description: "",
      type: "PERCENTAGE",
      value: "10",
      minOrder: "80",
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
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string, code: string) => {
    if (!confirm(`Are you sure you want to delete promo code "${code}"?`)) return;

    try {
      const res = await fetch(`/api/admin/discounts?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Promo code deleted");
        setDiscounts((prev) => prev.filter((d) => d.id !== id));
      } else {
        toast.error("Failed to delete promo code");
      }
    } catch {
      toast.error("Error deleting promo code");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.code || !formData.title || !formData.value) {
      toast.error("Please enter coupon code, title, and value");
      return;
    }

    try {
      if (editingDiscount) {
        const res = await fetch("/api/admin/discounts", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editingDiscount.id, ...formData }),
        });
        if (res.ok) {
          toast.success("Discount code updated");
          setIsModalOpen(false);
          loadDiscounts();
        } else {
          toast.error("Failed to update discount");
        }
      } else {
        const res = await fetch("/api/admin/discounts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
        if (res.ok) {
          toast.success("Promo code created successfully");
          setIsModalOpen(false);
          loadDiscounts();
        } else {
          toast.error("Failed to create promo code");
        }
      }
    } catch {
      toast.error("Error saving promo code");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
            Discounts & Student Promo Codes
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Configure campus meal promo vouchers, percentage discounts, and midnight rush deals.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="px-3.5 py-1.5 rounded-md bg-primary hover:bg-primary/90 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 border-0 cursor-pointer self-start sm:self-auto"
        >
          <Plus size={15} />
          <span>Add Promo Code</span>
        </button>
      </div>

      {loading ? (
        <div className="py-20 text-center text-xs text-muted-foreground">
          Loading promo codes...
        </div>
      ) : discounts.length === 0 ? (
        <div className="py-16 text-center bg-card rounded-xl border border-border/40">
          <Tag className="w-10 h-10 text-muted-foreground/40 mx-auto mb-2" />
          <h3 className="text-sm font-bold text-foreground">No promo codes active</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {discounts.map((d) => (
            <div
              key={d.id}
              className="p-5 rounded-xl bg-card border border-border/40 shadow-xs space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-base font-black px-3 py-1 rounded-md bg-primary/10 text-primary">
                    {d.code}
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/10 text-emerald-600">
                    Active
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-foreground">{d.title}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">{d.description}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-border/30 flex items-center justify-between text-xs font-semibold text-muted-foreground">
                <span>
                  Value:{" "}
                  <strong className="text-foreground">
                    {d.type === "PERCENTAGE" ? `${d.value}% OFF` : `৳${d.value} OFF`}
                  </strong>
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(d)}
                    title="Edit Promo"
                    className="p-1.5 rounded-md bg-muted/60 hover:bg-muted text-foreground transition-colors border-0 cursor-pointer"
                  >
                    <Edit size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(d.id, d.code)}
                    title="Delete Promo"
                    className="p-1.5 rounded-md bg-muted/60 hover:bg-red-500/15 hover:text-red-600 text-muted-foreground transition-colors border-0 cursor-pointer"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Promo Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card w-full max-w-md rounded-2xl p-6 sm:p-7 shadow-xl border border-border/40 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-black text-foreground">
                  {editingDiscount ? "Edit Promo Code" : "Create Promo Code"}
                </h3>
                <p className="text-xs text-muted-foreground">
                  Configure discount code, percentage/fixed value, and minimum order.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-muted-foreground hover:text-foreground p-1"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-foreground mb-1">
                  Coupon Code *
                </label>
                <input
                  type="text"
                  required
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  placeholder="e.g. CAMPUS50"
                  className="w-full px-3 py-2 rounded-md bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm font-mono font-bold text-foreground outline-none focus:ring-1 focus:ring-primary border-0"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1">
                  Promo Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. 50% Off Lunch Hour"
                  className="w-full px-3 py-2 rounded-md bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">
                    Discount Type
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full px-3 py-2 rounded-md bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0 cursor-pointer"
                  >
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FIXED_AMOUNT">Fixed Amount (৳)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">
                    Value *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.value}
                    onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                    placeholder="10"
                    className="w-full px-3 py-2 rounded-md bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1">
                  Minimum Order Requirement (৳)
                </label>
                <input
                  type="number"
                  value={formData.minOrder}
                  onChange={(e) => setFormData({ ...formData, minOrder: e.target.value })}
                  placeholder="80"
                  className="w-full px-3 py-2 rounded-md bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1">
                  Description (Optional)
                </label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Terms or conditions for students..."
                  className="w-full px-3 py-2 rounded-md bg-muted/40 hover:bg-muted/60 focus:bg-background text-xs sm:text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border/40">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-md bg-muted hover:bg-muted/80 text-foreground text-xs font-bold transition-all border-0 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-md bg-primary hover:bg-primary/90 text-white text-xs font-bold transition-all shadow-xs border-0 cursor-pointer"
                >
                  {editingDiscount ? "Update Code" : "Create Code"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
