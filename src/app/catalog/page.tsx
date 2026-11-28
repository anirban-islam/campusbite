"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Announcement, Header, Footer } from "@/components/layout";
import { AllMealsSection } from "@/components/storefont/AllMealsSection";
import { CategorySlider } from "@/components/storefont/CategorySlider";

function CatalogContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category");

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Announcement variant="subtle" />
      <Header />

      <main className="flex-1">
        {/* Category Carousel Banner */}
        <div className="pt-4">
          <CategorySlider />
        </div>

        {/* All Meals Search and Filter Section */}
        <AllMealsSection
          title={categoryParam ? `${categoryParam.toUpperCase()} Menus` : "Full Campus Menu & Food Catalog"}
          subtitle="Explore fresh campus meals, filter by dining hall stations, and place your order"
        />
      </main>

      <Footer />
    </div>
  );
}

export default function CatalogPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading campus catalog...</div>}>
      <CatalogContent />
    </Suspense>
  );
}
