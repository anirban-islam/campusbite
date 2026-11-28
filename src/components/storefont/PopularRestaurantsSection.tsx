"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Star,
  Clock,
  Bike,
} from "@/lib/icons";

export interface RestaurantItem {
  id: string;
  name: string;
  address: string;
  description: string;
  rating: number;
  reviewCount: number;
  deliveryTime: string;
  minOrder: string;
  deliveryFee: string;
  cover: string;
  isOpen: boolean;
  featuredBadge?: string;
}

export const demoRestaurants: RestaurantItem[] = [
  {
    id: "rest-1",
    name: "Central Dining Hall",
    address: "Student Activity Center • 1st Floor, Building A",
    description: "Daily fresh student meals, artisan brick-oven pizza, hot lunch combos, and weekend grill specials.",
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
    name: "Slice & Crust Italian",
    address: "Science & Tech Faculty Arcade • Shop #7",
    description: "Thin-crust Neapolitan wood-fired pizzas, creamy pasta alfredo, garlic knots, and classic Italian tiramisu.",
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
    rating: 4.9,
    reviewCount: 520,
    deliveryTime: "6-10 min",
    minOrder: "৳40",
    deliveryFee: "Free Dorm Delivery",
    cover: "https://images.unsplash.com/photo-1561758033-d89a9ad46330?q=80&w=800&auto=format&fit=crop",
    isOpen: true,
    featuredBadge: "Open 24/7",
  },
];

interface PopularRestaurantsProps {
  restaurants?: RestaurantItem[];
  title?: string;
  subtitle?: string;
  className?: string;
}

