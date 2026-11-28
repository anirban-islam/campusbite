"use client";

import React, { useState } from "react";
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
} from "@/lib/icons";
import { toast } from "@/components/ui";
import { cn } from "@/lib/utils";

export interface ReviewItem {
  id: string;
  restaurantId: string;
  restaurantName: string;
  userName: string;
  userEmail: string;
  rating: number;
  comment: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  dishName?: string;
}

export const initialReviews: ReviewItem[] = [
  {
    id: "rev-1",
    restaurantId: "rest-1",
    restaurantName: "Central Dining Hall",
    userName: "Alex Rivera",
    userEmail: "alex@campus.edu",
    rating: 5,
    comment: "The artisan flatbread was hot and delivered to West Hall within 12 minutes! Super crispy pepperoni.",
    status: "pending",
    createdAt: "10 mins ago",
    dishName: "Crispy Pepperoni Artisan Flatbread",
  },
  {
    id: "rev-2",
    restaurantId: "rest-2",
    restaurantName: "Night Wok & Bowls",
    userName: "Fatima Noor",
    userEmail: "fatima@campus.edu",
    rating: 5,
    comment: "Best midnight spicy fried rice in campus. Always saves us during finals week.",
    status: "pending",
    createdAt: "25 mins ago",
    dishName: "Spicy Szechuan Wok Fried Rice",
  },
  {
    id: "rev-3",
    restaurantId: "rest-4",
    restaurantName: "The Smash Burger Lab",
    userName: "Tanvir Hasan",
    userEmail: "tanvir@campus.edu",
    rating: 4,
    comment: "Burger patties are nice and juicy, fries were great but could use a bit more seasoning.",
    status: "pending",
    createdAt: "1 hour ago",
    dishName: "Double Smash Beef Burger",
  },
  {
    id: "rev-4",
    restaurantId: "rest-3",
    restaurantName: "Campus Cafe & Bakery",
    userName: "Maya Lin",
    userEmail: "maya@campus.edu",
    rating: 5,
    comment: "Caramel cold brew never misses! Perfect roast and fast pickup at the library plaza counter.",
    status: "approved",
    createdAt: "3 hours ago",
    dishName: "Caramel Cold Brew & Croissant",
  },
  {
    id: "rev-5",
    restaurantId: "rest-5",
    restaurantName: "Tandoori Nights & Biryani",
    userName: "Zubair Ahmed",
    userEmail: "zubair@campus.edu",
    rating: 4,
    comment: "Generous mutton portion and fragrant basmati rice. Great dinner combo deal.",
    status: "approved",
    createdAt: "5 hours ago",
    dishName: "Kacchi Mutton Dum Biryani",
  },
  {
    id: "rev-6",
    restaurantId: "rest-1",
    restaurantName: "Central Dining Hall",
    userName: "Emily Chen",
    userEmail: "emily@campus.edu",
    rating: 2,
    comment: "Pasta was a bit cold by the time it arrived at North Residence.",
    status: "rejected",
    createdAt: "1 day ago",
    dishName: "Creamy Truffle Mushroom Fettuccine",
  },
];

interface ReviewsManagerProps {
  userRole?: string;
  activeFilter?: string; // "reviews-pending" | "reviews-approved" | "reviews-all"
}

