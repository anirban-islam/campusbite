"use client";

import React from "react";
import Link from "next/link";
import { Announcement, Header, Footer } from "@/components/layout";
import { Utensils, ChevronLeft, Shield, AlertCircle, CheckCircle2 } from "@/lib/icons";

export default function DietaryGuidePage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Announcement variant="subtle" />
      <Header />

      <main className="flex-1 py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary transition-colors mb-6"
          >
            <ChevronLeft size={16} />
            <span>Back to Home</span>
          </Link>

          <div className="bg-card rounded-2xl p-6 sm:p-10 shadow-xs border border-border/40 space-y-8">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold mb-3">
                <Utensils size={14} />
                <span>Health & Wellness</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-foreground">
                Dietary & Allergen Guide
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-2">
                Nutritional safety, halal standards, and clear allergen transparency across all campus dining stations
              </p>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-muted/40 space-y-2">
                <h3 className="text-sm font-bold text-foreground">100% Halal Certified</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  All poultry, beef, mutton, and processed meats prepared across certified dining halls and student kiosks are sourced from certified halal suppliers.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-muted/40 space-y-2">
                <h3 className="text-sm font-bold text-foreground">Vegetarian & Vegan Choices</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Dedicated cooktops and fryers are designated at Central Dining Hall and Campus Cafe to ensure plant-based items remain isolated from meat preparations.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-muted/40 space-y-2">
                <h3 className="text-sm font-bold text-foreground">Common Allergens (Peanuts, Gluten, Dairy)</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Dishes containing tree nuts, sesame, shellfish, or dairy feature explicit caution badges. If you have severe anaphylactic allergies, notify the dining supervisor upon placing your order.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
