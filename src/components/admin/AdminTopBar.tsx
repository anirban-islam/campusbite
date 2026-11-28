"use client";

import React from "react";
import Link from "next/link";
import { Search, Plus, Maximize, Minimize, Globe, Moon, Sun } from "@/lib/icons";

interface AdminTopBarProps {
  activeNavTitle: string;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onOpenAddItem: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

export function AdminTopBar({
  activeNavTitle,
  searchQuery,
  onSearchChange,
  onOpenAddItem,
  isFullscreen,
  onToggleFullscreen,
  isDarkMode,
  onToggleDarkMode,
}: AdminTopBarProps) {
  return (
    <header
      className={`h-16 px-6 flex items-center justify-between shrink-0 transition-colors ${
        isDarkMode ? "bg-[#202024]" : "bg-white"
      }`}
      style={{
        boxShadow: isDarkMode
          ? "0 4px 20px rgba(0,0,0,0.3)"
          : "0 2px 14px rgba(0,0,0,0.03)",
      }}
    >
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-semibold">
        <span className="text-zinc-400">Admin</span>
        <span className="text-zinc-300">›</span>
        <span className="text-[#c34e31] font-bold capitalize">{activeNavTitle}</span>
      </div>

      {/* Search & Actions */}
      <div className="flex items-center gap-2.5">
        {/* Search */}
        <div className="relative w-56 sm:w-72">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search orders, meals, students..."
            className={`w-full pl-8 pr-3.5 py-1.5 rounded-lg text-xs font-medium focus:outline-none transition-all ${
              isDarkMode
                ? "bg-zinc-800/80 text-zinc-100 placeholder-zinc-500 focus:bg-zinc-800"
                : "bg-zinc-100/90 text-zinc-800 placeholder-zinc-400 focus:bg-zinc-100"
            }`}
          />
        </div>

        {/* Add Product Button */}
        <button
          onClick={onOpenAddItem}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-[#c34e31] to-[#e5732f] hover:opacity-95 text-white text-xs font-bold transition-all shadow-sm shadow-[#c34e31]/20 active:scale-[0.98]"
        >
          <Plus size={14} />
          <span className="hidden sm:inline">Add Food Item</span>
        </button>

        {/* Fullscreen */}
        <button
          onClick={onToggleFullscreen}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            isDarkMode
              ? "bg-zinc-800 text-zinc-300 hover:text-white"
              : "bg-zinc-100 text-zinc-700 hover:text-zinc-900"
          }`}
          title="Toggle Fullscreen"
        >
          {isFullscreen ? <Minimize size={13} /> : <Maximize size={13} />}
          <span className="hidden md:inline">Full screen</span>
        </button>

        {/* Visit site */}
        <Link
          href="/"
          target="_blank"
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            isDarkMode
              ? "bg-zinc-800 text-zinc-300 hover:text-white"
              : "bg-zinc-100 text-zinc-700 hover:text-zinc-900"
          }`}
          title="Visit Live Storefront"
        >
          <Globe size={13} className="text-[#c34e31]" />
          <span className="hidden md:inline">Visit site</span>
        </Link>

        {/* Dark Mode */}
        <button
          onClick={onToggleDarkMode}
          className={`p-1.5 rounded-lg transition-all ${
            isDarkMode
              ? "bg-zinc-800 text-amber-400 hover:bg-zinc-700"
              : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
          }`}
          title="Toggle Theme"
        >
          {isDarkMode ? <Sun size={14} /> : <Moon size={14} />}
        </button>
      </div>
    </header>
  );
}
