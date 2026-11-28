"use client";

import React, { useState, useEffect } from "react";
import {
  Store,
  Search,
  MapPin,
  Star,
  Clock,
  Bike,
  Plus,
  Edit,
  Trash2,
  X,
  CheckCircle,
} from "@/lib/icons";
import { toast } from "@/components/ui";
import { cn } from "@/lib/utils";

export function DashboardVendorsView() {
  const [vendors, setVendors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState<any | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    description: "",
    category: "Dining Halls",
    minOrder: "80",
    deliveryFee: "Free Dorm Delivery",
    cover: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=800&auto=format&fit=crop",
    featuredBadge: "",
  });

  const loadVendors = () => {
    setLoading(true);
    fetch("/api/admin/vendors")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.restaurants) setVendors(data.restaurants);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadVendors();
  }, []);

  const handleOpenAdd = () => {
    setEditingVendor(null);
    setFormData({
      name: "",
      address: "",
      description: "",
      category: "Dining Halls",
      minOrder: "80",
      deliveryFee: "Free Dorm Delivery",
      cover: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=800&auto=format&fit=crop",
      featuredBadge: "",
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (v: any) => {
    setEditingVendor(v);
    setFormData({
      name: v.name,
      address: v.address,
      description: v.description || "",
      category: v.category || "Dining Halls",
      minOrder: v.minOrder ? v.minOrder.toString() : "80",
      deliveryFee: v.deliveryFee || "Free Dorm Delivery",
      cover: v.cover,
      featuredBadge: v.featuredBadge || "",
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete vendor "${name}"?`)) return;

    try {
      const res = await fetch(`/api/admin/vendors?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Vendor deleted successfully");
        setVendors((prev) => prev.filter((v) => v.id !== id));
      } else {
        toast.error("Failed to delete vendor");
      }
    } catch {
      toast.error("Error deleting vendor");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.address) {
      toast.error("Please enter vendor name and address");
      return;
    }

    try {
      if (editingVendor) {
        // PUT Edit
        const res = await fetch("/api/admin/vendors", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editingVendor.id, ...formData }),
        });
        if (res.ok) {
          toast.success("Vendor updated successfully");
          setIsModalOpen(false);
          loadVendors();
        } else {
          toast.error("Failed to update vendor");
        }
      } else {
        // POST Add
        const res = await fetch("/api/admin/vendors", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
        if (res.ok) {
          toast.success("New vendor added successfully");
          setIsModalOpen(false);
          loadVendors();
        } else {
          toast.error("Failed to add vendor");
        }
      }
    } catch {
      toast.error("Error saving vendor");
    }
  };

  const filteredVendors = vendors.filter((v) => {
    const q = searchQuery.toLowerCase();
    return (
      v.name.toLowerCase().includes(q) ||
      v.address.toLowerCase().includes(q) ||
      v.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
            Campus Dining Vendors & Kitchens
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Add new campus eateries, update station addresses, delivery terms, and opening status.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search vendor name or building..."
              className="w-full pl-9 pr-3 py-1.5 rounded-md bg-muted/40 hover:bg-muted/60 focus:bg-background text-xs sm:text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0"
            />
          </div>

          <button
            type="button"
            onClick={handleOpenAdd}
            className="px-3.5 py-1.5 rounded-md bg-primary hover:bg-primary/90 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 border-0 cursor-pointer shrink-0"
          >
            <Plus size={15} />
            <span>Add Vendor</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-xs text-muted-foreground">
          Loading campus kitchens...
        </div>
      ) : filteredVendors.length === 0 ? (
        <div className="py-16 text-center bg-card rounded-xl border border-border/40">
          <Store className="w-10 h-10 text-muted-foreground/40 mx-auto mb-2" />
          <h3 className="text-sm font-bold text-foreground">No vendors found</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredVendors.map((v) => (
            <div
              key={v.id}
              className="rounded-xl bg-card border border-border/40 shadow-xs overflow-hidden flex flex-col justify-between"
            >
              <div className="relative h-40 bg-muted">
                <img src={v.cover} alt={v.name} className="w-full h-full object-cover" />
                <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-600 text-white">
                  Active Vendor
                </span>
                {v.featuredBadge && (
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-primary text-white">
                    {v.featuredBadge}
                  </span>
                )}
              </div>

              <div className="p-4 space-y-3">
                <div>
                  <h3 className="text-base font-bold text-foreground">{v.name}</h3>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1">
                    <MapPin size={13} className="text-primary shrink-0" />
                    <span className="line-clamp-1">{v.address}</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 py-2 border-y border-border/30 text-center">
                  <div>
                    <div className="text-xs font-bold text-foreground">{v._count?.meals || 0}</div>
                    <div className="text-[10px] text-muted-foreground">Dishes</div>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-foreground">{v._count?.orders || 0}</div>
                    <div className="text-[10px] text-muted-foreground">Orders</div>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-amber-500 flex items-center justify-center gap-1">
                      <Star size={11} className="fill-amber-400" />
                      <span>{v.rating}</span>
                    </div>
                    <div className="text-[10px] text-muted-foreground">Rating</div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
                  <span>Min: ৳{v.minOrder}</span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(v)}
                      title="Edit Vendor"
                      className="p-1.5 rounded-md bg-muted/60 hover:bg-muted text-foreground transition-colors border-0 cursor-pointer"
                    >
                      <Edit size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(v.id, v.name)}
                      title="Delete Vendor"
                      className="p-1.5 rounded-md bg-muted/60 hover:bg-red-500/15 hover:text-red-600 text-muted-foreground transition-colors border-0 cursor-pointer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Vendor Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card w-full max-w-lg rounded-2xl p-6 sm:p-7 shadow-xl border border-border/40 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-black text-foreground">
                  {editingVendor ? "Edit Vendor Station" : "Add Dining Vendor"}
                </h3>
                <p className="text-xs text-muted-foreground">
                  Configure kitchen name, campus location, minimum orders, and badges.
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
                  Vendor / Kitchen Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Central Dining Hall"
                  className="w-full px-3 py-2 rounded-md bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1">
                  Campus Address / Counter *
                </label>
                <input
                  type="text"
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="e.g. Student Activity Center • 1st Floor, Building A"
                  className="w-full px-3 py-2 rounded-md bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">
                    Cuisine Category
                  </label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    placeholder="Dining Halls / Asian / Burgers"
                    className="w-full px-3 py-2 rounded-md bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">
                    Minimum Order (৳)
                  </label>
                  <input
                    type="number"
                    value={formData.minOrder}
                    onChange={(e) => setFormData({ ...formData, minOrder: e.target.value })}
                    placeholder="80"
                    className="w-full px-3 py-2 rounded-md bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">
                    Delivery Fee Note
                  </label>
                  <input
                    type="text"
                    value={formData.deliveryFee}
                    onChange={(e) => setFormData({ ...formData, deliveryFee: e.target.value })}
                    placeholder="Free Dorm Delivery"
                    className="w-full px-3 py-2 rounded-md bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">
                    Featured Badge (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.featuredBadge}
                    onChange={(e) => setFormData({ ...formData, featuredBadge: e.target.value })}
                    placeholder="Campus Flagship / Open till 5 AM"
                    className="w-full px-3 py-2 rounded-md bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1">
                  Cover Image URL
                </label>
                <input
                  type="url"
                  value={formData.cover}
                  onChange={(e) => setFormData({ ...formData, cover: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 rounded-md bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0"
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
                  {editingVendor ? "Update Vendor" : "Create Vendor"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
