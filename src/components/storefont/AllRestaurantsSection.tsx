"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  Search,
  MapPin,
  Star,
  Clock,
  Bike,
  Filter,
  ArrowUpDown,
  X,
  Store,
} from "@/lib/icons";

export interface AllRestaurantItem {
  id: string;
  name: string;
  address: string;
  description: string;
  category: string;
  rating: number;
  reviewCount: number;
  deliveryTime: string;
  minOrder: string;
  deliveryFee: string;
  cover: string;
  isOpen: boolean;
  featuredBadge?: string;
}

export const allDemoRestaurants: AllRestaurantItem[] = [
  {
    id: "rest-1",
    name: "Central Dining Hall",
    address: "Student Activity Center • 1st Floor, Building A",
    description: "Daily fresh student meals, artisan brick-oven pizza, hot lunch combos, and weekend grill specials.",
    category: "Dining Halls",
    rating: 4.9,
    reviewCount: 342,
    deliveryTime: "15-20 min",
    minOrder: "৳80",
    deliveryFee: "Free Dorm Delivery",
    cover: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=800&auto=format&fit=crop",
    isOpen: true,
    featuredBadge: "Campus Flagship",
  },
  {
    id: "rest-2",
    name: "Night Wok & Bowls",
    address: "Engineering Quad • Ground Counter #4",
    description: "Sizzling fried rice, spicy Szechuan chicken chow mein, loaded dumplings, and late-night spicy wings.",
    category: "Asian & Wok",
    rating: 4.8,
    reviewCount: 289,
    deliveryTime: "12-18 min",
    minOrder: "৳100",
    deliveryFee: "Free over ৳150",
    cover: "https://images.unsplash.com/photo-1552611052-33e04de081de?q=80&w=800&auto=format&fit=crop",
    isOpen: true,
    featuredBadge: "Open till 5 AM",
  },
  {
    id: "rest-3",
    name: "Campus Cafe & Bakery",
    address: "Central Library Plaza • Ground Level South",
    description: "Artisan cold brew, espresso roast, sourdough sandwiches, freshly baked croissants, and sweet pastries.",
    category: "Bakery & Cafe",
    rating: 4.9,
    reviewCount: 412,
    deliveryTime: "8-12 min",
    minOrder: "৳60",
    deliveryFee: "Free Pickup",
    cover: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=800&auto=format&fit=crop",
    isOpen: true,
    featuredBadge: "Study Favorite",
  },
  {
    id: "rest-4",
    name: "The Smash Burger Lab",
    address: "West Residence Hub • Kiosk #2 Beside Court",
    description: "Crispy edged smashed beef patties, melted cheddar, caramelized onions, signature secret sauce, and waffle fries.",
    category: "Burgers & Grills",
    rating: 4.7,
    reviewCount: 198,
    deliveryTime: "14-20 min",
    minOrder: "৳120",
    deliveryFee: "Free Dorm Delivery",
    cover: "https://images.unsplash.com/photo-1550547660-d9450f859349?q=80&w=800&auto=format&fit=crop",
    isOpen: true,
    featuredBadge: "Top Rated",
  },
  {
    id: "rest-5",
    name: "Tandoori Nights & Biryani",
    address: "South Campus Gate • Main Food Court Stalls",
    description: "Fragrant basmati Dum Biryani, slow-cooked buttery chicken, garlic naan bread, and grilled kebab skewers.",
    category: "Traditional & Grills",
    rating: 4.8,
    reviewCount: 276,
    deliveryTime: "18-24 min",
    minOrder: "৳150",
    deliveryFee: "Free Dorm Delivery",
    cover: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?q=80&w=800&auto=format&fit=crop",
    isOpen: true,
    featuredBadge: "Dinner Rush",
  },
  {
    id: "rest-6",
    name: "Green Herb Salad & Bowls",
    address: "Sports Complex & Gymnasium • Annex Level 1",
    description: "High-protein quinoa bowls, grilled chicken tossed avocado salad, power greens, and cold-pressed recovery smoothies.",
    category: "Healthy & Salads",
    rating: 4.6,
    reviewCount: 145,
    deliveryTime: "10-15 min",
    minOrder: "৳90",
    deliveryFee: "Free Dorm Delivery",
    cover: "https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=800&auto=format&fit=crop",
    isOpen: true,
    featuredBadge: "Healthy Pick",
  },
  {
    id: "rest-7",
    name: "Slice & Crust Italian Kitchen",
    address: "Science & Tech Faculty Arcade • Shop #7",
    description: "Thin-crust Neapolitan wood-fired pizzas, creamy pasta alfredo, garlic knots, and classic Italian tiramisu.",
    category: "Pizza & Pasta",
    rating: 4.8,
    reviewCount: 310,
    deliveryTime: "15-22 min",
    minOrder: "৳110",
    deliveryFee: "Free Dorm Delivery",
    cover: "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=800&auto=format&fit=crop",
    isOpen: true,
    featuredBadge: "Chef Special",
  },
  {
    id: "rest-8",
    name: "Chai & Midnight Snacks",
    address: "East Dorm Lawn • Pavilion Booth #1",
    description: "Masala karak milk chai, crispy samosas, egg paratha rolls, and sweet gulab jamuns for late-night study sessions.",
    category: "Late Night & Snacks",
    rating: 4.9,
    reviewCount: 520,
    deliveryTime: "6-10 min",
    minOrder: "৳40",
    deliveryFee: "Free Dorm Delivery",
    cover: "https://images.unsplash.com/photo-1561758033-d89a9ad46330?q=80&w=800&auto=format&fit=crop",
    isOpen: true,
    featuredBadge: "Open 24/7",
  },
  {
    id: "rest-9",
    name: "Sub & Wrap Station",
    address: "Business School Atrium • Counter #3",
    description: "Build-your-own footlong submarine sandwiches, toasted flatbread chicken wraps, and herb seasoned potato wedges.",
    category: "Fast Food & Wraps",
    rating: 4.7,
    reviewCount: 165,
    deliveryTime: "10-14 min",
    minOrder: "৳90",
    deliveryFee: "Free Pickup",
    cover: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?q=80&w=800&auto=format&fit=crop",
    isOpen: true,
  },
  {
    id: "rest-10",
    name: "The Waffle & Shake Hut",
    address: "Hostel Quad 3 • Student Common Court",
    description: "Belgian golden waffles topped with Nutella and strawberries, thick milkshakes, and soft-serve sundaes.",
    category: "Bakery & Cafe",
    rating: 4.9,
    reviewCount: 240,
    deliveryTime: "8-12 min",
    minOrder: "৳80",
    deliveryFee: "Free Dorm Delivery",
    cover: "https://images.unsplash.com/photo-1562376552-0d160a2f238d?q=80&w=800&auto=format&fit=crop",
    isOpen: false,
    featuredBadge: "Opens at 4 PM",
  },
  {
    id: "rest-11",
    name: "Dumpling House & Dim Sum",
    address: "North Gate Complex • Shop #12",
    description: "Handcrafted steamed chicken momos, pan-fried pork gyozas, chili garlic dip, and hot sour broth.",
    category: "Asian & Wok",
    rating: 4.8,
    reviewCount: 185,
    deliveryTime: "12-16 min",
    minOrder: "৳110",
    deliveryFee: "Free over ৳150",
    cover: "https://images.unsplash.com/photo-1498654896293-37aacf113fd9?q=80&w=800&auto=format&fit=crop",
    isOpen: true,
  },
  {
    id: "rest-12",
    name: "Campus Grill & BBQ Yard",
    address: "Athletics Field Pavilion • East Wing",
    description: "Charcoal grilled skewers, smoky chicken steaks, roasted corn on the cob, and spicy garlic dipping sauces.",
    category: "Burgers & Grills",
    rating: 4.7,
    reviewCount: 154,
    deliveryTime: "18-25 min",
    minOrder: "৳140",
    deliveryFee: "Free Dorm Delivery",
    cover: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=800&auto=format&fit=crop",
    isOpen: true,
    featuredBadge: "Evening Rush",
  },
];

