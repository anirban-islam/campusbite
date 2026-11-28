"use client";

import React, { useState, useEffect, useRef } from "react";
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
  Upload,
  Image as ImageIcon,
  Shield,
  AlertCircle,
} from "@/lib/icons";
import { toast } from "@/components/ui";
import { cn } from "@/lib/utils";
import { Modal, ConfirmDeleteModal } from "@/components/ui/Modal";

export function DashboardVendorsView() {
  const [vendors, setVendors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUserRole, setCurrentUserRole] = useState<string>("admin");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "APPROVED" | "PENDING">("ALL");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState<any | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: "",
    address: "",
    description: "",
    category: "Dining Halls",
    minOrder: "80",
    deliveryFee: "Free Dorm Delivery",
    cover: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=800&auto=format&fit=crop",
    featuredBadge: "",
    isOpen: true,
  });

  const loadVendors = () => {
    setLoading(true);
    fetch("/api/admin/vendors")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.restaurants) setVendors(data.restaurants);
        if (data?.currentUserRole) setCurrentUserRole(data.currentUserRole);
      })
      .catch(() => {
        toast.error("Failed to load vendors");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadVendors();
  }, []);

  const handleOpenAdd = () => {
    setSelectedVendor(null);
    setFormData({
      name: "",
      address: "",
      description: "",
      category: "Dining Halls",
      minOrder: "80",
      deliveryFee: "Free Dorm Delivery",
      cover: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=800&auto=format&fit=crop",
      featuredBadge: "",
      isOpen: currentUserRole === "admin",
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (v: any) => {
    setSelectedVendor(v);
    setFormData({
      name: v.name,
      address: v.address,
      description: v.description || "",
      category: v.category || "Dining Halls",
      minOrder: v.minOrder ? v.minOrder.toString() : "80",
      deliveryFee: v.deliveryFee || "Free Dorm Delivery",
      cover: v.cover,
      featuredBadge: v.featuredBadge || "",
      isOpen: v.isOpen ?? false,
    });
    setIsModalOpen(true);
  };

  const handleOpenDelete = (v: any) => {
    setSelectedVendor(v);
    setIsDeleteModalOpen(true);
  };

  // Image Upload handler to Cloudflare R2
  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const uploadData = new FormData();
    uploadData.append("file", file);

    try {
      setUploadingImage(true);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: uploadData,
      });

      const data = await res.json();
      if (res.ok && data.success && data.url) {
        setFormData((prev) => ({ ...prev, cover: data.url }));
        toast.success("Cover image uploaded successfully to Cloudflare R2");
      } else {
        toast.error(data.error || "Failed to upload image");
      }
    } catch {
      toast.error("Image upload failed");
    } finally {
      setUploadingImage(false);
    }
  };

  // Toggle Admin Approval
  const handleToggleApproval = async (vendor: any, newStatus: boolean) => {
    try {
      const res = await fetch("/api/admin/vendors", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: vendor.id, isOpen: newStatus }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(
          newStatus
            ? `Approved: "${vendor.name}" is now Live on campus`
            : `Set to Pending: "${vendor.name}" is disabled from storefront`
        );
        loadVendors();
      } else {
        toast.error(data.error || "Failed to update vendor approval status");
      }
    } catch {
      toast.error("Error updating approval status");
    }
  };

  const handleDelete = async () => {
    if (!selectedVendor) return;

    try {
      setActionLoading(true);
      const res = await fetch(`/api/admin/vendors?id=${selectedVendor.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success(`Vendor "${selectedVendor.name}" removed successfully`);
        setIsDeleteModalOpen(false);
        setVendors((prev) => prev.filter((v) => v.id !== selectedVendor.id));
      } else {
        toast.error("Failed to delete vendor");
      }
    } catch {
      toast.error("Error deleting vendor");
    } finally {
      setActionLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.address) {
      toast.error("Please enter vendor name and address");
      return;
    }

    try {
      setActionLoading(true);
      if (selectedVendor) {
        // PUT Edit
        const res = await fetch("/api/admin/vendors", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: selectedVendor.id, ...formData }),
        });
        const data = await res.json();
        if (res.ok) {
          toast.success(data.message || "Vendor updated successfully");
          setIsModalOpen(false);
          loadVendors();
        } else {
          toast.error(data.error || "Failed to update vendor");
        }
      } else {
        // POST Add
        const res = await fetch("/api/admin/vendors", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
        const data = await res.json();
        if (res.ok) {
          toast.success(data.message || "Vendor added successfully");
          setIsModalOpen(false);
          loadVendors();
        } else {
          toast.error(data.error || "Failed to add vendor");
        }
      }
    } catch {
      toast.error("Error saving vendor station");
    } finally {
      setActionLoading(false);
    }
  };

  const filteredVendors = vendors.filter((v) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      v.name?.toLowerCase().includes(q) ||
      v.address?.toLowerCase().includes(q) ||
      v.category?.toLowerCase().includes(q);

    const matchesStatus =
      statusFilter === "ALL"
        ? true
        : statusFilter === "APPROVED"
        ? v.isOpen === true
        : v.isOpen === false;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-card rounded-sm p-6 border border-border/40 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-sm bg-[#c34e31]/10 text-[#c34e31] flex items-center justify-center shrink-0">
                <Store size={22} />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground">
                  Campus Dining Vendors & Kitchens
                </h2>
                <p className="text-base text-muted-foreground mt-0.5">
                  Manage certified dining stations, review approval requests, and update operational hours.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleOpenAdd}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-base font-medium text-white bg-[#c34e31] hover:bg-[#c34e31]/90 rounded-sm transition-colors cursor-pointer shadow-xs"
            >
              <Plus size={18} />
              <span>Add Station</span>
            </button>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 pt-2 border-t border-border/30">
          <div className="sm:col-span-8 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search vendor name, building counter, or cuisine category..."
              className="w-full pl-10 pr-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none focus:ring-2 focus:ring-[#c34e31]/30 border border-border/40 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="sm:col-span-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setStatusFilter("ALL")}
              className={cn(
                "flex-1 py-2 text-sm font-semibold rounded-sm transition-colors border cursor-pointer text-center",
                statusFilter === "ALL"
                  ? "bg-foreground text-background border-foreground"
                  : "bg-muted/40 text-muted-foreground border-border/40 hover:text-foreground"
              )}
            >
              All ({vendors.length})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("APPROVED")}
              className={cn(
                "flex-1 py-2 text-sm font-semibold rounded-sm transition-colors border cursor-pointer text-center",
                statusFilter === "APPROVED"
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-muted/40 text-muted-foreground border-border/40 hover:text-foreground"
              )}
            >
              Live ({vendors.filter((v) => v.isOpen).length})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("PENDING")}
              className={cn(
                "flex-1 py-2 text-sm font-semibold rounded-sm transition-colors border cursor-pointer text-center",
                statusFilter === "PENDING"
                  ? "bg-amber-600 text-white border-amber-600"
                  : "bg-muted/40 text-muted-foreground border-border/40 hover:text-foreground"
              )}
            >
              Pending ({vendors.filter((v) => !v.isOpen).length})
            </button>
          </div>
        </div>
      </div>

      {/* Grid of Vendor Stations */}
      {loading ? (
        <div className="py-24 text-center bg-card rounded-sm border border-border/40">
          <div className="inline-block animate-spin w-8 h-8 rounded-full border-3 border-[#c34e31] border-t-transparent mb-3" />
          <p className="text-base font-medium text-muted-foreground">
            Loading campus kitchen stations...
          </p>
        </div>
      ) : filteredVendors.length === 0 ? (
        <div className="py-20 text-center bg-card rounded-sm border border-border/40">
          <Store className="w-12 h-12 text-muted-foreground/40 mx-auto mb-2" />
          <h3 className="text-lg font-semibold text-foreground">No vendor stations found</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Try adjusting your search query or status filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredVendors.map((v) => {
            const isApproved = v.isOpen === true;

            return (
              <div
                key={v.id}
                className="rounded-sm bg-card border border-border/40 shadow-xs overflow-hidden flex flex-col justify-between group"
              >
                <div className="relative h-44 bg-muted overflow-hidden flex items-center justify-center">
                  <img
                    src={v.cover}
                    alt={v.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=800&auto=format&fit=crop";
                    }}
                  />

                  {/* Status Badge */}
                  <span
                    className={cn(
                      "absolute top-2.5 right-2.5 px-2.5 py-1 rounded-sm text-xs font-semibold shadow-xs flex items-center gap-1",
                      isApproved
                        ? "bg-emerald-600 text-white"
                        : "bg-amber-500 text-white"
                    )}
                  >
                    {isApproved ? (
                      <>
                        <CheckCircle size={12} /> Approved & Live
                      </>
                    ) : (
                      <>
                        <Clock size={12} /> Pending Approval
                      </>
                    )}
                  </span>

                  {v.featuredBadge && (
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-sm text-xs font-semibold bg-[#c34e31] text-white shadow-xs">
                      {v.featuredBadge}
                    </span>
                  )}
                </div>

                <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-foreground">{v.name}</h3>
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-1">
                      <MapPin size={14} className="text-[#c34e31] shrink-0" />
                      <span className="line-clamp-1">{v.address}</span>
                    </div>

                    {v.description && (
                      <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                        {v.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-border/30 space-y-3">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Category: <strong className="text-foreground">{v.category}</strong></span>
                      <span>Min Order: <strong className="text-foreground">৳{v.minOrder}</strong></span>
                    </div>

                    {/* Admin Approval Control & Actions */}
                    <div className="flex items-center justify-between gap-2 pt-1">
                      {currentUserRole === "admin" && (
                        <button
                          type="button"
                          onClick={() => handleToggleApproval(v, !isApproved)}
                          className={cn(
                            "px-3 py-1.5 rounded-sm text-xs font-semibold transition-colors border cursor-pointer flex items-center gap-1.5",
                            isApproved
                              ? "bg-amber-500/10 text-amber-700 hover:bg-amber-500 hover:text-white border-amber-500/30"
                              : "bg-emerald-500/10 text-emerald-700 hover:bg-emerald-600 hover:text-white border-emerald-500/30"
                          )}
                          title={isApproved ? "Pause / Suspend Station" : "Approve & Activate Station"}
                        >
                          <Shield size={13} />
                          <span>{isApproved ? "Suspend" : "Approve"}</span>
                        </button>
                      )}

                      <div className="flex items-center gap-1.5 ml-auto">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(v)}
                          title="Edit Station"
                          className="p-2 rounded-sm bg-muted hover:bg-muted/80 text-foreground transition-colors border-0 cursor-pointer"
                        >
                          <Edit size={15} />
                        </button>
                        {currentUserRole === "admin" && (
                          <button
                            type="button"
                            onClick={() => handleOpenDelete(v)}
                            title="Delete Station"
                            className="p-2 rounded-sm bg-red-500/10 hover:bg-red-500 hover:text-white text-red-600 transition-colors border border-red-500/20 cursor-pointer"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Vendor Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        maxWidth="lg"
        title={selectedVendor ? "Edit Vendor Station" : "Register New Campus Station"}
        description={
          currentUserRole === "admin"
            ? "Create and manage dining counter credentials and delivery terms."
            : "Submit a new kitchen counter for university dining administration approval."
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {/* Cover Image Upload via Cloudflare R2 */}
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-foreground">
              Station Cover Photo (Cloudflare R2)
            </label>
            <div className="flex items-center gap-3">
              <div className="w-20 h-16 rounded-sm bg-muted border border-border/40 overflow-hidden shrink-0 relative flex items-center justify-center">
                {formData.cover ? (
                  <img
                    src={formData.cover}
                    alt="Preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=800&auto=format&fit=crop";
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                    <ImageIcon size={20} />
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-1">
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleImageFileChange}
                  className="hidden"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingImage}
                    className="px-3.5 py-1.5 rounded-sm bg-muted hover:bg-muted/80 text-foreground text-sm font-medium border border-border/40 transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <Upload size={14} />
                    <span>{uploadingImage ? "Uploading..." : "Upload Image"}</span>
                  </button>
                  <span className="text-xs text-muted-foreground">JPG, PNG, WebP up to 10MB</span>
                </div>
                <input
                  type="text"
                  value={formData.cover}
                  onChange={(e) => setFormData({ ...formData, cover: e.target.value })}
                  placeholder="Image path or direct web URL (e.g. /uploads/... or https://...)"
                  className="w-full px-3 py-1.5 rounded-sm bg-muted/40 text-xs text-foreground outline-none border border-border/40"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">
                Station / Eatery Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Campus Grill & BBQ"
                className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">
                Campus Location / Building *
              </label>
              <input
                type="text"
                required
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="e.g. Science Complex • Booth #2"
                className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">
                Cuisine Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30 cursor-pointer"
              >
                <option value="Dining Halls">Dining Halls</option>
                <option value="Burgers & Grills">Burgers & Grills</option>
                <option value="Asian & Wok">Asian & Wok</option>
                <option value="Pizza & Pasta">Pizza & Pasta</option>
                <option value="Bakery & Cafe">Bakery & Cafe</option>
                <option value="Healthy & Salads">Healthy & Salads</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">
                Min. Order (৳)
              </label>
              <input
                type="number"
                value={formData.minOrder}
                onChange={(e) => setFormData({ ...formData, minOrder: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">
                Featured Tag
              </label>
              <input
                type="text"
                value={formData.featuredBadge}
                onChange={(e) => setFormData({ ...formData, featuredBadge: e.target.value })}
                placeholder="e.g. Campus Flagship"
                className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-foreground mb-1.5">
              Description & Specialties
            </label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Fresh chef combos, artisan recipes, and late-night specials..."
              className="w-full px-3.5 py-2 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30"
            />
          </div>

          {/* Admin Approval Status Checkbox (Only Admin can set initial active state) */}
          {currentUserRole === "admin" && (
            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="isOpenToggle"
                checked={formData.isOpen}
                onChange={(e) => setFormData({ ...formData, isOpen: e.target.checked })}
                className="w-4 h-4 rounded-sm text-[#c34e31] focus:ring-[#c34e31] cursor-pointer"
              />
              <label htmlFor="isOpenToggle" className="text-sm font-semibold text-foreground cursor-pointer">
                Approved & Active (Visible on Campus Storefront)
              </label>
            </div>
          )}

          {currentUserRole !== "admin" && (
            <div className="p-3 rounded-sm bg-amber-500/10 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
              <AlertCircle size={16} className="shrink-0" />
              <span>
                New vendor registrations require approval by University Administration before being visible on the campus food delivery storefront.
              </span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/30">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2.5 text-sm font-medium text-foreground bg-muted hover:bg-muted/80 rounded-sm transition-colors border-0 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#c34e31] hover:bg-[#c34e31]/90 active:scale-95 rounded-sm shadow-xs transition-all border-0 cursor-pointer flex items-center gap-2"
            >
              {actionLoading ? "Saving..." : selectedVendor ? "Save Changes" : "Create Station"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Vendor Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Campus Vendor"
        itemName={selectedVendor ? selectedVendor.name : ""}
        itemType="dining station"
        loading={actionLoading}
      />
    </div>
  );
}
