"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Announcement, Header, Footer } from "@/components/layout";
import { ChevronRight, Layers } from "@/lib/icons";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.categories) {
          setCategories(data.categories);
        }
      })
      .catch((err) => console.error("Failed to load categories:", err))
      .finally(() => setLoading(false));
  }, []);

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

          {loading ? (
            <div className="py-24 text-center text-sm font-medium text-muted-foreground">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              Loading campus categories...
            </div>
          ) : categories.length === 0 ? (
            <div className="py-20 text-center bg-card rounded-sm border border-border/40 p-6">
              <Layers className="w-12 h-12 text-muted-foreground/40 mx-auto mb-3" />
              <h3 className="text-base font-bold text-foreground">No Categories Available</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Campus dining categories will appear here shortly.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5 sm:gap-6">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/catalog?category=${cat.slug}`}
                  className="group flex flex-col items-center text-center rounded-sm bg-card p-4 border border-border/40 shadow-xs hover:shadow-md transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="relative w-full h-36 sm:h-44 rounded-sm overflow-hidden bg-muted">
                    <img
                      src={cat.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=400&auto=format&fit=crop"}
                      alt={cat.name}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=400&auto=format&fit=crop";
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />
                    {cat.tag && (
                      <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-sm text-[10px] font-bold bg-primary text-white shadow-xs">
                        {cat.tag}
                      </span>
                    )}
                    <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-sm text-[10px] font-bold bg-black/60 text-white backdrop-blur-xs">
                      {cat._count?.meals || 0} dishes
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
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
