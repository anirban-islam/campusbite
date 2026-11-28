"use client";

import React from "react";
import Link from "next/link";
import { Announcement, Header, Footer } from "@/components/layout";
import { demoCategories } from "@/components/storefont/CategorySlider";
import { ChevronRight, ArrowRight } from "@/lib/icons";

export default function CategoriesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Announcement variant="subtle" />
      <Header />

      <main className="flex-1 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Browse Categories
            </span>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-foreground mt-2">
              All Campus Food Categories
            </h1>
            <p className="text-sm text-muted-foreground mt-2">
              Browse our diverse food options across campus stations, from midnight snacks to hearty bowls
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5 sm:gap-6">
            {demoCategories.map((cat) => (
              <Link
                key={cat.id}
                href={cat.href}
                className="group flex flex-col items-center text-center rounded-2xl bg-card p-4 shadow-xs hover:shadow-md transition-all duration-300 hover:-translate-y-1"
              >
                <div className="relative w-full h-36 sm:h-44 rounded-xl overflow-hidden bg-muted">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />
                  {cat.tag && (
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-primary text-white shadow-xs">
                      {cat.tag}
                    </span>
                  )}
                  <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-black/60 text-white backdrop-blur-xs">
                    {cat.itemCount} dishes
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between w-full px-1">
                  <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors text-left truncate">
                    {cat.name}
                  </h3>
                  <ChevronRight size={14} className="text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
