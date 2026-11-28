"use client";

import React, { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AdminSidebar, AdminTopBar, FOOD_DELIVERY_NAV, ReviewsManager } from "@/components/admin";
import type { SessionUser } from "@/lib/auth";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<SessionUser | null>(null);

  // Layout UI states
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeNav, setActiveNav] = useState("dashboard");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Smooth page switch state
  const [isPending, startTransition] = useTransition();
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Load session
  useEffect(() => {
    async function loadSession() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (data?.user) {
            setCurrentUser(data.user);
          }
        }
      } catch (err) {
        console.error("Failed to load user session", err);
      }
    }
    loadSession();
  }, []);

  // Fullscreen toggle handler
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
        setIsFullscreen(false);
      }
    }
  };

  // Sign out handler
  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch {
      router.push("/login");
    }
  };

  const handleOpenAddMeal = () => {
    console.log("Add food item clicked");
  };

  // Smooth page navigation switcher with subtle transition
  const handleSelectNav = (id: string) => {
    if (id === activeNav) return;
    setIsTransitioning(true);
    setTimeout(() => {
      startTransition(() => {
        setActiveNav(id);
        setIsTransitioning(false);
      });
    }, 120);
  };

  // Find active label for topbar breadcrumb
  const activeLabel =
    FOOD_DELIVERY_NAV.find((item) => item.id === activeNav)?.label ||
    FOOD_DELIVERY_NAV.flatMap((item) => item.subItems || []).find((sub) => sub.id === activeNav)?.label ||
    activeNav;

  return (
    <div className="w-full h-screen h-[100dvh] max-h-screen overflow-hidden p-3 md:p-3.5 bg-[#f0eae3] text-foreground flex gap-3 md:gap-3.5 antialiased selection:bg-primary-subtle selection:text-primary">
      {/* 1. FLOATING ASIDEBAR (Takes full 100% available container height) */}
      <AdminSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        activeNav={activeNav}
        onSelectNav={handleSelectNav}
        currentUser={currentUser}
        onSignOut={handleLogout}
      />

      {/* 2. MAIN RIGHT PANEL (Takes full 100% available container height) */}
      <div className="flex-1 flex flex-col h-full min-w-0 bg-white rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.04)] overflow-hidden">
        {/* TOP BAR (Border-subtle bottom boundary, brand primary highlights) */}
        <AdminTopBar
          activeNavTitle={activeLabel}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenAddMeal={handleOpenAddMeal}
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
        />

        {/* CONTENT CANVAS WITH SMOOTH PAGE SWITCH TRANSITIONS */}
        <main
          className={`flex-1 overflow-y-auto p-6 md:p-8 bg-white transition-all duration-300 ease-out ${
            isTransitioning ? "opacity-30 translate-y-1.5" : "opacity-100 translate-y-0"
          }`}
        >
          {activeNav.startsWith("reviews") ? (
            <ReviewsManager
              userRole={currentUser?.role || "admin"}
              activeFilter={activeNav}
            />
          ) : (
            <>
              {/* Dynamic title for current switched page */}
              <div className="space-y-1">
                <h1 className="text-xl font-extrabold tracking-tight text-foreground flex items-center gap-2">
                  <span>{activeLabel}</span>
                  {isPending && (
                    <span className="w-2 h-2 rounded-full bg-primary animate-ping"></span>
                  )}
                </h1>
                <p className="text-xs text-muted-foreground">
                  Campus culinary & delivery operations workspace.
                </p>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