export function PopularRestaurantsSection({
  restaurants: initialRestaurants = demoRestaurants,
  title = "Popular Campus Restaurants & Kitchens",
  subtitle = "Order directly from certified campus dining halls, student eateries, and evening kitchens",
  className,
}: PopularRestaurantsProps) {
  const [restaurants, setRestaurants] = useState<RestaurantItem[]>(initialRestaurants);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // Dynamically load popular restaurants from database
  useEffect(() => {
    let isMounted = true;
    fetch("/api/restaurants?popular=true")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (isMounted && data?.restaurants && data.restaurants.length > 0) {
          const mapped: RestaurantItem[] = data.restaurants.map((r: any) => ({
            id: r.id,
            name: r.name,
            address: r.address || "Central Campus Dining Complex",
            description: r.description || "Daily fresh campus meals and chef specials.",
            rating: r.rating || 4.9,
            reviewCount: r._count?.reviews || 240,
            deliveryTime: r.deliveryTime || "15-20 min",
            minOrder: r.minOrder ? `৳${r.minOrder}` : "৳80",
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
  const [isUserInteracting, setIsUserInteracting] = useState(false);

  // Check scroll position to determine button visibility
  const checkScrollState = useCallback(() => {
    if (!scrollContainerRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
  }, []);

  useEffect(() => {
    checkScrollState();
    const el = scrollContainerRef.current;
    if (!el) return;

    el.addEventListener("scroll", checkScrollState, { passive: true });
    window.addEventListener("resize", checkScrollState);
    return () => {
      el.removeEventListener("scroll", checkScrollState);
      window.removeEventListener("resize", checkScrollState);
    };
  }, [checkScrollState]);

  // Smooth scroll method by card width
  const scroll = useCallback((direction: "left" | "right") => {
    if (!scrollContainerRef.current) return;
    const scrollAmount = scrollContainerRef.current.clientWidth * 0.75;
    const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;

    // Loop back smoothly to start if at end
    if (direction === "right" && scrollLeft + clientWidth >= scrollWidth - 15) {
      scrollContainerRef.current.scrollTo({ left: 0, behavior: "smooth" });
      return;
    }

    scrollContainerRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  }, []);

  // 3-Second Auto-Slide Timer (Automatically stops when user interacts, hovers, or touches)
  useEffect(() => {
    if (isUserInteracting) return;

    const interval = setInterval(() => {
      scroll("right");
    }, 3000);

    return () => clearInterval(interval);
  }, [isUserInteracting, scroll]);

  // Handle user interaction start / stop
  const handleInteractionStart = () => setIsUserInteracting(true);
  const handleInteractionEnd = () => {
    // 2.5s grace period before auto-sliding resumes
    setTimeout(() => {
      setIsUserInteracting(false);
    }, 2500);
  };

  return (
    <section className={cn("w-full py-12 sm:py-16 bg-background relative", className)}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header: Centered Alignment */}
        <div className="flex flex-col items-center text-center mb-8 sm:mb-10 max-w-2xl mx-auto">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Certified Kitchens
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-2">
            {subtitle}
          </p>
        </div>

        {/* Slider Carousel Container with Glass Hover Arrows */}
        <div
          className="relative group"
          onMouseEnter={handleInteractionStart}
          onMouseLeave={handleInteractionEnd}
          onTouchStart={handleInteractionStart}
          onTouchEnd={handleInteractionEnd}
        >
          {/* Left Arrow Button: Vertically centered on the entire slider card height (top-1/2 -translate-y-1/2) */}
          <button
            type="button"
            onClick={() => {
              handleInteractionStart();
              scroll("left");
            }}
            disabled={!canScrollLeft}
            aria-label="Previous restaurants"
            className={cn(
              "absolute -left-3 sm:-left-5 top-1/2 -translate-y-1/2 z-20 h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-neutral-900/70 hover:bg-neutral-900/90 active:scale-95 text-white flex items-center justify-center transition-all duration-200 cursor-pointer shadow-lg backdrop-blur-md opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 pointer-events-none group-hover:pointer-events-auto border-0",
              !canScrollLeft && "opacity-0 pointer-events-none group-hover:opacity-0"
            )}
          >
            <ChevronLeft className="w-5 h-5 text-white" />
          </button>

          {/* Right Arrow Button: Vertically centered on the entire slider card height (top-1/2 -translate-y-1/2) */}
          <button
            type="button"
            onClick={() => {
              handleInteractionStart();
              scroll("right");
            }}
            disabled={!canScrollRight}
            aria-label="Next restaurants"
            className={cn(
              "absolute -right-3 sm:-right-5 top-1/2 -translate-y-1/2 z-20 h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-neutral-900/70 hover:bg-neutral-900/90 active:scale-95 text-white flex items-center justify-center transition-all duration-200 cursor-pointer shadow-lg backdrop-blur-md opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 pointer-events-none group-hover:pointer-events-auto border-0",
              !canScrollRight && "opacity-0 pointer-events-none group-hover:opacity-0"
            )}
          >
            <ChevronRight className="w-5 h-5 text-white" />
          </button>

          {/* 4 Cards in One Row on Desktop (w-[calc(25%-18px)] at lg, w-[calc(50%-12px)] at sm, w-[280px] on mobile) */}
          <div
            ref={scrollContainerRef}
            className="flex items-stretch gap-5 sm:gap-6 overflow-x-auto scrollbar-none py-2 px-1 scroll-smooth snap-x snap-mandatory"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {restaurants.map((rest) => (
              <Link
                key={rest.id}
                href={`/restaurants/${rest.id}`}
                className="shrink-0 w-[280px] sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)] flex flex-col rounded-lg bg-card overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 hover:-translate-y-1 group/card border-0 focus:outline-none snap-start"
              >
                {/* 1. Cover Image Box */}
                <div className="relative w-full h-44 sm:h-48 overflow-hidden bg-muted shrink-0">
                  <img
                    src={rest.cover}
                    alt={rest.name}
                    className="w-full h-full object-cover group-hover/card:scale-105 transition-transform duration-500 ease-out"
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
                    <h3 className="text-base sm:text-lg font-bold text-foreground group-hover/card:text-primary transition-colors leading-snug line-clamp-1">
                      {rest.name}
                    </h3>

                    {/* Address */}
                    <div className="flex items-start gap-1.5 text-xs sm:text-[13px] text-muted-foreground mt-1.5 leading-snug">
                      <MapPin size={14} className="text-primary shrink-0 mt-0.5" />
                      <span className="line-clamp-1 text-neutral-600 dark:text-neutral-300 font-medium">
                        {rest.address}
                      </span>
                    </div>

                    {/* Description */}
                    <p className="text-xs sm:text-[13px] text-muted-foreground/90 mt-2.5 line-clamp-2 leading-relaxed">
                      {rest.description}
                    </p>
                  </div>

                  {/* Bottom Delivery Info */}
                  <div className="mt-4 pt-3 border-t border-border/50 flex items-center justify-between text-xs font-semibold text-muted-foreground">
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
        </div>
      </div>
    </section>
  );
}
