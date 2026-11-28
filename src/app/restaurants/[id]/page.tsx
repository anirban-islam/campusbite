"use client";

import React, { useState } from "react";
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
} from "@/lib/icons";
import { toast } from "@/components/ui";
import { cn } from "@/lib/utils";

export default function RestaurantDetailPage() {
  const params = useParams();
  const router = useRouter();
  const restaurantId = params?.id as string;

  const restaurant =
    allDemoRestaurants.find((r) => r.id === restaurantId) ||
    allDemoRestaurants[0];

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [addedItems, setAddedItems] = useState<Record<string, boolean>>({});

  // Filter meals for this restaurant or station
  const stationMeals = allDemoMeals.filter(
    (m) =>
      m.station.toLowerCase().includes(restaurant.name.toLowerCase().split(" ")[0]) ||
      m.category.toLowerCase().includes(restaurant.category.toLowerCase().split(" ")[0])
  );

  const menuItems = stationMeals.length > 0 ? stationMeals : allDemoMeals.slice(0, 8);

  const filteredItems = menuItems.filter(
    (item) => selectedCategory === "All" || item.category === selectedCategory
  );

  const categories = ["All", ...Array.from(new Set(menuItems.map((m) => m.category)))];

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
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-border/50">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">
                Kitchen Menu & Offerings
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                Freshly prepared meals ready for dorm drop-off or counter pickup
              </p>
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-none w-full sm:w-auto">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    "px-3 py-1.5 rounded-md text-xs font-bold whitespace-nowrap transition-all border-0 cursor-pointer",
                    selectedCategory === cat
                      ? "bg-primary text-white shadow-xs"
                      : "bg-muted/50 text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Menu Items Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 mt-6">
            {filteredItems.map((meal) => {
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
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

                    {meal.badge && (
                      <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-primary text-white shadow-xs">
                        {meal.badge}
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
        </div>
      </main>

      <Footer />
    </div>
  );
}
