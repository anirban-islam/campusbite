"use client";

import React, { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AdminSidebar,
  AdminTopBar,
  FOOD_DELIVERY_NAV,
  ReviewsManager,
  DashboardUsersView,
  DashboardOrdersView,
  DashboardCatalogView,
  DashboardVendorsView,
  DashboardDiscountsView,
  DashboardSubscribersView,
  DashboardSupportView,
  FoodDeliveryMetrics,
  LiveKitchenQueueTable,
  DeliveryAnalyticsCharts,
  CampusStaffAssignmentPanel,
} from "@/components/admin";
import type { SessionUser } from "@/lib/auth";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<SessionUser | null>(null);

  // Dynamic Dashboard Metrics & Kitchen Queue
  const [metrics, setMetrics] = useState({
    totalItems: 0,
    totalOrders: 0,
    deliveredOrders: 0,
    cancelledOrders: 0,
    pendingOrders: 0,
    paidRevenue: "৳0.00",
    activeVendors: 0,
    totalUsers: 0,
  });
  const [kitchenQueue, setKitchenQueue] = useState<any[]>([]);
  const [roleBreakdown, setRoleBreakdown] = useState({
    admins: 1,
    vendors: 1,
    customers: 0,
    total: 2,
  });
  const [staffUsers, setStaffUsers] = useState<any[]>([]);
  const [metricsLoading, setMetricsLoading] = useState(true);

  // Layout UI states
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeNav, setActiveNav] = useState("dashboard");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Smooth page switch state
  const [isPending, startTransition] = useTransition();
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Load session & dynamic metrics
  useEffect(() => {
    async function loadData() {
      try {
        const [meRes, metricsRes] = await Promise.all([
          fetch("/api/auth/me"),
          fetch("/api/admin/metrics"),
        ]);

        if (meRes.ok) {
          const data = await meRes.json();
          if (data?.user) {
            setCurrentUser(data.user);
          }
        }

        if (metricsRes.ok) {
          const mData = await metricsRes.json();
          if (mData?.metrics) {
            setMetrics(mData.metrics);
          }
          if (mData?.kitchenQueue) {
            setKitchenQueue(mData.kitchenQueue);
          }
          if (mData?.roleBreakdown) {
            setRoleBreakdown(mData.roleBreakdown);
          }
          if (mData?.staffUsers) {
            setStaffUsers(mData.staffUsers);
          }
        }
      } catch (err) {
        console.error("Failed to load dashboard data", err);
      } finally {
        setMetricsLoading(false);
      }
    }
    loadData();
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
          {/* 1. Reviews Views */}
          {activeNav.startsWith("reviews") && (
            <ReviewsManager
              userRole={currentUser?.role || "admin"}
              activeFilter={activeNav}
            />
          )}

          {/* 2. Users Views - Admin Only */}
          {activeNav.startsWith("users") && (
            currentUser?.role === "vendor" ? (
              <div className="py-20 text-center bg-card rounded-sm border border-border/40 p-6">
                <h3 className="text-lg font-bold text-foreground">Access Restricted</h3>
                <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
                  Member and user directory governance is reserved for University Administrators. Please use your Kitchen Catalog, Orders, and Reviews tabs.
                </p>
              </div>
            ) : (
              <DashboardUsersView userType={activeNav} />
            )
          )}

          {/* 3. Orders Views */}
          {activeNav.startsWith("orders") && (
            <DashboardOrdersView orderFilter={activeNav} />
          )}

          {/* 4. Catalog / Top Meals Views */}
          {(activeNav.startsWith("catalog") || activeNav === "top-meals") && (
            <DashboardCatalogView catalogFilter={activeNav} />
          )}

          {/* 5. Vendors View */}
          {activeNav === "vendors" && <DashboardVendorsView />}

          {/* 5.5. Subscribers View - Admin Only */}
          {activeNav === "subscribers" && (
            currentUser?.role === "vendor" ? (
              <div className="py-20 text-center bg-card rounded-sm border border-border/40 p-6">
                <h3 className="text-lg font-bold text-foreground">Access Restricted</h3>
                <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
                  Newsletter and campus subscriber marketing list is reserved for University Administrators.
                </p>
              </div>
            ) : (
              <DashboardSubscribersView />
            )
          )}

          {/* 6. Discounts & Offers View - Admin Only */}
          {activeNav === "discounts" && (
            currentUser?.role === "vendor" ? (
              <div className="py-20 text-center bg-card rounded-sm border border-border/40 p-6">
                <h3 className="text-lg font-bold text-foreground">Access Restricted</h3>
                <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
                  Campus-wide discount and voucher management is reserved for University Administrators.
                </p>
              </div>
            ) : (
              <DashboardDiscountsView />
            )
          )}

          {/* 6.5. Customer Support Helpdesk */}
          {activeNav === "support" && <DashboardSupportView />}

          {/* 7. Default Operations Dashboard View */}
          {activeNav === "dashboard" && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-foreground flex items-center gap-2">
                  <span>Campus Operations Dashboard</span>
                  {isPending && (
                    <span className="w-2 h-2 rounded-full bg-primary animate-ping"></span>
                  )}
                </h1>
                <p className="text-xs text-muted-foreground">
                  Live kitchen monitoring, courier routing, order turnaround, and staff dispatch.
                </p>
              </div>

              {/* Real-time Metrics */}
              <FoodDeliveryMetrics
                totalItems={metrics.totalItems}
                totalOrders={metrics.totalOrders}
                deliveredOrders={metrics.deliveredOrders}
                cancelledOrders={metrics.cancelledOrders}
                paidRevenue={metrics.paidRevenue}
                activeVendors={metrics.activeVendors}
                totalUsers={metrics.totalUsers}
                pendingOrders={metrics.pendingOrders}
                onQuickAction={(act) => {
                  if (act === "add-item") handleSelectNav("catalog-meals");
                  if (act === "view-orders") handleSelectNav("orders");
                }}
              />

              {/* Live Kitchen Queue Table */}
              <LiveKitchenQueueTable
                orders={kitchenQueue.length > 0 ? kitchenQueue : [
                  {
                    id: "ORD-941",
                    customer: "Alex Rivera",
                    customerAffiliation: "STUDENT",
                    items: "Double Smash Beef Burger (x2), Curly Fries",
                    station: "Burger Station • Counter #2",
                    deliveryLocation: "West Residence Hall, Room 304",
                    amount: "৳420.00",
                    status: "In Kitchen",
                    orderTime: "5m ago",
                  },
                ]}
              />

              {/* Delivery Analytics and Staff Assignment */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8">
                  <DeliveryAnalyticsCharts
                    roleBreakdown={roleBreakdown}
                    onNavigatePersonal={() => handleSelectNav("users")}
                  />
                </div>
                <div className="lg:col-span-4">
                  <CampusStaffAssignmentPanel
                    users={staffUsers}
                    isLoading={metricsLoading}
                    onRefresh={() => {
                      fetch("/api/admin/metrics")
                        .then((r) => r.ok ? r.json() : null)
                        .then((d) => {
                          if (d?.staffUsers) setStaffUsers(d.staffUsers);
                        });
                    }}
                    onOpenAssignModal={() => handleSelectNav("users")}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Other settings / support fallbacks */}
          {!activeNav.startsWith("reviews") &&
            !activeNav.startsWith("users") &&
            !activeNav.startsWith("orders") &&
            !activeNav.startsWith("catalog") &&
            activeNav !== "top-meals" &&
            activeNav !== "vendors" &&
            activeNav !== "subscribers" &&
            activeNav !== "discounts" &&
            activeNav !== "support" &&
            activeNav !== "dashboard" && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h1 className="text-xl font-extrabold tracking-tight text-foreground">
                    {activeLabel}
                  </h1>
                  <p className="text-xs text-muted-foreground">
                    Configure operational parameters for {activeLabel}.
                  </p>
                </div>
                <div className="p-12 rounded-xl bg-card border border-border/40 text-center text-xs text-muted-foreground">
                  Section active and configured.
                </div>
              </div>
            )}
        </main>
      </div>
    </div>
  );
}
