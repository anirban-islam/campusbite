"use client";

import React from "react";
import Link from "next/link";
import { Search, Plus, Maximize, Minimize, Globe } from "@/lib/icons";

interface AdminTopBarProps {
  activeNavTitle: string;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onOpenAddMeal: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

export function AdminTopBar({
  activeNavTitle,
  searchQuery,
  onSearchChange,
  onOpenAddMeal,
  isFullscreen,
  onToggleFullscreen,
}: AdminTopBarProps) {
  return (
    <header className="h-16 px-6 flex items-center justify-between shrink-0 bg-card border-b border-border/40">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-xs font-semibold">
        <span className="text-muted-foreground">Admin</span>
        <span className="text-stone-300">›</span>
        <span className="text-primary font-bold capitalize">{activeNavTitle}</span>
      </div>

      {/* Action Center */}
      <div className="flex items-center gap-2.5">
        {/* Search Input for Food Orders, Meals & Students */}
        <div className="relative w-56 sm:w-72">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search orders, meals, student IDs..."
            className="w-full pl-8 pr-3.5 py-1.5 rounded-lg text-xs font-medium bg-muted/70 text-foreground placeholder-muted-foreground focus:outline-none focus:bg-muted focus:ring-1 focus:ring-primary/40 transition-all"
          />
        </div>

        {/* Add Food Item Primary CTA */}
        <button
          onClick={onOpenAddMeal}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-primary to-secondary hover:opacity-95 text-primary-foreground text-xs font-bold transition-all shadow-xs shadow-primary/20 active:scale-[0.98] cursor-pointer"
        >
          <Plus size={14} />
          <span className="hidden sm:inline">Add Food Item</span>
        </button>

        {/* Fullscreen Toggle */}
        <button
          onClick={onToggleFullscreen}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-muted/80 text-foreground hover:bg-muted transition-all cursor-pointer"
          title="Toggle Fullscreen"
        >
          {isFullscreen ? <Minimize size={13} /> : <Maximize size={13} />}
          <span className="hidden md:inline">Full screen</span>
        </button>

        {/* Live Storefront Link */}
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-muted/80 text-foreground hover:bg-muted transition-all"
          title="Visit Live Storefront"
        >
          <Globe size={13} className="text-primary" />
          <span className="hidden md:inline">Visit site</span>
        </Link>
      </div>
    </header>
  );
}