export function ReviewsManager({
  userRole = "admin",
  activeFilter = "reviews-pending",
}: ReviewsManagerProps) {
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusTab, setStatusTab] = useState<"all" | "pending" | "approved" | "rejected">(
    activeFilter === "reviews-approved"
      ? "approved"
      : activeFilter === "reviews-all"
      ? "all"
      : "pending"
  );

  const handleApprove = (id: string, restaurantName: string) => {
    setReviews((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "approved" } : r))
    );
    toast.success("Review Approved & Published", {
      description: `Review for ${restaurantName} is now visible to students.`,
    });
  };

  const handleReject = (id: string) => {
    setReviews((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "rejected" } : r))
    );
    toast.info("Review Rejected", {
      description: "Review has been declined and hidden from public display.",
    });
  };

  const handleDelete = (id: string) => {
    setReviews((prev) => prev.filter((r) => r.id !== id));
    toast.success("Review Deleted");
  };

  // Filter reviews based on search & tab
  const filteredReviews = reviews.filter((r) => {
    const matchesTab = statusTab === "all" || r.status === statusTab;
    const matchesSearch =
      searchQuery.trim() === "" ||
      r.restaurantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.comment.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.dishName && r.dishName.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesTab && matchesSearch;
  });

  const pendingCount = reviews.filter((r) => r.status === "pending").length;
  const approvedCount = reviews.filter((r) => r.status === "approved").length;

  return (
    <div className="space-y-6">
      {/* Top Header & Status Cards */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
            Restaurant Reviews Management
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            {userRole === "admin"
              ? "Moderate and approve incoming student reviews across all campus dining stations"
              : "Review and approve student feedback for your kitchen"}
          </p>
        </div>

        {/* Counter Pills */}
        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-400 text-xs font-bold flex items-center gap-1.5">
            <Clock size={14} />
            <span>{pendingCount} Pending Approval</span>
          </span>
          <span className="px-3 py-1.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs font-bold flex items-center gap-1.5">
            <CheckCircle size={14} />
            <span>{approvedCount} Live Reviews</span>
          </span>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 p-3 rounded-lg bg-card border border-border/40 shadow-xs">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by restaurant, student name, or comment..."
            className="w-full pl-9 pr-3 py-1.5 rounded-md bg-muted/40 hover:bg-muted/60 focus:bg-background text-xs sm:text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0"
          />
        </div>

        {/* Status Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          {[
            { id: "pending", label: "Pending", count: pendingCount },
            { id: "approved", label: "Approved", count: approvedCount },
            { id: "rejected", label: "Rejected" },
            { id: "all", label: "All Reviews", count: reviews.length },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusTab(tab.id as any)}
              className={cn(
                "px-3 py-1.5 rounded-md text-xs font-bold transition-all border-0 cursor-pointer whitespace-nowrap",
                statusTab === tab.id
                  ? "bg-primary text-white shadow-xs"
                  : "bg-muted/40 text-muted-foreground hover:text-foreground hover:bg-muted/70"
              )}
            >
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className={cn("ml-1.5 px-1.5 py-0.2 rounded-full text-[10px]", statusTab === tab.id ? "bg-white/20 text-white" : "bg-muted text-muted-foreground")}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Reviews List */}
      {filteredReviews.length === 0 ? (
        <div className="py-14 text-center flex flex-col items-center justify-center bg-card rounded-xl border border-border/40">
          <MessageSquare className="w-10 h-10 text-muted-foreground/40 mb-3" />
          <h3 className="text-base font-bold text-foreground">No reviews found</h3>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm">
            There are currently no reviews matching the selected filter or search keyword.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredReviews.map((rev) => (
            <div
              key={rev.id}
              className="p-5 rounded-xl bg-card border border-border/40 shadow-xs flex flex-col md:flex-row md:items-start justify-between gap-4 transition-all hover:border-border"
            >
              {/* Left Details */}
              <div className="space-y-2 flex-1">
                {/* Kitchen & Timestamp */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1.5 font-bold text-sm text-foreground">
                    <Store size={15} className="text-primary" />
                    <span>{rev.restaurantName}</span>
                  </div>

                  {rev.dishName && (
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-muted text-muted-foreground">
                      {rev.dishName}
                    </span>
                  )}

                  <span className="text-xs text-muted-foreground">
                    • {rev.createdAt}
                  </span>

                  {/* Status Badge */}
                  <span
                    className={cn(
                      "px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider",
                      rev.status === "approved"
                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                        : rev.status === "pending"
                        ? "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                        : "bg-red-500/15 text-red-700 dark:text-red-400"
                    )}
                  >
                    {rev.status === "approved" ? "Live" : rev.status}
                  </span>
                </div>

                {/* Star Rating Display */}
                <div className="flex items-center gap-1 text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={14}
                      className={i < rev.rating ? "fill-amber-400 text-amber-400" : "text-neutral-300 dark:text-neutral-700"}
                    />
                  ))}
                  <span className="text-xs font-bold text-foreground ml-1">
                    {rev.rating}.0 / 5.0
                  </span>
                </div>

                {/* Review Text */}
                <p className="text-sm text-neutral-700 dark:text-neutral-200 leading-relaxed">
                  "{rev.comment}"
                </p>

                {/* Reviewer Details */}
                <div className="flex items-center gap-2 text-xs text-muted-foreground pt-1">
                  <User size={13} className="text-muted-foreground" />
                  <span className="font-semibold text-foreground">{rev.userName}</span>
                  <span>({rev.userEmail})</span>
                </div>
              </div>

              {/* Action Buttons for Admin or Vendor */}
              <div className="flex items-center gap-2 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-border/40">
                {rev.status === "pending" && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleApprove(rev.id, rev.restaurantName)}
                      className="px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer border-0"
                    >
                      <CheckCircle size={14} />
                      <span>Approve</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleReject(rev.id)}
                      className="px-3 py-1.5 rounded-md bg-muted hover:bg-red-500/10 hover:text-red-600 text-muted-foreground text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border-0"
                    >
                      <XCircle size={14} />
                      <span>Decline</span>
                    </button>
                  </>
                )}

                {rev.status === "approved" && (
                  <button
                    type="button"
                    onClick={() => handleReject(rev.id)}
                    className="px-3 py-1.5 rounded-md bg-muted hover:bg-muted/80 text-muted-foreground text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border-0"
                  >
                    <span>Unpublish</span>
                  </button>
                )}

                {rev.status === "rejected" && (
                  <button
                    type="button"
                    onClick={() => handleApprove(rev.id, rev.restaurantName)}
                    className="px-3 py-1.5 rounded-md bg-emerald-600/15 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-600/25 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border-0"
                  >
                    <CheckCircle size={14} />
                    <span>Re-Approve</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleDelete(rev.id)}
                  title="Delete Review"
                  className="p-1.5 rounded-md hover:bg-red-500/10 text-muted-foreground hover:text-red-500 transition-colors border-0 cursor-pointer"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
