"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "@/lib/icons";

export interface CategoryItem {
  id: string;
  name: string;
  itemCount: number;
  image: string;
  href: string;
  tag?: string;
}

export const demoCategories: CategoryItem[] = [
  {
    id: "burgers",
    name: "Burgers & Grills",
    itemCount: 18,
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=600&auto=format&fit=crop",
    href: "/catalog?category=burgers",
    tag: "Popular",
  },
  {
    id: "pizza",
    name: "Artisan Pizza",
    itemCount: 14,
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=600&auto=format&fit=crop",
    href: "/catalog?category=pizza",
    tag: "Hot",
  },
  {
    id: "wok",
    name: "Rice Bowls & Wok",
    itemCount: 22,
    image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?q=80&w=600&auto=format&fit=crop",
    href: "/catalog?category=wok",
    tag: "Campus Pick",
  },
  {
    id: "coffee",
    name: "Cafe & Cold Brew",
    itemCount: 16,
    image: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=600&auto=format&fit=crop",
    href: "/catalog?category=coffee",
  },
  {
    id: "pasta",
    name: "Pastas & Lasagna",
    itemCount: 11,
    image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?q=80&w=600&auto=format&fit=crop",
    href: "/catalog?category=pasta",
  },
  {
    id: "healthy",
    name: "Salads & Protein",
    itemCount: 9,
    image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=600&auto=format&fit=crop",
    href: "/catalog?category=healthy",
  },
  {
    id: "desserts",
    name: "Bakery & Desserts",
    itemCount: 15,
    image: "https://images.unsplash.com/photo-1551024601-bec78aea704b?q=80&w=600&auto=format&fit=crop",
    href: "/catalog?category=desserts",
  },
  {
    id: "drinks",
    name: "Smoothies & Juices",
    itemCount: 12,
    image: "https://images.unsplash.com/photo-1613478223719-2ab802602423?q=80&w=600&auto=format&fit=crop",
    href: "/catalog?category=drinks",
  },
  {
    id: "late-night",
    name: "Late-Night Bites",
    itemCount: 20,
    image: "https://images.unsplash.com/photo-1561758033-d89a9ad46330?q=80&w=600&auto=format&fit=crop",
    href: "/catalog?category=late-night",
    tag: "Until 5 AM",
  },
];

interface CategorySliderProps {
  categories?: CategoryItem[];
  title?: string;
  subtitle?: string;
  className?: string;
}

export function CategorySlider({
  categories: initialCategories = demoCategories,
  title = "Explore All Food Categories",
  subtitle = "Browse fast bites, daily campus meals, fresh drinks, and midnight delights",
  className,
}: CategorySliderProps) {
  const [categories, setCategories] = useState<CategoryItem[]>(initialCategories);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [isUserInteracting, setIsUserInteracting] = useState(false);

  // Dynamically load categories from the database
  useEffect(() => {
    let isMounted = true;
    fetch("/api/categories")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (isMounted && data?.categories && data.categories.length > 0) {
          const mapped: CategoryItem[] = data.categories.map((c: any) => ({
            id: c.slug || c.id,
            name: c.name,
            itemCount: c._count?.meals || 12,
            image: c.image || c.imageUrl || "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=600&auto=format&fit=crop",
            href: `/catalog?category=${c.slug}`,
            tag: c._count?.meals > 10 ? "Popular" : undefined,
          }));
          setCategories(mapped);
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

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

  // Smooth scroll method
  const scroll = useCallback((direction: "left" | "right") => {
    if (!scrollContainerRef.current) return;
    const scrollAmount = scrollContainerRef.current.clientWidth * 0.75;
    const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;

    // If at end while scrolling right, loop back smoothly to start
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
    // Grace period before auto-sliding resumes
    setTimeout(() => {
      setIsUserInteracting(false);
    }, 2500);
  };

  return (
    <section className={cn("w-full py-10 sm:py-14 bg-background relative", className)}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header: Centered Alignment */}
        <div className="flex flex-col items-center text-center mb-8 sm:mb-10 max-w-2xl mx-auto">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Food Categories
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-2">
            {subtitle}
          </p>
        </div>

        {/* Carousel Container with Centered Small Rounded-Full Hover Arrows */}
        <div
          className="relative group"
          onMouseEnter={handleInteractionStart}
          onMouseLeave={handleInteractionEnd}
          onTouchStart={handleInteractionStart}
          onTouchEnd={handleInteractionEnd}
        >
          {/* Left Arrow Button: Vertically centered on the slider container */}
          <button
            type="button"
            onClick={() => {
              handleInteractionStart();
              scroll("left");
            }}
            disabled={!canScrollLeft}
            aria-label="Previous categories"
            className={cn(
              "absolute -left-3 sm:-left-5 top-1/2 -translate-y-1/2 z-20 h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-neutral-900/70 hover:bg-neutral-900/90 active:scale-95 text-white flex items-center justify-center transition-all duration-200 cursor-pointer shadow-lg backdrop-blur-md opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 pointer-events-none group-hover:pointer-events-auto border-0",
              !canScrollLeft && "opacity-0 pointer-events-none group-hover:opacity-0"
            )}
          >
            <ChevronLeft className="w-5 h-5 text-white" />
          </button>

          {/* Right Arrow Button: Vertically centered on the slider container */}
          <button
            type="button"
            onClick={() => {
              handleInteractionStart();
              scroll("right");
            }}
            disabled={!canScrollRight}
            aria-label="Next categories"
            className={cn(
              "absolute -right-3 sm:-right-5 top-1/2 -translate-y-1/2 z-20 h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-neutral-900/70 hover:bg-neutral-900/90 active:scale-95 text-white flex items-center justify-center transition-all duration-200 cursor-pointer shadow-lg backdrop-blur-md opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 pointer-events-none group-hover:pointer-events-auto border-0",
              !canScrollRight && "opacity-0 pointer-events-none group-hover:opacity-0"
            )}
          >
            <ChevronRight className="w-5 h-5 text-white" />
          </button>

          {/* Horizontal Scroll Track */}
          <div
            ref={scrollContainerRef}
            className="flex items-start gap-4 sm:gap-5 overflow-x-auto scrollbar-none py-2 px-1 scroll-smooth snap-x snap-mandatory"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={cat.href}
                className="shrink-0 w-40 sm:w-48 group/card select-none snap-start focus:outline-none flex flex-col items-center text-center"
              >
                {/* Visual Image Card Container (h-36 sm:h-44, rounded-2xl) */}
                <div className="relative w-full h-36 sm:h-44 rounded-2xl overflow-hidden bg-muted shadow-xs group-hover/card:shadow-md transition-all duration-300 group-hover/card:-translate-y-1">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover/card:scale-105 transition-transform duration-500 ease-out"
                    loading="lazy"
                  />

                  {/* Gradient Overlay for Tag Visibility */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />

                  {/* Promotional or Status Tag */}
                  {cat.tag && (
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-primary text-white shadow-xs tracking-wide">
                      {cat.tag}
                    </span>
                  )}

                  {/* Item Count Pill at Bottom-Right */}
                  <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-black/60 text-white backdrop-blur-xs">
                    {cat.itemCount} items
                  </span>
                </div>

                {/* Category Text (Outside the Image Card, Centered Below) */}
                <div className="mt-3 px-1">
                  <h3 className="text-sm sm:text-[15px] font-bold text-foreground truncate group-hover/card:text-primary transition-colors">
                    {cat.name}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