const restaurantCategories = [
  "All",
  "Dining Halls",
  "Burgers & Grills",
  "Asian & Wok",
  "Pizza & Pasta",
  "Bakery & Cafe",
  "Traditional & Grills",
  "Healthy & Salads",
  "Late Night & Snacks",
];

type RestaurantSortOption = "featured" | "rating" | "fastest" | "min-order";

interface AllRestaurantsSectionProps {
  restaurants?: AllRestaurantItem[];
  title?: string;
  subtitle?: string;
  className?: string;
}

export function AllRestaurantsSection({
  restaurants: initialRestaurants = allDemoRestaurants,
  title = "All Campus Restaurants & Kitchens",
  subtitle = "Explore verified campus kitchens, late-night counters, and dining hubs with search and filter",
  className,
}: AllRestaurantsSectionProps) {
  const [restaurants, setRestaurants] = useState<AllRestaurantItem[]>(initialRestaurants);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState<RestaurantSortOption>("featured");
  const [visibleCount, setVisibleCount] = useState(8);

  // Dynamically load restaurants from the database
  React.useEffect(() => {
    let isMounted = true;
    fetch("/api/restaurants")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (isMounted && data?.restaurants && data.restaurants.length > 0) {
          const mapped: AllRestaurantItem[] = data.restaurants.map((r: any) => ({
            id: r.id,
            name: r.name,
            address: r.address || "Main Campus Food Court",
            description: r.description || "Daily fresh campus meals and chef specials.",
            category: r.category || "Dining Halls",
            rating: r.rating || 4.8,
            reviewCount: r._count?.reviews || 120,
            deliveryTime: r.deliveryTime || "15-20 min",
            minOrder: r.minOrder ? `৳${r.minOrder}` : "৳100",
            deliveryFee: r.deliveryFee || "Free Dorm Delivery",
            cover: r.cover || r.coverImage || "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=800&auto=format&fit=crop",
            isOpen: r.isOpen ?? true,
            featuredBadge: r.featuredBadge || (r.rating >= 4.8 ? "Top Rated" : undefined),
          }));
          setRestaurants(mapped);
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  // Filter and sort restaurants dynamically
  const filteredRestaurants = useMemo(() => {
    return restaurants
      .filter((rest) => {
        // Search filter: name, address, description, category
        const matchesSearch =
          searchQuery.trim() === "" ||
          rest.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          rest.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
          rest.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          rest.category.toLowerCase().includes(searchQuery.toLowerCase());

        // Category filter
        const matchesCategory =
          selectedCategory === "All" || rest.category === selectedCategory;

        return matchesSearch && matchesCategory;
      })
      .sort((a, b) => {
        if (sortBy === "rating") return b.rating - a.rating;
        if (sortBy === "fastest") {
          const aTime = parseInt(a.deliveryTime.split("-")[0]) || 0;
          const bTime = parseInt(b.deliveryTime.split("-")[0]) || 0;
          return aTime - bTime;
        }
        if (sortBy === "min-order") {
          const aMin = parseInt(a.minOrder.replace(/\D/g, "")) || 0;
          const bMin = parseInt(b.minOrder.replace(/\D/g, "")) || 0;
          return aMin - bMin;
        }
        return 0; // "featured" keeps initial priority
      });
  }, [restaurants, searchQuery, selectedCategory, sortBy]);

  const displayedRestaurants = filteredRestaurants.slice(0, visibleCount);
  const hasMore = visibleCount < filteredRestaurants.length;

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + 4);
  };

  return (
    <section className={cn("w-full py-12 sm:py-16 bg-background relative", className)}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header: Matching Consistent Storefront Design */}
        <div className="flex flex-col items-center text-center mb-8 sm:mb-12 max-w-2xl mx-auto">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              All Campus Kitchens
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
              placeholder="Search by restaurant name, building, or cuisine..."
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
                onChange={(e) => setSortBy(e.target.value as RestaurantSortOption)}
                className="bg-transparent text-xs font-semibold text-foreground outline-none cursor-pointer pr-2 border-0"
              >
                <option value="featured">Featured First</option>
                <option value="rating">Highest Rated</option>
                <option value="fastest">Fastest Delivery</option>
                <option value="min-order">Lowest Min Order</option>
              </select>
            </div>

            <span className="text-xs text-muted-foreground whitespace-nowrap">
              <strong className="text-foreground">{filteredRestaurants.length}</strong> kitchens
            </span>
          </div>
        </div>

        {/* Category Filter Pills (6px rounded-md buttons) */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-3 mb-8">
          {restaurantCategories.map((cat) => {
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

        {/* 4-Card Responsive Grid */}
        {filteredRestaurants.length === 0 ? (
          <div className="py-16 text-center flex flex-col items-center justify-center bg-card rounded-lg">
            <Filter className="w-10 h-10 text-muted-foreground/40 mb-3" />
            <h3 className="text-base font-bold text-foreground">No restaurants found</h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm">
              We couldn't find any dining kitchens matching "{searchQuery}". Try selecting "All" categories or another search term.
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
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
            {displayedRestaurants.map((rest) => (
              <Link
                key={rest.id}
                href={`/restaurants/${rest.id}`}
                className="flex flex-col rounded-lg bg-card overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 hover:-translate-y-1 group/rest border-0 focus:outline-none"
              >
                {/* 1. Cover Image Box */}
                <div className="relative w-full h-44 sm:h-48 overflow-hidden bg-muted shrink-0">
                  <img
                    src={rest.cover}
                    alt={rest.name}
                    className="w-full h-full object-cover group-hover/rest:scale-105 transition-transform duration-500 ease-out"
                    loading="lazy"
                  />

                  {/* Gradient Overlay for Badges */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

                  {/* Featured Badge */}
                  {rest.featuredBadge && (
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-primary text-white shadow-xs tracking-wide">
                      {rest.featuredBadge}
                    </span>
                  )}

                  {/* Open Status Indicator */}
                  <span
                    className={cn(
                      "absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold shadow-xs backdrop-blur-xs flex items-center gap-1.5",
                      rest.isOpen
                        ? "bg-emerald-600/90 text-white"
                        : "bg-neutral-800/90 text-neutral-300"
                    )}
                  >
                    <span
                      className={cn(
                        "w-1.5 h-1.5 rounded-full",
                        rest.isOpen ? "bg-white animate-pulse" : "bg-neutral-400"
                      )}
                    />
                    {rest.isOpen ? "Open" : "Closed"}
                  </span>

                  {/* Prep/Delivery Time Pill at Bottom-Left */}
                  <div className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-md text-[11px] font-bold bg-black/65 text-white backdrop-blur-xs flex items-center gap-1">
                    <Clock size={12} className="text-primary" />
                    <span>{rest.deliveryTime}</span>
                  </div>

                  {/* Rating Badge at Bottom-Right */}
                  <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md text-[11px] font-bold bg-black/65 text-amber-300 backdrop-blur-xs flex items-center gap-1">
                    <Star size={12} className="fill-amber-400 text-amber-400" />
                    <span>{rest.rating}</span>
                    <span className="text-white/60 text-[9px] font-normal">
                      ({rest.reviewCount})
                    </span>
                  </div>
                </div>

                {/* 2. Restaurant Content: Name, Address, Description */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between bg-card">
                  <div>
                    {/* Name */}
                    <h3 className="text-base sm:text-lg font-bold text-foreground group-hover/rest:text-primary transition-colors leading-snug line-clamp-1">
                      {rest.name}
                    </h3>

                    {/* Address */}
                    <div className="flex items-start gap-1.5 text-xs sm:text-[13px] text-muted-foreground mt-1.5 leading-snug">
                      <MapPin size={14} className="text-primary shrink-0 mt-0.5" />
                      <span className="line-clamp-1 text-stone-600 dark:text-stone-300 font-medium">
                        {rest.address}
                      </span>
                    </div>

                    {/* Description */}
                    <p className="text-xs sm:text-[13px] text-muted-foreground mt-2 line-clamp-2 leading-relaxed">
                      {rest.description}
                    </p>
                  </div>

                  {/* Bottom Delivery Info */}
                  <div className="mt-4 pt-3 border-t border-border/40 flex items-center justify-between text-xs font-semibold text-muted-foreground">
                    <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                      <Bike size={14} className="shrink-0" />
                      <span>{rest.deliveryFee}</span>
                    </div>

                    <span className="text-[11px] font-normal text-muted-foreground">
                      Min. {rest.minOrder}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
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
              <span>View More Restaurants</span>
              <span className="text-muted-foreground font-normal text-xs">
                ({filteredRestaurants.length - visibleCount} remaining)
              </span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
