"use client";

import React, { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  Search,
  ShoppingCart,
  Star,
  Clock,
  Sparkles,
  Flame,
  Check,
  Store,
  Filter,
  ArrowUpDown,
  X,
} from "@/lib/icons";
import { toast } from "@/components/ui";
import { useCart } from "@/lib/cart-context";

export interface MealItem {
  id: string;
  name: string;
  station: string;
  category: string;
  price: number;
  originalPrice?: number;
  rating: number;
  ratingCount: number;
  prepTime: string;
  image: string;
  badge?: string;
  isSpicy?: boolean;
}

export const allDemoMeals: MealItem[] = [
  {
    id: "all-1",
    name: "Crispy Pepperoni Artisan Flatbread",
    station: "Central Dining Hall",
    category: "Pizza",
    price: 180,
    originalPrice: 220,
    rating: 4.9,
    ratingCount: 142,
    prepTime: "12-15 min",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=600&auto=format&fit=crop",
    badge: "Bestseller",
  },
  {
    id: "all-2",
    name: "Double Smash Beef Burger with Curly Fries",
    station: "Burger Station • Counter #2",
    category: "Burgers",
    price: 210,
    originalPrice: 250,
    rating: 4.8,
    ratingCount: 189,
    prepTime: "10-14 min",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=600&auto=format&fit=crop",
    badge: "Popular",
  },
  {
    id: "all-3",
    name: "Spicy Szechuan Wok Fried Rice with Crispy Egg",
    station: "Night Wok & Bowls",
    category: "Rice & Bowls",
    price: 150,
    rating: 4.7,
    ratingCount: 96,
    prepTime: "8-12 min",
    image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?q=80&w=600&auto=format&fit=crop",
    isSpicy: true,
    badge: "Chef Choice",
  },
  {
    id: "all-4",
    name: "Creamy Truffle Mushroom Fettuccine",
    station: "Central Dining Hall",
    category: "Pasta",
    price: 195,
    originalPrice: 230,
    rating: 4.9,
    ratingCount: 88,
    prepTime: "14-18 min",
    image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?q=80&w=600&auto=format&fit=crop",
    badge: "Chef Special",
  },
  {
    id: "all-5",
    name: "Grilled Herb Chicken & Avocado Power Bowl",
    station: "Campus Cafe Kiosk",
    category: "Healthy",
    price: 165,
    rating: 4.6,
    ratingCount: 74,
    prepTime: "10-12 min",
    image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=600&auto=format&fit=crop",
    badge: "Healthy Pick",
  },
  {
    id: "all-6",
    name: "Signature Spicy Buffalo Crispy Chicken Wings",
    station: "Night Wok & Bowls",
    category: "Snacks",
    price: 140,
    originalPrice: 170,
    rating: 4.8,
    ratingCount: 164,
    prepTime: "8-10 min",
    image: "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?q=80&w=600&auto=format&fit=crop",
    isSpicy: true,
    badge: "Late Night Fav",
  },
  {
    id: "all-7",
    name: "Classic Sourdough Club Sandwich with Herb Mayo",
    station: "Campus Cafe Kiosk",
    category: "Sandwiches",
    price: 130,
    rating: 4.7,
    ratingCount: 112,
    prepTime: "6-8 min",
    image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?q=80&w=600&auto=format&fit=crop",
    badge: "Quick Bite",
  },
  {
    id: "all-8",
    name: "Warm Cinnamon Swirl Danish & Cold Brew Combo",
    station: "Library Bakery & Coffee",
    category: "Desserts & Drinks",
    price: 110,
    originalPrice: 140,
    rating: 4.9,
    ratingCount: 205,
    prepTime: "4-6 min",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=600&auto=format&fit=crop",
    badge: "Combo Deal",
  },
  {
    id: "all-9",
    name: "Classic BBQ Bacon Cheeseburger",
    station: "Burger Station • Counter #2",
    category: "Burgers",
    price: 220,
    originalPrice: 260,
    rating: 4.8,
    ratingCount: 130,
    prepTime: "12-16 min",
    image: "https://images.unsplash.com/photo-1550547660-d9450f859349?q=80&w=600&auto=format&fit=crop",
    badge: "Bestseller",
  },
  {
    id: "all-10",
    name: "Quattro Formaggi Four-Cheese Pizza",
    station: "Central Dining Hall",
    category: "Pizza",
    price: 190,
    rating: 4.7,
    ratingCount: 95,
    prepTime: "12-15 min",
    image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?q=80&w=600&auto=format&fit=crop",
  },
  {
    id: "all-11",
    name: "Teriyaki Glazed Salmon & Steamed Jasmine Rice",
    station: "Night Wok & Bowls",
    category: "Rice & Bowls",
    price: 240,
    rating: 4.9,
    ratingCount: 82,
    prepTime: "15-18 min",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=600&auto=format&fit=crop",
    badge: "Premium Pick",
  },
  {
    id: "all-12",
    name: "Spicy Garlic Prawn Penne Arrabbiata",
    station: "Central Dining Hall",
    category: "Pasta",
    price: 215,
    originalPrice: 245,
    rating: 4.8,
    ratingCount: 110,
    prepTime: "12-16 min",
    image: "https://images.unsplash.com/photo-1621996346565-e3d5d6281788?q=80&w=600&auto=format&fit=crop",
    isSpicy: true,
    badge: "Hot",
  },
  {
    id: "all-13",
    name: "Mediterranean Greek Salad with Kalamata Olives",
    station: "Campus Cafe Kiosk",
    category: "Healthy",
    price: 145,
    rating: 4.6,
    ratingCount: 65,
    prepTime: "8-10 min",
    image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=600&auto=format&fit=crop",
  },
  {
    id: "all-14",
    name: "Crispy Peri-Peri Loaded Cheese Fries",
    station: "Night Wok & Bowls",
    category: "Snacks",
    price: 115,
    rating: 4.7,
    ratingCount: 178,
    prepTime: "6-8 min",
    image: "https://images.unsplash.com/photo-1585109649139-366815a0d713?q=80&w=600&auto=format&fit=crop",
    isSpicy: true,
    badge: "Student Fav",
  },
  {
    id: "all-15",
    name: "Grilled Basil Pesto & Mozzarella Panini",
    station: "Campus Cafe Kiosk",
    category: "Sandwiches",
    price: 135,
    originalPrice: 160,
    rating: 4.8,
    ratingCount: 92,
    prepTime: "7-10 min",
    image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?q=80&w=600&auto=format&fit=crop",
  },
  {
    id: "all-16",
    name: "Rich Belgian Chocolate Lava Cake",
    station: "Library Bakery & Coffee",
    category: "Desserts & Drinks",
    price: 125,
    rating: 4.9,
    ratingCount: 220,
    prepTime: "5-7 min",
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=600&auto=format&fit=crop",
    badge: "Sweet Rush",
  },
];

