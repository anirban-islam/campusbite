"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  Sparkles,
  Flame,
  Clock,
  Plus,
  Star,
  Check,
  Bike,
  ShoppingCart,
  Store,
} from "@/lib/icons";
import { toast } from "@/components/ui";
import { useCart } from "@/lib/cart-context";

export interface MealProduct {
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
  calories?: string;
}

export const demoTopMeals: MealProduct[] = [
  {
    id: "meal-1",
    name: "Crispy Pepperoni Artisan Flatbread",
    station: "Central Dining Hall",
    category: "Pizza & Grills",
    price: 180,
    originalPrice: 220,
    rating: 4.9,
    ratingCount: 142,
    prepTime: "12-15 min",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=600&auto=format&fit=crop",
    badge: "Bestseller",
    calories: "520 kcal",
  },
  {
    id: "meal-2",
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
    calories: "680 kcal",
  },
  {
    id: "meal-3",
    name: "Spicy Szechuan Wok Fried Rice with Crispy Egg",
    station: "Night Wok & Bowls",
    category: "Wok Bowls",
    price: 150,
    rating: 4.7,
    ratingCount: 96,
    prepTime: "8-12 min",
    image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?q=80&w=600&auto=format&fit=crop",
    isSpicy: true,
    badge: "Chef Choice",
    calories: "490 kcal",
  },
  {
    id: "meal-4",
    name: "Creamy Truffle Mushroom Fettuccine",
    station: "Central Dining Hall",
    category: "Pastas",
    price: 195,
    originalPrice: 230,
    rating: 4.9,
    ratingCount: 88,
    prepTime: "14-18 min",
    image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?q=80&w=600&auto=format&fit=crop",
    badge: "Chef Special",
    calories: "560 kcal",
  },
  {
    id: "meal-5",
    name: "Grilled Herb Chicken & Avocado Power Bowl",
    station: "Campus Cafe Kiosk",
    category: "Healthy & Salads",
    price: 165,
    rating: 4.6,
    ratingCount: 74,
    prepTime: "10-12 min",
    image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=600&auto=format&fit=crop",
    calories: "380 kcal",
  },
  {
    id: "meal-6",
    name: "Signature Caramel Cold Brew with Cream Foam",
    station: "Campus Cafe Kiosk",
    category: "Drinks & Cafe",
    price: 85,
    rating: 4.9,
    ratingCount: 230,
    prepTime: "3-5 min",
    image: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=600&auto=format&fit=crop",
    badge: "Top Drink",
    calories: "140 kcal",
  },
  {
    id: "meal-7",
    name: "Golden Honey Mustard Crispy Chicken Wings",
    station: "Night Wok & Bowls",
    category: "Late-Night Bites",
    price: 175,
    originalPrice: 200,
    rating: 4.8,
    ratingCount: 115,
    prepTime: "12-16 min",
    image: "https://images.unsplash.com/photo-1561758033-d89a9ad46330?q=80&w=600&auto=format&fit=crop",
    badge: "Hot Deal",
    calories: "510 kcal",
  },
  {
    id: "meal-8",
    name: "Warm Molten Lava Belgian Chocolate Cake",
    station: "Campus Bakery Corner",
    category: "Desserts",
    price: 120,
    rating: 4.9,
    ratingCount: 167,
    prepTime: "6-8 min",
    image: "https://images.unsplash.com/photo-1551024601-bec78aea704b?q=80&w=600&auto=format&fit=crop",
    badge: "Sweet Pick",
    calories: "430 kcal",
  },
  // Batch 2 (Next 8 items displayed on first "View More" click)
  {
    id: "meal-9",
    name: "BBQ Pulled Chicken Sub with Smoked Cheddar",
    station: "Central Dining Hall",
    category: "Burgers & Grills",
    price: 160,
    rating: 4.7,
    ratingCount: 63,
    prepTime: "10-12 min",
    image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?q=80&w=600&auto=format&fit=crop",
    calories: "480 kcal",
  },
  {
    id: "meal-10",
    name: "Four Cheese Stuffed Crust Margherita",
    station: "Central Dining Hall",
    category: "Pizza",
    price: 170,
    rating: 4.8,
    ratingCount: 91,
    prepTime: "15-18 min",
    image: "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?q=80&w=600&auto=format&fit=crop",
    calories: "530 kcal",
  },
  {
    id: "meal-11",
    name: "Teriyaki Glazed Salmon & Steamed Jasmine Rice",
    station: "Night Wok & Bowls",
    category: "Wok Bowls",
    price: 240,
    originalPrice: 280,
    rating: 4.9,
    ratingCount: 52,
    prepTime: "14-16 min",
    image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?q=80&w=600&auto=format&fit=crop",
    badge: "Premium",
    calories: "460 kcal",
  },
  {
    id: "meal-12",
    name: "Mediterranean Falafel Wrap with Tahini Dressing",
    station: "Campus Cafe Kiosk",
    category: "Healthy & Salads",
    price: 135,
    rating: 4.6,
    ratingCount: 47,
    prepTime: "8-10 min",
    image: "https://images.unsplash.com/photo-1540914124281-342587941389?q=80&w=600&auto=format&fit=crop",
    calories: "340 kcal",
  },
  {
    id: "meal-13",
    name: "Loaded Cheesy Bacon Curly Fries Bowl",
    station: "Burger Station",
    category: "Late-Night Bites",
    price: 110,
    rating: 4.8,
    ratingCount: 134,
    prepTime: "6-9 min",
    image: "https://images.unsplash.com/photo-1585109649139-366815a0d713?q=80&w=600&auto=format&fit=crop",
    badge: "Popular",
    calories: "420 kcal",
  },
  {
    id: "meal-14",
    name: "Iced Spanish Latte with Condensed Milk",
    station: "Campus Cafe Kiosk",
    category: "Drinks & Cafe",
    price: 90,
    rating: 4.9,
    ratingCount: 178,
    prepTime: "3-4 min",
    image: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?q=80&w=600&auto=format&fit=crop",
    calories: "160 kcal",
  },
  {
    id: "meal-15",
    name: "Spicy Naga Chili Chicken Burger",
    station: "Burger Station",
    category: "Burgers",
    price: 190,
    originalPrice: 220,
    rating: 4.7,
    ratingCount: 82,
    prepTime: "12-15 min",
    image: "https://images.unsplash.com/photo-1550547660-d9450f859349?q=80&w=600&auto=format&fit=crop",
    isSpicy: true,
    badge: "Extra Hot",
    calories: "590 kcal",
  },
  {
    id: "meal-16",
    name: "Berry Acai Smoothie Bowl with Chia Seeds",
    station: "Campus Cafe Kiosk",
    category: "Healthy & Salads",
    price: 140,
    rating: 4.8,
    ratingCount: 41,
    prepTime: "5-7 min",
    image: "https://images.unsplash.com/photo-1590301157890-4810ed352733?q=80&w=600&auto=format&fit=crop",
    calories: "280 kcal",
  },
  // Batch 3 (Next 8 items displayed on second "View More" click)
  {
    id: "meal-17",
    name: "Smoked Butter Chicken with Garlic Butter Naan",
    station: "Central Dining Hall",
    category: "Campus Specials",
    price: 190,
    rating: 4.9,
    ratingCount: 112,
    prepTime: "12-15 min",
    image: "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?q=80&w=600&auto=format&fit=crop",
    badge: "Hot Dinner",
    calories: "580 kcal",
  },
  {
    id: "meal-18",
    name: "Matcha Green Tea Iced Boba Drink",
    station: "Campus Cafe Kiosk",
    category: "Drinks & Cafe",
    price: 95,
    rating: 4.7,
    ratingCount: 89,
    prepTime: "3-5 min",
    image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?q=80&w=600&auto=format&fit=crop",
    calories: "170 kcal",
  },
  {
    id: "meal-19",
    name: "Penne all'Arrabbiata with Crushed Chili",
    station: "Central Dining Hall",
    category: "Pastas",
    price: 160,
    rating: 4.6,
    ratingCount: 54,
    prepTime: "12-14 min",
    image: "https://images.unsplash.com/photo-1621996346565-e3d5d6281788?q=80&w=600&auto=format&fit=crop",
    isSpicy: true,
    calories: "450 kcal",
  },
  {
    id: "meal-20",
    name: "BBQ Grilled Chicken Skewers (x3)",
    station: "Night Wok & Bowls",
    category: "Late-Night Bites",
    price: 145,
    rating: 4.8,
    ratingCount: 76,
    prepTime: "10-12 min",
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=600&auto=format&fit=crop",
    calories: "390 kcal",
  },
  {
    id: "meal-21",
    name: "Vegetarian Paneer Tikka Burger",
    station: "Burger Station",
    category: "Burgers",
    price: 155,
    rating: 4.7,
    ratingCount: 43,
    prepTime: "10-13 min",
    image: "https://images.unsplash.com/photo-1525059696034-4967a8e1dca2?q=80&w=600&auto=format&fit=crop",
    calories: "480 kcal",
  },
  {
    id: "meal-22",
    name: "Fresh Mango Passionfruit Iced Tea",
    station: "Campus Cafe Kiosk",
    category: "Drinks & Cafe",
    price: 70,
    rating: 4.8,
    ratingCount: 120,
    prepTime: "2-4 min",
    image: "https://images.unsplash.com/photo-1556881286-fc6915169721?q=80&w=600&auto=format&fit=crop",
    calories: "110 kcal",
  },
  {
    id: "meal-23",
    name: "Classic New York Style Cheesecake Slice",
    station: "Campus Bakery Corner",
    category: "Desserts",
    price: 130,
    rating: 4.9,
    ratingCount: 94,
    prepTime: "2-3 min",
    image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?q=80&w=600&auto=format&fit=crop",
    badge: "Popular",
    calories: "410 kcal",
  },
  {
    id: "meal-24",
    name: "Midnight Korean Ramen Bowl with Soft Boiled Egg",
    station: "Night Wok & Bowls",
    category: "Wok Bowls",
    price: 140,
    rating: 4.9,
    ratingCount: 205,
    prepTime: "6-8 min",
    image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?q=80&w=600&auto=format&fit=crop",
    badge: "Midnight Pick",
    isSpicy: true,
    calories: "460 kcal",
  },
];

