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
    <header className="h-16 px-6 flex items-center justify-between shrink-0 bg-card border-b border-border/30">
      {/* Breadcrumb Navigation with Upgraded Font Size & Visual Hierarchy */}
      <div className="flex items-center gap-2.5 text-sm font-medium">
        <span className="text-muted-foreground hover:text-foreground transition-colors">Admin</span>
        <span className="text-stone-300 select-none">/</span>
        <span className="text-primary font-bold capitalize text-[14.5px] tracking-tight">
          {activeNavTitle}
        </span>
      </div>

      {/* Action Center with Balanced Typography and Spacing */}
      <div className="flex items-center gap-3">
        {/* Search Input for Orders, Meals & Students */}
        <div className="relative w-60 sm:w-80">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search orders, meals, student IDs..."
            className="w-full pl-9 pr-3.5 py-2 rounded-md text-sm font-normal bg-muted/60 text-foreground placeholder-muted-foreground focus:outline-none focus:bg-muted focus:ring-1.5 focus:ring-primary/30 transition-all"
          />
        </div>

        {/* Primary CTA: Add Food Item */}
        <button
          onClick={onOpenAddMeal}
          className="flex items-center gap-2 px-4 py-2 rounded-md bg-gradient-to-r from-primary to-secondary hover:opacity-95 text-primary-foreground text-sm font-semibold transition-all shadow-xs shadow-primary/20 active:scale-[0.98] cursor-pointer shrink-0"
        >
          <Plus size={16} />
          <span className="hidden sm:inline">Add Food Item</span>
        </button>

        {/* Fullscreen Action Button */}
        <button
          onClick={onToggleFullscreen}
          className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium bg-muted/70 text-foreground hover:bg-muted/90 transition-all cursor-pointer shrink-0"
          title="Toggle Fullscreen"
        >
          {isFullscreen ? <Minimize size={15} /> : <Maximize size={15} />}
          <span className="hidden md:inline">Full screen</span>
        </button>

        {/* Visit Live Storefront Link - Primary Variant */}
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2 px-3.5 py-2 rounded-md text-sm font-semibold bg-primary text-primary-foreground hover:bg-primary-hover transition-all shadow-xs shadow-primary/20 active:scale-[0.98] shrink-0"
          title="Visit Live Storefront"
        >
          <Globe size={15} />
          <span className="hidden md:inline">Visit site</span>
        </Link>
      </div>
    </header>
  );
}