const categoryFilters = [
  "All",
  "Burgers",
  "Pizza",
  "Rice & Bowls",
  "Pasta",
  "Healthy",
  "Sandwiches",
  "Snacks",
  "Desserts & Drinks",
];

type SortOption = "featured" | "price-low" | "price-high" | "rating" | "fastest";

interface AllMealsSectionProps {
  meals?: MealItem[];
  title?: string;
  subtitle?: string;
  className?: string;
}

export function AllMealsSection({
  meals: initialMeals = allDemoMeals,
  title = "All Campus Meals",
  subtitle = "Explore our complete campus menu with instant search, category filters, and sorting",
  className,
}: AllMealsSectionProps) {
  const [meals, setMeals] = useState<MealItem[]>(initialMeals);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [addedItems, setAddedItems] = useState<Record<string, boolean>>({});
  const [visibleCount, setVisibleCount] = useState(8);
  const { addItem } = useCart();

  // Dynamically load meals from the database
  useEffect(() => {
    let isMounted = true;
    fetch("/api/meals")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (isMounted && data?.meals && data.meals.length > 0) {
          const mapped: MealItem[] = data.meals.map((m: any) => ({
            id: m.id,
            name: m.name,
            station: m.restaurant?.name || "Campus Dining",
            category: m.category?.name || "Burgers",
            price: m.price,
            originalPrice: m.originalPrice || undefined,
            rating: m.rating || 4.8,
            ratingCount: m.reviewCount || 100,
            prepTime: m.prepTime || "12-15 min",
            image: m.image || m.imageUrl || "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=600&auto=format&fit=crop",
            badge: m.isPopular ? "Bestseller" : undefined,
            isSpicy: m.tags?.includes("spicy"),
          }));
          setMeals(mapped);
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  const handleAddToCart = (e: React.MouseEvent, meal: MealItem) => {
    e.preventDefault();
    e.stopPropagation();

    addItem({
      id: meal.id,
      name: meal.name,
      price: meal.price,
      originalPrice: meal.originalPrice,
      station: meal.station,
      restaurantId: "",
      image: meal.image,
      prepTime: meal.prepTime,
    });

    setAddedItems((prev) => ({ ...prev, [meal.id]: true }));
    toast.success("Added to Cart", {
      description: `${meal.name} (৳${meal.price}) added to your tray.`,
    });

    setTimeout(() => {
      setAddedItems((prev) => ({ ...prev, [meal.id]: false }));
    }, 1800);
  };

  // Filter and sort items dynamically
  const filteredMeals = useMemo(() => {
    return meals
      .filter((meal) => {
        // Search filter
        const matchesSearch =
          searchQuery.trim() === "" ||
          meal.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          meal.station.toLowerCase().includes(searchQuery.toLowerCase()) ||
          meal.category.toLowerCase().includes(searchQuery.toLowerCase());

        // Category filter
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
        return 0; // "featured" maintains initial order
      });
  }, [meals, searchQuery, selectedCategory, sortBy]);

  const displayedMeals = filteredMeals.slice(0, visibleCount);
  const hasMore = visibleCount < filteredMeals.length;

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + 8);
  };

  return (
    <section className={cn("w-full py-12 sm:py-16 bg-muted/30 relative", className)}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header: Matching Consistent Storefront Design */}
        <div className="flex flex-col items-center text-center mb-8 sm:mb-12 max-w-2xl mx-auto">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Full Campus Menu
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-2">
            {subtitle}
          </p>
        </div>

        {/* Search & Sort Controls Bar */}
        <div className="bg-card rounded-lg p-3 sm:p-4 shadow-xs mb-6 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 border-0">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search meals, stations, or cuisines..."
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

          {/* Sort Selector & Count */}
          <div className="flex items-center gap-3 self-end md:self-auto w-full md:w-auto">
            <div className="flex items-center gap-2 bg-muted/50 px-3 py-2 rounded-md text-xs font-medium text-foreground">
              <ArrowUpDown className="w-3.5 h-3.5 text-primary shrink-0" />
              <span className="text-muted-foreground hidden sm:inline">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-transparent text-xs font-semibold text-foreground outline-none cursor-pointer pr-2 border-0"
              >
                <option value="featured">Featured First</option>
                <option value="rating">Highest Rated</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="fastest">Fastest Prep Time</option>
              </select>
            </div>

            <span className="text-xs text-muted-foreground whitespace-nowrap">
              <strong className="text-foreground">{filteredMeals.length}</strong> items
            </span>
          </div>
        </div>

        {/* Category Filter Pills (6px rounded-md buttons) */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-3 mb-8">
          {categoryFilters.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setVisibleCount(8);
                }}
                className={cn(
                  "px-3.5 py-1.5 rounded-md text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer border-0",
                  isActive
                    ? "bg-primary text-white shadow-xs"
                    : "bg-card text-muted-foreground hover:text-foreground hover:bg-card/80 shadow-2xs"
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* 4-Card Responsive Grid matching TopMealsSection styling */}
        {filteredMeals.length === 0 ? (
          <div className="py-16 text-center flex flex-col items-center justify-center bg-card rounded-lg">
            <Filter className="w-10 h-10 text-muted-foreground/40 mb-3" />
            <h3 className="text-base font-bold text-foreground">No meals found</h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm">
              We couldn't find any dishes matching "{searchQuery}". Try selecting "All" categories or another search term.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All");
              }}
              className="mt-4 px-4 py-2 rounded-md bg-primary text-white text-xs font-bold hover:bg-primary/90 transition-all border-0 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {displayedMeals.map((meal) => {
              const isAdded = !!addedItems[meal.id];

              return (
                <div
                  key={meal.id}
                  className="flex flex-col rounded-lg bg-card overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 hover:-translate-y-1 group/product border-0"
                >
                  {/* Product Image Box */}
                  <div className="relative w-full h-44 sm:h-48 overflow-hidden bg-muted">
                    <img
                      src={meal.image}
                      alt={meal.name}
                      className="w-full h-full object-cover group-hover/product:scale-105 transition-transform duration-500 ease-out"
                      loading="lazy"
                    />

                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

                    {/* Badge */}
                    {meal.badge && (
                      <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-primary text-white shadow-xs tracking-wide">
                        {meal.badge}
                      </span>
                    )}

                    {/* Spicy Tag */}
                    {meal.isSpicy && (
                      <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-red-600 text-white shadow-xs flex items-center gap-1">
                        <Flame size={11} /> Spicy
                      </span>
                    )}

                    {/* Prep Time pill */}
                    <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-black/65 text-white backdrop-blur-xs flex items-center gap-1">
                      <Clock size={11} className="text-primary" /> {meal.prepTime}
                    </span>

                    {/* Rating badge */}
                    <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-black/65 text-amber-300 backdrop-blur-xs flex items-center gap-1">
                      <Star size={11} className="fill-amber-400 text-amber-400" /> {meal.rating}
                    </span>
                  </div>

                  {/* Product Info & Action */}
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Dining Station Pill */}
                      <div className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground mb-1">
                        <Store size={12} className="text-primary shrink-0" />
                        <span className="truncate">{meal.station}</span>
                      </div>

                      {/* Meal Title with High-Contrast Text */}
                      <h3 className="text-sm sm:text-[15px] font-bold text-foreground leading-snug line-clamp-2 group-hover/product:text-primary transition-colors">
                        {meal.name}
                      </h3>
                    </div>

                    {/* Price and Add to Tray CTA */}
                    <div className="mt-4 pt-3 border-t border-border/40 flex items-center justify-between">
                      <div>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-base sm:text-lg font-black text-foreground">
                            ৳{meal.price}
                          </span>
                          {meal.originalPrice && (
                            <span className="text-xs text-muted-foreground line-through">
                              ৳{meal.originalPrice}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Add Button with Cart Icon matching TopMealsSection */}
                      <button
                        type="button"
                        onClick={(e) => handleAddToCart(e, meal)}
                        aria-label={`Add ${meal.name} to cart`}
                        className={cn(
                          "h-8 px-3 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all duration-200 cursor-pointer shadow-xs border-0",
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

        {/* View More Button for Pagination */}
        {hasMore && (
          <div className="flex justify-center mt-10">
            <button
              type="button"
              onClick={handleLoadMore}
              className="px-6 py-2.5 rounded-md bg-card hover:bg-muted/70 text-foreground text-xs sm:text-sm font-bold shadow-xs hover:shadow-sm transition-all duration-200 flex items-center gap-2 border-0 cursor-pointer"
            >
              <span>View More Meals</span>
              <span className="text-muted-foreground font-normal text-xs">
                ({filteredMeals.length - visibleCount} remaining)
              </span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
