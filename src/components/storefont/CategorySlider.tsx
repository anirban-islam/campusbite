"use client";

import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, Sparkles, ArrowRight } from "@/lib/icons";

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
  categories = demoCategories,
  title = "Explore Campus Cuisines",
  subtitle = "Fresh meals from student dining halls, kiosks, and late-night woks",
  className,
}: CategorySliderProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // Check scroll position to determine button visibility
  const checkScrollState = () => {
    if (!scrollContainerRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
  };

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
  }, [categories]);

  const scroll = (direction: "left" | "right") => {
    if (!scrollContainerRef.current) return;
    const scrollAmount = scrollContainerRef.current.clientWidth * 0.75;
    scrollContainerRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  return (
    <section className={cn("w-full py-10 sm:py-14 bg-background relative", className)}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header: Centered Alignment without [View All Menu] */}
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

        {/* Carousel Container with Hover Arrows */}
        <div className="relative group">
          {/* Left Arrow Button (Semi-transparent backdrop blur matching hero section) */}
          <button
            type="button"
            onClick={() => scroll("left")}
            disabled={!canScrollLeft}
            aria-label="Previous categories"
            className={cn(
              "absolute -left-3 sm:-left-5 top-1/2 -translate-y-1/2 z-20 h-10 w-10 sm:h-11 sm:w-11 rounded-md bg-neutral-900/60 hover:bg-neutral-900/80 active:scale-95 text-white flex items-center justify-center transition-all duration-200 cursor-pointer shadow-md backdrop-blur-md opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 pointer-events-none group-hover:pointer-events-auto border-0",
              !canScrollLeft && "opacity-0 pointer-events-none group-hover:opacity-0"
            )}
          >
            <ChevronLeft className="w-5 h-5 text-white" />
          </button>

          {/* Right Arrow Button (Semi-transparent backdrop blur matching hero section) */}
          <button
            type="button"
            onClick={() => scroll("right")}
            disabled={!canScrollRight}
            aria-label="Next categories"
            className={cn(
              "absolute -right-3 sm:-right-5 top-1/2 -translate-y-1/2 z-20 h-10 w-10 sm:h-11 sm:w-11 rounded-md bg-neutral-900/60 hover:bg-neutral-900/80 active:scale-95 text-white flex items-center justify-center transition-all duration-200 cursor-pointer shadow-md backdrop-blur-md opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 pointer-events-none group-hover:pointer-events-auto border-0",
              !canScrollRight && "opacity-0 pointer-events-none group-hover:opacity-0"
            )}
          >
            <ChevronRight className="w-5 h-5 text-white" />
          </button>

          {/* Horizontal Scroll Track */}
          <div
            ref={scrollContainerRef}
            className="flex items-center gap-4 sm:gap-5 overflow-x-auto scrollbar-none py-2 px-1 scroll-smooth snap-x snap-mandatory"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={cat.href}
                className="shrink-0 w-44 sm:w-52 group/card select-none snap-start focus:outline-none"
              >
                <div className="flex flex-col rounded-xl overflow-hidden bg-card border-0 shadow-xs hover:shadow-md transition-all duration-300 hover:-translate-y-1">
                  {/* Category Image Box */}
                  <div className="relative w-full h-36 sm:h-40 overflow-hidden bg-muted">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="w-full h-full object-cover group-hover/card:scale-105 transition-transform duration-500 ease-out"
                      loading="lazy"
                    />

                    {/* Gradient Overlay for Text Readability */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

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

                  {/* Category Details: Clean Category Name Only */}
                  <div className="p-3 text-center bg-card">
                    <h3 className="text-sm sm:text-[15px] font-bold text-foreground truncate group-hover/card:text-primary transition-colors">
                      {cat.name}
                    </h3>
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
