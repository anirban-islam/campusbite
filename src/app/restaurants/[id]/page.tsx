"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Announcement, Header, Footer } from "@/components/layout";
import { allDemoRestaurants } from "@/components/storefont/AllRestaurantsSection";
import { allDemoMeals } from "@/components/storefont/AllMealsSection";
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
} from "@/lib/icons";
import { toast } from "@/components/ui";
import { cn } from "@/lib/utils";

type MenuSortOption = "featured" | "price-low" | "price-high" | "rating" | "fastest";

export default function RestaurantDetailPage() {
  const params = useParams();
  const router = useRouter();
  const restaurantId = params?.id as string;

  const restaurant =
    allDemoRestaurants.find((r) => r.id === restaurantId) ||
    allDemoRestaurants[0];

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState<MenuSortOption>("featured");
  const [visibleCount, setVisibleCount] = useState(8);
  const [addedItems, setAddedItems] = useState<Record<string, boolean>>({});

  // Review Form & Reviews State
  const [reviewsList, setReviewsList] = useState([
    {
      id: "rev-user-1",
      userName: "Maya Lin",
      rating: 5,
      date: "Yesterday",
      comment: "Super fresh and delivered right to our common room on time. Loved it!",
      dish: "Campus Favorite",
    },
    {
      id: "rev-user-2",
      userName: "Alex Rivera",
      rating: 5,
      date: "3 days ago",
      comment: "Generous portions and very crispy flatbread. Five stars for the midnight kitchen team.",
      dish: "Artisan Special",
    },
  ]);

  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewDish, setReviewDish] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Check login state
  React.useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) {
          setCurrentUser(data.user);
        }
      })
      .catch(() => {});
  }, []);

  const handleOpenReviewModal = () => {
    if (!currentUser) {
      toast.info("Please sign in to leave a review", {
        description: "Only verified campus students, faculty, or staff can review dining kitchens.",
      });
      router.push("/login");
      return;
    }
    setIsReviewOpen(true);
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) {
      toast.error("Please provide review feedback");
      return;
    }

    setIsSubmittingReview(true);
    setTimeout(() => {
      setIsSubmittingReview(false);
      setIsReviewOpen(false);
      toast.success("Review Submitted for Approval!", {
        description: "Your review has been sent to the kitchen admin & vendor for approval before going live.",
      });
      setReviewComment("");
      setReviewDish("");
    }, 600);
  };

  // Gather restaurant menu items: meals from this station or category, supplemented with full demo meals
  const menuItems = useMemo(() => {
    const stationMeals = allDemoMeals.filter(
      (m) =>
        m.station.toLowerCase().includes(restaurant.name.toLowerCase().split(" ")[0]) ||
        m.category.toLowerCase().includes(restaurant.category.toLowerCase().split(" ")[0])
    );
    return stationMeals.length >= 6 ? stationMeals : allDemoMeals;
  }, [restaurant]);

  const categories = useMemo(() => {
    return ["All", ...Array.from(new Set(menuItems.map((m) => m.category)))];
  }, [menuItems]);

  // Filter and sort items dynamically
  const filteredItems = useMemo(() => {
    return menuItems
      .filter((meal) => {
        const matchesSearch =
          searchQuery.trim() === "" ||
          meal.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          meal.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
          meal.station.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesCategory =
          selectedCategory === "All" || meal.category === selectedCategory;

        return matchesSearch && matchesCategory;
      })
      .sort((a, b) => {
        if (sortBy === "price-low") return a.price - b.price;
        if (sortBy === "price-high") return b.price - a.price;
        if (sortBy === "rating") return b.rating - a.rating;
        if (sortBy === "fastest") {
          const aTime = parseInt(a.prepTime.split("-")[0]) || 0;
          const bTime = parseInt(b.prepTime.split("-")[0]) || 0;
          return aTime - bTime;
        }
        return 0; // "featured" maintains natural order
      });
  }, [menuItems, searchQuery, selectedCategory, sortBy]);

  const displayedItems = filteredItems.slice(0, visibleCount);
  const hasMore = visibleCount < filteredItems.length;

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + 4);
  };

  const handleAddToCart = (e: React.MouseEvent, meal: any) => {
    e.preventDefault();
    e.stopPropagation();

    setAddedItems((prev) => ({ ...prev, [meal.id]: true }));
    toast.success("Added to Cart", {
      description: `${meal.name} (৳${meal.price}) added to your tray.`,
    });

    setTimeout(() => {
      setAddedItems((prev) => ({ ...prev, [meal.id]: false }));
    }, 1800);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Announcement variant="subtle" />
      <Header />

      <main className="flex-1 pb-16">
        {/* Breadcrumb & Navigation */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary transition-colors"
          >
            <ChevronLeft size={16} />
            <span>Back to Campus Dining</span>
          </Link>
        </div>

        {/* Restaurant Hero Banner */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-2xl overflow-hidden shadow-sm bg-neutral-900 h-64 sm:h-80 md:h-96">
            <img
              src={restaurant.cover}
              alt={restaurant.name}
              className="w-full h-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/20" />

            {/* Badges on Top */}
            <div className="absolute top-4 left-4 sm:top-6 sm:left-6 flex items-center gap-2">
              {restaurant.featuredBadge && (
                <span className="px-3 py-1 rounded-md text-xs font-bold bg-primary text-white shadow-xs">
                  {restaurant.featuredBadge}
                </span>
              )}
              <span
                className={cn(
                  "px-3 py-1 rounded-md text-xs font-bold backdrop-blur-xs flex items-center gap-1.5 shadow-xs",
                  restaurant.isOpen
                    ? "bg-emerald-600/90 text-white"
                    : "bg-neutral-800/90 text-neutral-300"
                )}
              >
                <span
                  className={cn(
                    "w-2 h-2 rounded-full",
                    restaurant.isOpen ? "bg-white animate-pulse" : "bg-neutral-400"
                  )}
                />
                {restaurant.isOpen ? "Open for Orders" : "Closed"}
              </span>
            </div>

            {/* Details Overlay at Bottom */}
            <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 text-white">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight leading-tight">
                {restaurant.name}
              </h1>

              <div className="flex items-center gap-2 text-xs sm:text-sm text-neutral-300 mt-2">
                <MapPin size={15} className="text-primary shrink-0" />
                <span>{restaurant.address}</span>
              </div>

              <p className="text-xs sm:text-sm text-neutral-300/90 mt-2 max-w-2xl line-clamp-2">
                {restaurant.description}
              </p>

              {/* Stats Bar */}
              <div className="flex flex-wrap items-center gap-4 sm:gap-6 mt-4 pt-3 border-t border-white/15 text-xs font-semibold">
                <div className="flex items-center gap-1.5 text-amber-300">
                  <Star size={14} className="fill-amber-400 text-amber-400" />
                  <span className="font-bold">{restaurant.rating}</span>
                  <span className="text-neutral-400 font-normal">
                    ({restaurant.reviewCount} campus reviews)
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-neutral-200">
                  <Clock size={14} className="text-primary" />
                  <span>{restaurant.deliveryTime} prep</span>
                </div>

                <div className="flex items-center gap-1.5 text-emerald-400">
                  <Bike size={14} />
                  <span>{restaurant.deliveryFee}</span>
                </div>

                <div className="text-neutral-300 font-normal">
                  Min. Order: <strong className="text-white">{restaurant.minOrder}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Menu Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
          <div className="pb-4 border-b border-border/50">
            <h2 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">
              Kitchen Menu & Offerings
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Freshly prepared meals ready for dorm drop-off or counter pickup
            </p>
          </div>

          {/* Menu Search & Sort Control Bar */}
          <div className="bg-card rounded-lg p-3 sm:p-4 shadow-xs mt-6 mb-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 border-0">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleCount(8);
                }}
                placeholder="Search menu items or ingredients..."
                className="w-full pl-10 pr-9 py-2 rounded-md bg-muted/50 hover:bg-muted/70 focus:bg-background text-sm text-foreground placeholder:text-muted-foreground transition-all duration-200 outline-none focus:ring-1 focus:ring-primary border-0"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Sort Selector & Result Count */}
            <div className="flex items-center gap-3 self-end md:self-auto w-full md:w-auto">
              <div className="flex items-center gap-2 bg-muted/50 px-3 py-2 rounded-md text-xs font-medium text-foreground">
                <ArrowUpDown className="w-3.5 h-3.5 text-primary shrink-0" />
                <span className="text-muted-foreground hidden sm:inline">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as MenuSortOption)}
                  className="bg-transparent text-xs font-semibold text-foreground outline-none cursor-pointer pr-2 border-0"
                >
                  <option value="featured">Featured First</option>
                  <option value="rating">Highest Rated</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="fastest">Fastest Prep</option>
                </select>
              </div>

              <span className="text-xs text-muted-foreground whitespace-nowrap">
                <strong className="text-foreground">{filteredItems.length}</strong> items
              </span>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-3 mb-6">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setVisibleCount(8);
                }}
                className={cn(
                  "px-3.5 py-1.5 rounded-md text-xs font-bold whitespace-nowrap transition-all border-0 cursor-pointer",
                  selectedCategory === cat
                    ? "bg-primary text-white shadow-xs"
                    : "bg-card text-muted-foreground hover:text-foreground hover:bg-card/80 shadow-2xs"
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Menu Items Grid or Empty State */}
          {filteredItems.length === 0 ? (
            <div className="py-14 text-center flex flex-col items-center justify-center bg-card rounded-lg my-6">
              <Filter className="w-10 h-10 text-muted-foreground/40 mb-3" />
              <h3 className="text-base font-bold text-foreground">No dishes found</h3>
              <p className="text-xs text-muted-foreground mt-1 max-w-sm">
                No items match "{searchQuery}" in this kitchen menu. Try another keyword or reset the filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("All");
                }}
                className="mt-4 px-4 py-2 rounded-md bg-primary text-white text-xs font-bold hover:bg-primary/90 transition-all border-0 cursor-pointer"
              >
                Reset Menu Search
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {displayedItems.map((meal) => {
                const isAdded = !!addedItems[meal.id];

                return (
                  <div
                    key={meal.id}
                    className="flex flex-col rounded-lg bg-card overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 hover:-translate-y-1 group border-0"
                  >
                    <div className="relative w-full h-44 overflow-hidden bg-muted">
                      <img
                        src={meal.image}
                        alt={meal.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

                      {meal.badge && (
                        <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-primary text-white shadow-xs">
                          {meal.badge}
                        </span>
                      )}

                      {meal.isSpicy && (
                        <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-red-600 text-white shadow-xs flex items-center gap-1">
                          <Flame size={11} /> Spicy
                        </span>
                      )}

                      <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-black/65 text-white backdrop-blur-xs flex items-center gap-1">
                        <Clock size={11} className="text-primary" /> {meal.prepTime}
                      </span>

                      <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-black/65 text-amber-300 backdrop-blur-xs flex items-center gap-1">
                        <Star size={11} className="fill-amber-400 text-amber-400" /> {meal.rating}
                      </span>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground mb-1">
                          <Store size={12} className="text-primary shrink-0" />
                          <span className="truncate">{meal.station}</span>
                        </div>
                        <h3 className="text-sm font-bold text-foreground leading-snug line-clamp-2 group-hover:text-primary transition-colors">
                          {meal.name}
                        </h3>
                      </div>

                      <div className="mt-4 pt-3 border-t border-border/40 flex items-center justify-between">
                        <span className="text-base font-black text-foreground">
                          ৳{meal.price}
                        </span>

                        <button
                          type="button"
                          onClick={(e) => handleAddToCart(e, meal)}
                          className={cn(
                            "h-8 px-3 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border-0 shadow-xs",
                            isAdded
                              ? "bg-emerald-600 text-white"
                              : "bg-primary text-white hover:bg-primary/90 active:scale-95"
                          )}
                        >
                          {isAdded ? (
                            <>
                              <Check size={14} className="stroke-[2.5]" />
                              <span>Added</span>
                            </>
                          ) : (
                            <>
                              <ShoppingCart size={15} className="stroke-[2.2]" />
                              <span>Add</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination Load More Button */}
          {hasMore && (
            <div className="flex justify-center mt-10">
              <button
                type="button"
                onClick={handleLoadMore}
                className="px-6 py-2.5 rounded-md bg-card hover:bg-muted/70 text-foreground text-xs sm:text-sm font-bold shadow-xs hover:shadow-sm transition-all duration-200 flex items-center gap-2 border-0 cursor-pointer"
              >
                <span>View More Dishes</span>
                <span className="text-muted-foreground font-normal text-xs">
                  ({filteredItems.length - visibleCount} remaining)
                </span>
              </button>
            </div>
          )}

          {/* =============================================================
              Verified Student Reviews Section
              ============================================================= */}
          <div className="mt-16 pt-10 border-t border-border/50">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
                  <Star size={14} className="fill-primary" />
                  <span>Verified Campus Feedback</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-foreground tracking-tight mt-1">
                  Student Reviews & Ratings
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                  Real feedback from students who ordered from {restaurant.name}
                </p>
              </div>

              {/* Write Review Button */}
              <button
                type="button"
                onClick={handleOpenReviewModal}
                className="px-4 py-2 rounded-md bg-primary hover:bg-primary/90 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-2 border-0 cursor-pointer self-start sm:self-auto"
              >
                <MessageSquare size={14} />
                <span>Write a Review</span>
              </button>
            </div>

            {/* Reviews Cards List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviewsList.map((rev) => (
                <div
                  key={rev.id}
                  className="p-5 rounded-xl bg-card border border-border/40 shadow-xs space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                        {rev.userName[0]}
                      </div>
                      <div>
                        <div className="font-bold text-xs sm:text-sm text-foreground">
                          {rev.userName}
                        </div>
                        <div className="text-[10px] text-muted-foreground">
                          {rev.date} • {rev.dish}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-0.5 text-amber-400">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={12}
                          className={i < rev.rating ? "fill-amber-400 text-amber-400" : "text-neutral-300"}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                    "{rev.comment}"
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Write Review Modal */}
      {isReviewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card w-full max-w-lg rounded-2xl p-6 sm:p-8 shadow-xl border border-border/40 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-black text-foreground">
                  Review {restaurant.name}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Share your experience with campus peers. Reviews are approved by admin/vendor.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsReviewOpen(false)}
                className="text-muted-foreground hover:text-foreground p-1"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitReview} className="space-y-4">
              {/* Rating Stars Selector */}
              <div>
                <label className="block text-xs font-bold text-foreground mb-1.5">
                  Your Rating *
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-1 hover:scale-110 transition-transform cursor-pointer border-0 bg-transparent"
                    >
                      <Star
                        size={24}
                        className={cn(
                          star <= reviewRating
                            ? "fill-amber-400 text-amber-400"
                            : "text-neutral-300 dark:text-neutral-600"
                        )}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-foreground ml-2">
                    {reviewRating} out of 5 stars
                  </span>
                </div>
              </div>

              {/* Optional Dish ordered */}
              <div>
                <label className="block text-xs font-bold text-foreground mb-1.5">
                  Dish Ordered (Optional)
                </label>
                <input
                  type="text"
                  value={reviewDish}
                  onChange={(e) => setReviewDish(e.target.value)}
                  placeholder="e.g. Crispy Pepperoni Flatbread"
                  className="w-full px-3.5 py-2 rounded-lg bg-muted/40 hover:bg-muted/60 focus:bg-background text-xs sm:text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0"
                />
              </div>

              {/* Review Comment */}
              <div>
                <label className="block text-xs font-bold text-foreground mb-1.5">
                  Review Feedback *
                </label>
                <textarea
                  required
                  rows={4}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Tell us about the food taste, delivery speed, and portion size..."
                  className="w-full px-3.5 py-2 rounded-lg bg-muted/40 hover:bg-muted/60 focus:bg-background text-xs sm:text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsReviewOpen(false)}
                  className="px-4 py-2 rounded-md bg-muted hover:bg-muted/80 text-foreground text-xs font-bold transition-all border-0 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReview}
                  className="px-5 py-2 rounded-md bg-primary hover:bg-primary/90 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 border-0 cursor-pointer"
                >
                  {isSubmittingReview ? (
                    <span>Sending...</span>
                  ) : (
                    <>
                      <Send size={14} />
                      <span>Submit for Approval</span>
                    </>
                  )}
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