interface TopMealsSectionProps {
  meals?: MealProduct[];
  title?: string;
  subtitle?: string;
  className?: string;
}

export function TopMealsSection({
  meals: initialMeals = demoTopMeals,
  title = "Top Meals on Campus",
  subtitle = "Most loved dishes prepared fresh by campus dining halls, student kiosks, and night grills",
  className,
}: TopMealsSectionProps) {
  const [meals, setMeals] = useState<MealProduct[]>(initialMeals);
  // Initial 8 items pagination state
  const [visibleCount, setVisibleCount] = useState(8);
  const [loadingMore, setLoadingMore] = useState(false);
  const [addedItems, setAddedItems] = useState<Record<string, boolean>>({});
  const { addItem } = useCart();

  // Dynamically load top meals from the database
  React.useEffect(() => {
    let isMounted = true;
    fetch("/api/meals?topMeal=true&limit=24")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (isMounted && data?.meals && data.meals.length > 0) {
          const mapped: MealProduct[] = data.meals.map((m: any) => ({
            id: m.id,
            name: m.name,
            station: m.restaurant?.name || "Central Campus Dining",
            category: m.category?.name || "Campus Specials",
            price: m.price,
            originalPrice: m.originalPrice || undefined,
            rating: m.rating || 4.9,
            ratingCount: m.reviewCount || 150,
            prepTime: m.prepTime || "10-15 min",
            image: m.image || m.imageUrl || "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=600&auto=format&fit=crop",
            badge: m.isPopular ? "Bestseller" : "Campus Pick",
            isSpicy: m.tags?.includes("spicy"),
            calories: "450 kcal",
          }));
          setMeals(mapped);
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  const displayedMeals = meals.slice(0, visibleCount);
  const hasMore = visibleCount < meals.length;

  const handleViewMore = () => {
    setLoadingMore(true);
    setTimeout(() => {
      setVisibleCount((prev) => Math.min(prev + 8, meals.length));
      setLoadingMore(false);
    }, 300);
  };

  const handleAddToCart = (e: React.MouseEvent, meal: MealProduct) => {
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

  return (
    <section className={cn("w-full py-10 sm:py-16 bg-muted/30 relative", className)}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header: Centered Alignment */}
        <div className="flex flex-col items-center text-center mb-8 sm:mb-12 max-w-2xl mx-auto">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Campus Favorites
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-2">
            {subtitle}
          </p>
        </div>

        {/* 8-Card Responsive Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {displayedMeals.map((meal) => (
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

                {/* Badge (Bestseller / Chef Choice) */}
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

                  {/* Meal Title */}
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

                  {/* Add to Cart Button matching AllMealsSection */}
                  <button
                    type="button"
                    onClick={(e) => handleAddToCart(e, meal)}
                    aria-label={`Add ${meal.name} to cart`}
                    className={cn(
                      "h-8 px-3 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all duration-200 cursor-pointer shadow-xs border-0",
                      addedItems[meal.id]
                        ? "bg-emerald-600 text-white"
                        : "bg-primary text-white hover:bg-primary/90 active:scale-95"
                    )}
                  >
                    {addedItems[meal.id] ? (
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
          ))}
        </div>

        {/* View More Trigger Button (Loads 8 more items again and again) */}
        {hasMore && (
          <div className="mt-10 sm:mt-12 flex flex-col items-center justify-center">
            <button
              type="button"
              onClick={handleViewMore}
              disabled={loadingMore}
              className="px-6 py-2.5 rounded-md bg-white hover:bg-muted/80 text-foreground text-sm font-bold shadow-xs hover:shadow-sm border-0 transition-all active:scale-95 cursor-pointer flex items-center gap-2 group"
            >
              {loadingMore ? (
                <>
                  <span className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  <span>Loading delicious meals...</span>
                </>
              ) : (
                <>
                  <span>View More Meals</span>
                  <span className="text-xs text-muted-foreground font-normal">
                    ({meals.length - visibleCount} remaining)
                  </span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Finished State: when all items are loaded */}
        {!hasMore && meals.length > 8 && (
          <div className="mt-10 text-center text-xs text-muted-foreground font-medium">
            You have viewed all {meals.length} campus specials!
          </div>
        )}
      </div>
    </section>
  );
}
