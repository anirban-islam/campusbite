"use client";

import React, { useState, useEffect } from "react";
import {
  Star,
  CheckCircle,
  XCircle,
  Clock,
  Store,
  User,
  Filter,
  Search,
  MessageSquare,
  Shield,
  Trash2,
  Check,
  X,
  Download,
  RefreshCw,
  AlertTriangle,
  Utensils,
  ArrowRight,
} from "@/lib/icons";
import { toast } from "@/components/ui";
import { cn } from "@/lib/utils";

interface ReviewsManagerProps {
  userRole?: string;
  activeFilter?: string; // "reviews-pending" | "reviews-approved" | "reviews-all"
}

export function ReviewsManager({
  userRole = "admin",
  activeFilter = "reviews-pending",
}: ReviewsManagerProps) {
  const [reviews, setReviews] = useState<any[]>([]);
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });

  // Filters
  const [statusTab, setStatusTab] = useState<string>(() => {
    if (activeFilter === "reviews-approved") return "APPROVED";
    if (activeFilter === "reviews-all") return "ALL";
    return "PENDING";
  });

  useEffect(() => {
    if (activeFilter === "reviews-approved") {
      setStatusTab("APPROVED");
    } else if (activeFilter === "reviews-all") {
      setStatusTab("ALL");
    } else if (activeFilter === "reviews-pending") {
      setStatusTab("PENDING");
    }
  }, [activeFilter]);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStation, setSelectedStation] = useState("ALL");
  const [ratingFilter, setRatingFilter] = useState("ALL");

  // Moderate Target Modal
  const [moderateTarget, setModerateTarget] = useState<{
    reviewId: string;
    nextStatus: "APPROVED" | "REJECTED";
    userName: string;
    restaurantName: string;
  } | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  // Delete Target Modal
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch reviews from API
  const fetchReviews = async () => {
    setLoading(true);
    try {
      const url = new URL("/api/admin/reviews", window.location.origin);
      if (statusTab !== "ALL") url.searchParams.set("status", statusTab);
      if (selectedStation !== "ALL") url.searchParams.set("restaurantId", selectedStation);
      if (searchQuery.trim()) url.searchParams.set("search", searchQuery.trim());

      const [reviewsRes, vendorsRes] = await Promise.all([
        fetch(url.toString()),
        fetch("/api/admin/vendors"),
      ]);

      if (reviewsRes.ok) {
        const data = await reviewsRes.json();
        if (data?.reviews) setReviews(data.reviews);
        if (data?.stats) setStats(data.stats);
      }

      if (vendorsRes.ok) {
        const vData = await vendorsRes.json();
        if (vData?.restaurants) setRestaurants(vData.restaurants);
      }
    } catch (err) {
      console.error("Failed to load reviews:", err);
      toast.error("Failed to load reviews");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [statusTab, selectedStation]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchReviews();
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Handle Approve / Reject
  const handleConfirmModeration = async () => {
    if (!moderateTarget) return;
    setIsUpdating(true);
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reviewId: moderateTarget.reviewId,
          status: moderateTarget.nextStatus,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to moderate review");

      toast.success(
        moderateTarget.nextStatus === "APPROVED"
          ? "Review Approved & Live on Storefront"
          : "Review Rejected & Hidden"
      );
      setModerateTarget(null);
      fetchReviews();
    } catch (err: any) {
      toast.error(err.message || "Error moderating review");
    } finally {
      setIsUpdating(false);
    }
  };

  // Handle Delete
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/admin/reviews?id=${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to delete review");

      toast.success("Review deleted permanently");
      setDeleteTarget(null);
      fetchReviews();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete review");
    } finally {
      setIsDeleting(false);
    }
  };

  // Export to CSV
  const handleExportCSV = () => {
    const headers = [
      "Review ID",
      "Date",
      "Student Name",
      "Email",
      "Student ID",
      "Restaurant",
      "Dish",
      "Rating",
      "Status",
      "Review Comment",
    ];

    const rows = filteredReviews.map((r) => [
      r.id,
      `"${new Date(r.createdAt).toLocaleString()}"`,
      `"${r.user?.firstName || ""} ${r.user?.lastName || ""}"`,
      `"${r.user?.email || ""}"`,
      `"${r.user?.studentId || "N/A"}"`,
      `"${r.restaurant?.name || ""}"`,
      `"${r.dishName || "General Dining"}"`,
      r.rating,
      r.status,
      `"${(r.comment || "").replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `campus_reviews_${statusTab.toLowerCase()}_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Reviews exported to CSV");
  };

  // Filtered reviews by rating
  const filteredReviews = reviews.filter((r) => {
    if (ratingFilter !== "ALL" && r.rating.toString() !== ratingFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* 1. Header with Title & Stats Overview */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
              Customer & Student Reviews
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-black">
              {stats.total} Reviews
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            Moderate incoming student ratings, approve honest culinary feedback, and publish testimonials.
          </p>
        </div>

        {/* View Switcher Tabs matching sidebar sub-items */}
        <div className="flex items-center gap-1.5 p-1 bg-muted/60 rounded-sm border border-border/40 shrink-0">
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
            <span>Pending Approval</span>
            <span className="text-xs px-1.5 py-0.2 rounded-full bg-amber-500/10 text-amber-700 font-semibold">
              {stats.pending}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setStatusTab("APPROVED")}
            className={cn(
              "px-3 py-1.5 rounded-sm text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5",
              statusTab === "APPROVED"
                ? "bg-white text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <CheckCircle size={14} className="text-emerald-500" />
            <span>Approved & Live</span>
            <span className="text-xs px-1.5 py-0.2 rounded-full bg-emerald-500/10 text-emerald-700 font-semibold">
              {stats.approved}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setStatusTab("REJECTED")}
            className={cn(
              "px-3 py-1.5 rounded-sm text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5",
              statusTab === "REJECTED"
                ? "bg-white text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <XCircle size={14} className="text-rose-500" />
            <span>Rejected</span>
            <span className="text-xs px-1.5 py-0.2 rounded-full bg-rose-500/10 text-rose-700 font-semibold">
              {stats.rejected}
            </span>
          </button>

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
            <span>All Reviews</span>
            <span className="text-xs px-1.5 py-0.2 rounded-full bg-muted font-normal">
              {stats.total}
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
              placeholder="Search by student, restaurant, or review content..."
              className="w-full pl-9 pr-3 py-2 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30 transition-all font-medium"
            />
          </div>

          {/* Kitchen Station Dropdown */}
          <select
            value={selectedStation}
            onChange={(e) => setSelectedStation(e.target.value)}
            className="px-3 py-2 rounded-sm bg-muted/40 text-sm font-medium text-foreground border border-border/40 outline-none cursor-pointer"
          >
            <option value="ALL">All Stations ({restaurants.length})</option>
            {restaurants.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>

          {/* Rating Dropdown */}
          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="px-3 py-2 rounded-sm bg-muted/40 text-sm font-medium text-foreground border border-border/40 outline-none cursor-pointer"
          >
            <option value="ALL">All Star Ratings</option>
            <option value="5">★★★★★ (5 Stars)</option>
            <option value="4">★★★★☆ (4 Stars)</option>
            <option value="3">★★★☆☆ (3 Stars)</option>
            <option value="2">★★☆☆☆ (2 Stars)</option>
            <option value="1">★☆☆☆☆ (1 Star)</option>
          </select>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={fetchReviews}
            disabled={loading}
            className="p-2 rounded-sm bg-muted hover:bg-muted/80 text-foreground text-sm font-semibold border border-border/40 transition-all cursor-pointer shadow-2xs"
            title="Refresh reviews"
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

      {/* 3. Reviews List Content */}
      {loading ? (
        <div className="py-24 text-center text-sm font-medium text-muted-foreground bg-card rounded-sm border border-border/40">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          Loading reviews...
        </div>
      ) : filteredReviews.length === 0 ? (
        <div className="py-20 text-center bg-card rounded-sm border border-border/40 p-6">
          <MessageSquare className="w-12 h-12 text-muted-foreground/40 mx-auto mb-3" />
          <h3 className="text-base font-bold text-foreground">No Reviews Found</h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">
            {searchQuery
              ? `No reviews match "${searchQuery}".`
              : statusTab !== "ALL"
              ? `No reviews are currently in ${statusTab} status.`
              : "No student reviews have been posted yet."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredReviews.map((rev) => (
            <div
              key={rev.id}
              className="p-5 rounded-sm bg-card border border-border/40 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-5 hover:border-primary/40 transition-all"
            >
              {/* Review Content & Author */}
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  {/* Star Rating */}
                  <div className="flex items-center gap-0.5 text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-sm">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={13}
                        className={cn(
                          i < rev.rating ? "fill-amber-500 text-amber-500" : "text-muted-foreground/30"
                        )}
                      />
                    ))}
                    <span className="text-xs font-black text-amber-700 dark:text-amber-400 ml-1">
                      {rev.rating}.0
                    </span>
                  </div>

                  {/* Status Badge */}
                  <span
                    className={cn(
                      "px-2.5 py-0.5 rounded-full text-xs font-bold border flex items-center gap-1",
                      rev.status === "APPROVED"
                        ? "bg-emerald-500/10 text-emerald-700 border-emerald-500/30"
                        : rev.status === "REJECTED"
                        ? "bg-rose-500/10 text-rose-700 border-rose-500/30"
                        : "bg-amber-500/10 text-amber-700 border-amber-500/30"
                    )}
                  >
                    <span
                      className={cn(
                        "w-1.5 h-1.5 rounded-full",
                        rev.status === "APPROVED"
                          ? "bg-emerald-500"
                          : rev.status === "REJECTED"
                          ? "bg-rose-500"
                          : "bg-amber-500"
                      )}
                    />
                    <span>{rev.status}</span>
                  </span>

                  <span className="text-xs text-muted-foreground">
                    • {new Date(rev.createdAt).toLocaleDateString([], {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>

                {/* Restaurant & Dish */}
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-muted-foreground">
                  <div className="flex items-center gap-1 text-foreground">
                    <Store size={13} className="text-[#c34e31]" />
                    <span>{rev.restaurant?.name || "Campus Dining"}</span>
                  </div>
                  {rev.dishName && (
                    <>
                      <span>•</span>
                      <div className="flex items-center gap-1 text-primary">
                        <Utensils size={12} />
                        <span>{rev.dishName}</span>
                      </div>
                    </>
                  )}
                </div>

                {/* Comment Body */}
                <p className="text-sm text-foreground/90 font-medium leading-relaxed max-w-3xl">
                  "{rev.comment}"
                </p>

                {/* Author Info */}
                <div className="flex items-center gap-2 text-xs text-muted-foreground pt-1">
                  <div className="w-5 h-5 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-[10px]">
                    {rev.user?.firstName?.[0] || "S"}
                  </div>
                  <span className="font-semibold text-foreground">
                    {rev.user?.firstName} {rev.user?.lastName}
                  </span>
                  {rev.user?.studentId && (
                    <span className="font-mono text-muted-foreground">
                      ({rev.user.studentId})
                    </span>
                  )}
                  <span>•</span>
                  <span>{rev.user?.email}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                {rev.status !== "APPROVED" && (
                  <button
                    type="button"
                    onClick={() =>
                      setModerateTarget({
                        reviewId: rev.id,
                        nextStatus: "APPROVED",
                        userName: `${rev.user?.firstName || ""} ${rev.user?.lastName || ""}`,
                        restaurantName: rev.restaurant?.name || "Campus Eatery",
                      })
                    }
                    className="px-3.5 py-1.5 rounded-sm bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all border-0 cursor-pointer flex items-center gap-1.5 shadow-xs"
                    title="Approve and make visible"
                  >
                    <Check size={14} />
                    <span>Approve</span>
                  </button>
                )}

                {rev.status !== "REJECTED" && (
                  <button
                    type="button"
                    onClick={() =>
                      setModerateTarget({
                        reviewId: rev.id,
                        nextStatus: "REJECTED",
                        userName: `${rev.user?.firstName || ""} ${rev.user?.lastName || ""}`,
                        restaurantName: rev.restaurant?.name || "Campus Eatery",
                      })
                    }
                    className="px-3.5 py-1.5 rounded-sm bg-muted hover:bg-muted/80 text-foreground text-xs font-bold transition-all border border-border/40 cursor-pointer flex items-center gap-1.5"
                    title="Reject review"
                  >
                    <X size={14} />
                    <span>Reject</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setDeleteTarget(rev)}
                  className="p-1.5 rounded-sm bg-muted/60 hover:bg-red-500/15 hover:text-red-600 text-muted-foreground transition-colors border-0 cursor-pointer"
                  title="Delete review permanently"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 4. MODAL: Moderation Confirmation */}
      {moderateTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card w-full max-w-md rounded-sm p-5 shadow-xl border border-border/40 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2 text-foreground font-bold">
                {moderateTarget.nextStatus === "APPROVED" ? (
                  <CheckCircle size={18} className="text-emerald-600" />
                ) : (
                  <XCircle size={18} className="text-rose-600" />
                )}
                <h3 className="text-base">
                  {moderateTarget.nextStatus === "APPROVED" ? "Approve Review" : "Reject Review"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModerateTarget(null)}
                className="w-7 h-7 rounded-full bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center transition-colors cursor-pointer border-0"
              >
                <X size={15} />
              </button>
            </div>

            <p className="text-sm text-muted-foreground">
              {moderateTarget.nextStatus === "APPROVED" ? (
                <>
                  Publish this review by <strong className="text-foreground">{moderateTarget.userName}</strong> for{" "}
                  <strong className="text-foreground">{moderateTarget.restaurantName}</strong>? It will become publicly visible to students and update the eatery's average rating.
                </>
              ) : (
                <>
                  Reject this review by <strong className="text-foreground">{moderateTarget.userName}</strong>? It will be hidden from public storefront views.
                </>
              )}
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setModerateTarget(null)}
                className="px-3.5 py-1.5 rounded-sm bg-muted hover:bg-muted/80 text-foreground text-sm font-bold border-0 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmModeration}
                disabled={isUpdating}
                className={cn(
                  "px-4 py-1.5 rounded-sm text-white text-sm font-bold border-0 cursor-pointer flex items-center gap-1.5",
                  moderateTarget.nextStatus === "APPROVED"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-rose-600 hover:bg-rose-700"
                )}
              >
                <Check size={14} />
                <span>{isUpdating ? "Updating..." : "Confirm"}</span>
              </button>
            </div>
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
                <h3 className="text-base text-foreground">Delete Review Permanently</h3>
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
              Are you sure you want to permanently delete this review by{" "}
              <strong className="text-foreground">
                {deleteTarget.user?.firstName} {deleteTarget.user?.lastName}
              </strong>
              ? This action cannot be undone.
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
                <span>{isDeleting ? "Deleting..." : "Delete Review"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
