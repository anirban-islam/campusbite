"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Announcement, Header, Footer } from "@/components/layout";
import {
  MapPin,
  Star,
  Clock,
  Bike,
  Phone,
  Shield,
  ChevronLeft,
  ShoppingCart,
  Check,
  Flame,
  Store,
  Info,
  Search,
  X,
  ArrowUpDown,
  Filter,
  MessageSquare,
  User,
  Send,
  Plus,
} from "@/lib/icons";
import { toast } from "@/components/ui";
import { cn } from "@/lib/utils";
import { useCart } from "@/lib/cart-context";

type MenuSortOption = "featured" | "price-low" | "price-high" | "rating" | "fastest";

function RestaurantDetailContent() {
  const params = useParams();
  const router = useRouter();
  const restaurantId = params?.id as string;

  const [restaurant, setRestaurant] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & Sorting
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState<MenuSortOption>("featured");
  const [visibleCount, setVisibleCount] = useState(8);
  const [addedItems, setAddedItems] = useState<Record<string, boolean>>({});
  const { addItem, setIsCartOpen } = useCart();

  // Review Form & Reviews State
  const [reviewsList, setReviewsList] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewDish, setReviewDish] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Load restaurant details & current user
  useEffect(() => {
    if (!restaurantId) return;

    setLoading(true);
    Promise.all([
      fetch(`/api/restaurants/${restaurantId}`).then((r) => r.ok ? r.json() : null),
      fetch("/api/auth/me").then((r) => r.ok ? r.json() : null),
    ])
      .then(([restData, authData]) => {
        if (restData?.restaurant) {
          setRestaurant(restData.restaurant);
          if (restData.restaurant.reviews) {
            setReviewsList(restData.restaurant.reviews);
          }
        } else {
          setError("Restaurant not found or temporarily unavailable.");
        }

        if (authData?.user) {
          setCurrentUser(authData.user);
        }
      })
      .catch((err) => {
        console.error("Failed to load restaurant details:", err);
        setError("Network error loading dining counter.");
      })
      .finally(() => setLoading(false));
  }, [restaurantId]);

  const handleOpenReviewModal = () => {
    if (!currentUser) {
      toast.info("Please sign in to leave a review", {
        description: "Only verified campus students, faculty, or staff can review dining kitchens.",
      });
      router.push(`/login?callbackUrl=/restaurants/${restaurantId}`);
      return;
    }
    setIsReviewOpen(true);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) {
      toast.error("Please enter your review feedback");
      return;
    }

    try {
      setIsSubmittingReview(true);
      const res = await fetch(`/api/restaurants/${restaurantId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating: reviewRating,
          comment: reviewComment,
          dishName: reviewDish || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to submit review");

      toast.success("Review submitted for moderation!", {
        description: "Your review has been sent to campus admins and will go live once verified.",
      });
      setIsReviewOpen(false);
      setReviewComment("");
      setReviewDish("");
      setReviewRating(5);
    } catch (err: any) {
      toast.error(err.message || "Failed to submit review");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  // Extract menu items from restaurant
  const meals = restaurant?.meals || [];

  // Extract categories dynamically
  const categories = useMemo(() => {
    const set = new Set<string>();
    meals.forEach((m: any) => {
      if (m.category?.name) set.add(m.category.name);
    });
    return ["All", ...Array.from(set)];
  }, [meals]);

  // Filter & Sort Meals
  const filteredMeals = useMemo(() => {
    let result = [...meals];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (m: any) =>
          m.name.toLowerCase().includes(q) ||
          (m.description && m.description.toLowerCase().includes(q))
      );
    }

    if (selectedCategory !== "All") {
      result = result.filter((m: any) => m.category?.name === selectedCategory);
    }

    if (sortBy === "price-low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === "rating") {
      result.sort((a, b) => (b.rating || 4.8) - (a.rating || 4.8));
    }

    return result;
  }, [meals, searchQuery, selectedCategory, sortBy]);

  const handleAddToCart = (meal: any) => {
    addItem({
      id: meal.id,
      name: meal.name,
      price: meal.price,
      originalPrice: meal.originalPrice || undefined,
      restaurantId: restaurant?.id || "",
      station: restaurant?.name || "Campus Dining",
      image: meal.image || meal.imageUrl,
      prepTime: meal.prepTime,
    });
    setAddedItems((prev) => ({ ...prev, [meal.id]: true }));
    toast.success(`Added ${meal.name} to tray!`, {
      description: "Ready for Dorm Delivery checkout.",
    });
    setTimeout(() => {
      setAddedItems((prev) => ({ ...prev, [meal.id]: false }));
    }, 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        <Announcement variant="subtle" />
        <Header />
        <main className="flex-1 flex items-center justify-center py-32">
          <div className="text-center space-y-3">
            <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm font-semibold text-muted-foreground">Loading dining kitchen details...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !restaurant) {
    return (
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        <Announcement variant="subtle" />
        <Header />
        <main className="flex-1 flex items-center justify-center py-32">
          <div className="text-center space-y-4 max-w-md mx-auto px-4">
            <Store className="w-12 h-12 text-muted-foreground/40 mx-auto" />
            <h2 className="text-xl font-bold text-foreground">{error || "Station Not Found"}</h2>
            <p className="text-sm text-muted-foreground">
              This dining counter may have closed or changed location on campus.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-primary text-white text-sm font-bold"
            >
              <ChevronLeft size={16} />
              <span>Back to Campus Dining</span>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Announcement variant="subtle" />
      <Header />

      <main className="flex-1 pb-16">
        {/* 1. HERO COVER BANNER (Section width / max-w-7xl container) */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6">
          <div className="relative w-full h-64 sm:h-80 md:h-96 rounded-sm overflow-hidden bg-neutral-900 border border-border/40 shadow-xs">
            <img
              src={restaurant.cover}
              alt={restaurant.name}
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=1200&auto=format&fit=crop";
              }}
              className="w-full h-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/20" />

            {/* Navigation Breadcrumb Back */}
            <div className="absolute top-5 left-4 sm:left-6 z-10">
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-sm bg-black/60 hover:bg-black/80 text-white text-xs font-bold backdrop-blur-md transition-all shadow-xs border border-white/10"
              >
                <ChevronLeft size={16} />
                <span>All Dining Stations</span>
              </Link>
            </div>

            {/* Bottom Hero Info Overlay */}
            <div className="absolute bottom-5 left-4 sm:left-6 right-4 sm:right-6 z-10 flex flex-col md:flex-row md:items-end justify-between gap-4 text-white">
              <div className="space-y-2 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-sm text-xs font-bold bg-[#c34e31] text-white">
                    {restaurant.category || "Dining Hall"}
                  </span>
                  {restaurant.featuredBadge && (
                    <span className="px-2.5 py-0.5 rounded-sm text-xs font-bold bg-amber-500 text-slate-950">
                      {restaurant.featuredBadge}
                    </span>
                  )}
                  <span className="px-2.5 py-0.5 rounded-sm text-xs font-bold bg-emerald-500/80 text-white backdrop-blur-xs flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    Live Kitchen Open
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-white">
                  {restaurant.name}
                </h1>

                <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-neutral-300 font-medium pt-1">
                  <div className="flex items-center gap-1.5">
                    <MapPin size={14} className="text-[#c34e31]" />
                    <span>{restaurant.address}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock size={14} className="text-amber-400" />
                    <span>{restaurant.deliveryTime || "15-20 min"}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Bike size={14} className="text-emerald-400" />
                    <span>{restaurant.deliveryFee || "Free Dorm Delivery"}</span>
                  </div>
                </div>
              </div>

              {/* Rating Box */}
              <div className="flex items-center gap-3 bg-black/60 backdrop-blur-md p-3 rounded-sm border border-white/10 shrink-0 self-start md:self-auto">
                <div className="flex items-center gap-1 bg-amber-500 text-slate-950 px-2.5 py-1 rounded-sm font-black text-sm">
                  <Star size={15} className="fill-slate-950" />
                  <span>{restaurant.rating}</span>
                </div>
                <div className="text-xs">
                  <div className="font-bold text-white">{restaurant.reviewCount || reviewsList.length} Campus Reviews</div>
                  <div className="text-neutral-400">Verified student eaters</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 2. BODY CONTENT: MENU & REVIEWS */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
          {/* Controls: Category Filter Tabs, Search & Sort */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-sm bg-card border border-border/40 shadow-xs">
            {/* Category Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none flex-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    "px-3.5 py-1.5 rounded-sm text-xs font-bold transition-all border-0 cursor-pointer whitespace-nowrap",
                    selectedCategory === cat
                      ? "bg-[#c34e31] text-white shadow-xs"
                      : "bg-muted/40 text-muted-foreground hover:text-foreground hover:bg-muted/70"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Search & Sort */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="relative w-48 sm:w-60">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search this menu..."
                  className="w-full pl-9 pr-3 py-1.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-xs sm:text-sm text-foreground outline-none border border-border/40 focus:ring-1 focus:ring-primary"
                />
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as MenuSortOption)}
                className="px-3 py-1.5 rounded-sm bg-muted/40 text-xs sm:text-sm font-semibold text-foreground border border-border/40 outline-none cursor-pointer"
              >
                <option value="featured">Featured First</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>

          {/* Menu Items Grid */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-black text-foreground tracking-tight">
                  Dishes & Menu Items
                </h2>
                <p className="text-xs text-muted-foreground">
                  Showing {filteredMeals.length} fresh kitchen meals available for order
                </p>
              </div>
            </div>

            {filteredMeals.length === 0 ? (
              <div className="py-20 text-center bg-card rounded-sm border border-border/40 p-6">
                <Store className="w-12 h-12 text-muted-foreground/40 mx-auto mb-3" />
                <h3 className="text-base font-bold text-foreground">No Meals Found</h3>
                <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">
                  {searchQuery
                    ? `No menu items match "${searchQuery}".`
                    : "No menu items are currently listed under this category."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {filteredMeals.slice(0, visibleCount).map((meal: any) => (
                  <div
                    key={meal.id}
                    className="flex flex-col rounded-sm bg-card border border-border/40 shadow-xs overflow-hidden group hover:border-primary/40 transition-all"
                  >
                    <div className="relative w-full h-44 overflow-hidden bg-muted">
                      <img
                        src={meal.image}
                        alt={meal.name}
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=600&auto=format&fit=crop";
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {meal.badge && (
                        <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-sm text-xs font-bold bg-[#c34e31] text-white shadow-xs">
                          {meal.badge}
                        </span>
                      )}
                      {meal.isSpicy && (
                        <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-sm text-xs font-bold bg-red-600 text-white shadow-xs flex items-center gap-1">
                          <Flame size={12} /> Spicy
                        </span>
                      )}
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <div className="text-xs text-muted-foreground font-semibold flex items-center justify-between">
                          <span>{meal.category?.name || "Campus Dining"}</span>
                          <span className="flex items-center gap-1">
                            <Clock size={11} /> {meal.prepTime || "10-15 min"}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-foreground line-clamp-1 mt-1">
                          {meal.name}
                        </h3>
                        {meal.description && (
                          <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                            {meal.description}
                          </p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-border/40 flex items-center justify-between">
                        <div>
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-lg font-black text-foreground">৳{meal.price}</span>
                            {meal.originalPrice && (
                              <span className="text-xs text-muted-foreground line-through">
                                ৳{meal.originalPrice}
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAddToCart(meal)}
                          className={cn(
                            "px-3 py-1.5 rounded-sm text-xs font-bold transition-all border-0 cursor-pointer flex items-center gap-1.5 shadow-xs",
                            addedItems[meal.id]
                              ? "bg-emerald-600 text-white"
                              : "bg-[#c34e31] hover:bg-[#a83c22] text-white"
                          )}
                        >
                          {addedItems[meal.id] ? (
                            <>
                              <Check size={14} />
                              <span>Added</span>
                            </>
                          ) : (
                            <>
                              <Plus size={14} />
                              <span>Order</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {filteredMeals.length > visibleCount && (
              <div className="text-center pt-6">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 8)}
                  className="px-5 py-2.5 rounded-sm bg-muted hover:bg-muted/80 text-foreground text-sm font-bold border border-border/40 cursor-pointer shadow-xs"
                >
                  Load More Dishes ({filteredMeals.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </div>

          {/* 3. REVIEWS & TESTIMONIALS SECTION */}
          <div className="pt-6 border-t border-border/40 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-black text-foreground tracking-tight flex items-center gap-2">
                  <span>Student Dining Reviews</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-600 text-xs font-bold">
                    ★ {restaurant.rating} / 5.0
                  </span>
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Verified campus feedback from dormitory deliveries and counter pickups
                </p>
              </div>

              <button
                type="button"
                onClick={handleOpenReviewModal}
                className="px-4 py-2 rounded-sm bg-[#c34e31] hover:bg-[#a83c22] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 border-0 cursor-pointer self-start sm:self-auto"
              >
                <MessageSquare size={14} />
                <span>Write a Review</span>
              </button>
            </div>

            {reviewsList.length === 0 ? (
              <div className="py-12 text-center bg-card rounded-sm border border-border/40 p-6">
                <MessageSquare className="w-10 h-10 text-muted-foreground/40 mx-auto mb-2" />
                <h3 className="text-sm font-bold text-foreground">No approved reviews yet</h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Be the first campus eater to review this kitchen station!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {reviewsList.map((rev: any) => (
                  <div
                    key={rev.id}
                    className="p-4 rounded-sm bg-card border border-border/40 shadow-xs space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-0.5 text-amber-500">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              size={13}
                              className={cn(
                                i < rev.rating
                                  ? "fill-amber-500 text-amber-500"
                                  : "text-muted-foreground/30"
                              )}
                            />
                          ))}
                        </div>
                        <span className="text-[11px] text-muted-foreground">
                          {new Date(rev.createdAt || Date.now()).toLocaleDateString([], {
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-foreground/90 font-medium italic">
                        "{rev.comment}"
                      </p>
                    </div>

                    <div className="pt-2 border-t border-border/30 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-[10px]">
                          {rev.user?.firstName?.[0] || "S"}
                        </div>
                        <span className="font-bold text-foreground">
                          {rev.user?.firstName || "Campus Student"} {rev.user?.lastName || ""}
                        </span>
                      </div>
                      {rev.dishName && (
                        <span className="text-[11px] text-muted-foreground truncate max-w-[120px]">
                          {rev.dishName}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* 4. MODAL: Write Review */}
      {isReviewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card w-full max-w-md rounded-sm p-6 shadow-xl border border-border/40 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-black text-foreground">
                  Review {restaurant.name}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Share your experience with meal delivery and taste.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsReviewOpen(false)}
                className="w-7 h-7 rounded-full bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center transition-colors cursor-pointer border-0"
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Rating (1 to 5 Stars)
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-1 cursor-pointer transition-transform hover:scale-110"
                    >
                      <Star
                        size={24}
                        className={cn(
                          star <= reviewRating
                            ? "fill-amber-500 text-amber-500"
                            : "text-muted-foreground/30"
                        )}
                      />
                    </button>
                  ))}
                  <span className="text-sm font-bold text-foreground ml-2">
                    {reviewRating} Star{reviewRating > 1 ? "s" : ""}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-1.5">
                  Dish or Item Ordered (Optional)
                </label>
                <input
                  type="text"
                  value={reviewDish}
                  onChange={(e) => setReviewDish(e.target.value)}
                  placeholder="e.g. Double Smash Beef Burger"
                  className="w-full px-3.5 py-2 rounded-sm bg-muted/40 text-sm text-foreground outline-none border border-border/40 font-medium"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-1.5">
                  Your Review *
                </label>
                <textarea
                  rows={3}
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Tell campus eaters about the taste, portion, temperature, and delivery speed..."
                  className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 text-sm text-foreground outline-none border border-border/40 font-medium resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border/40">
                <button
                  type="button"
                  onClick={() => setIsReviewOpen(false)}
                  className="px-4 py-2 rounded-sm bg-muted hover:bg-muted/80 text-foreground text-sm font-bold border-0 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReview}
                  className="px-5 py-2 rounded-sm bg-[#c34e31] hover:bg-[#a83c22] text-white text-sm font-bold border-0 cursor-pointer flex items-center gap-1.5"
                >
                  <Send size={14} />
                  <span>{isSubmittingReview ? "Submitting..." : "Submit Review"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default function RestaurantDetailPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center space-y-3">
            <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm font-semibold text-muted-foreground">Loading dining kitchen...</p>
          </div>
        </div>
      }
    >
      <RestaurantDetailContent />
    </React.Suspense>
  );
}
