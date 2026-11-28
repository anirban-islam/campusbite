"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header, Footer, Announcement } from "@/components/layout";
import { Button, Badge, toast } from "@/components/ui";
import {
  User,
  CreditCard,
  Utensils,
  MapPin,
  Clock,
  ArrowRight,
  GraduationCap,
  Sparkles,
  Store,
} from "@/lib/icons";
import type { SessionUser } from "@/lib/auth";

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [orders, setOrders] = useState<any[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) {
          // If admin or vendor lands on /account, redirect to their role dashboard
          if (data.user.role === "admin" || data.user.role === "vendor") {
            router.replace("/dashboard");
            return;
          }
          setUser(data.user);
        } else {
          router.replace("/login");
        }
      })
      .catch(() => {
        router.replace("/login");
      })
      .finally(() => setIsLoading(false));

    // Fetch real orders
    fetch("/api/orders")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.orders) {
          setOrders(data.orders);
        }
      })
      .catch((err) => console.error("Error loading student orders:", err))
      .finally(() => setOrdersLoading(false));
  }, [router]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    toast.info("Logged out", { rounded: "sm" });
    router.push("/login");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Announcement variant="subtle" />
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        {/* Profile Card Header */}
        <div className="p-6 sm:p-8 rounded-sm bg-card shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-sm bg-primary-subtle text-primary flex items-center justify-center shrink-0">
              <User className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-foreground">
                  {user ? `${user.firstName} ${user.lastName}` : "Campus Member"}
                </h1>
                <Badge variant="available" size="sm" rounded="sm">
                  {user?.affiliationType || "Campus Member"}
                </Badge>
                {user?.department?.code && (
                  <Badge variant="primary" size="sm" rounded="sm">
                    Dept: {user.department.code}
                  </Badge>
                )}
              </div>

              <p className="text-xs sm:text-sm text-muted-foreground">
                {user?.email || "Signed in with Campus ID"}
                {user?.studentId && ` • Student ID: ${user.studentId}`}
                {user?.employeeId && ` • Faculty/Employee ID: ${user.employeeId}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/">
              <Button
                variant="primary"
                size="sm"
                rounded="sm"
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                className="font-bold cursor-pointer"
              >
                Browse Menus
              </Button>
            </Link>
            <Button
              variant="outline"
              size="sm"
              rounded="sm"
              onClick={handleLogout}
              className="font-semibold cursor-pointer"
            >
              Sign Out
            </Button>
          </div>
        </div>

        {/* Account Details & Meal Plan Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Campus Meal Plan */}
          <div className="p-5 rounded-sm bg-card shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Smart Pay Balance
              </span>
              <div className="h-8 w-8 rounded-sm bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                <CreditCard className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-black text-foreground">৳240.00</div>
            <p className="text-xs text-muted-foreground">
              Semester dining funds • 5% discount on cafeteria meals
            </p>
          </div>

          {/* Card 2: Dorm / Drop-off Room */}
          <div className="p-5 rounded-sm bg-card shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Saved Drop-off
              </span>
              <div className="h-8 w-8 rounded-sm bg-primary-subtle text-primary flex items-center justify-center">
                <MapPin className="w-4 h-4" />
              </div>
            </div>
            <div className="text-lg font-bold text-foreground">
              West Residence Hall
            </div>
            <p className="text-xs text-muted-foreground">
              Room 304 • Free late-night delivery unlocked
            </p>
          </div>

          {/* Card 3: Preferred Dining Station */}
          <div className="p-5 rounded-sm bg-card shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Favorite Station
              </span>
              <div className="h-8 w-8 rounded-sm bg-secondary-subtle text-secondary flex items-center justify-center">
                <Store className="w-4 h-4" />
              </div>
            </div>
            <div className="text-lg font-bold text-foreground">
              Central Dining Hall
            </div>
            <p className="text-xs text-muted-foreground">
              Building B, Counter #2 • Open 9 AM – 5 AM
            </p>
          </div>
        </div>

        {/* Recent Orders Section */}
        <div className="bg-card rounded-sm shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-foreground">
                Your Food Orders
              </h3>
              <p className="text-xs text-muted-foreground">
                Live updates on your meals from kitchen preparation to dorm delivery
              </p>
            </div>
            <span className="text-xs text-muted-foreground">
              {orders.length} {orders.length === 1 ? "order" : "orders"} placed
            </span>
          </div>

          {ordersLoading ? (
            <div className="py-8 text-center text-muted-foreground text-sm flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              Loading order history...
            </div>
          ) : orders.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <Utensils className="w-10 h-10 text-muted-foreground/40 mx-auto" />
              <p className="text-sm font-semibold text-foreground">No orders placed yet</p>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                Discover your campus dining hall favorites and order straight to your residence hall.
              </p>
              <Link href="/">
                <Button variant="primary" size="sm" rounded="sm" className="font-bold cursor-pointer mt-2">
                  Explore Menu
                </Button>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-border/40">
              {orders.map((order) => {
                const formattedDate = new Date(order.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                });

                const statusVariant =
                  order.status === "DELIVERED"
                    ? "available"
                    : order.status === "CANCELLED"
                    ? "destructive"
                    : "primary";

                const displayStatus =
                  order.status === "PENDING"
                    ? "Kitchen Queue"
                    : order.status === "COOKING"
                    ? "Cooking Now"
                    : order.status === "OUT_FOR_DELIVERY"
                    ? "Out for Delivery"
                    : order.status === "DELIVERED"
                    ? "Delivered"
                    : order.status;

                const itemsSummary = order.items
                  ?.map((i: any) => `${i.meal?.name || "Dish"} (x${i.quantity})`)
                  .join(", ") || "Meal items";

                return (
                  <div
                    key={order.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-primary">
                          #{order.orderNumber}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          • {formattedDate}
                        </span>
                        <Badge variant={statusVariant} size="sm" rounded="sm">
                          {displayStatus}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          • {order.fulfillment === "DELIVERY" ? `Dorm Delivery (${order.deliveryRoom || "Room"})` : "Counter Pickup"}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-foreground font-medium">
                        {itemsSummary}
                      </p>
                      {order.restaurant?.name && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <Store className="w-3 h-3 text-primary" />
                          {order.restaurant.name}
                        </p>
                      )}
                    </div>
                    <div className="flex sm:flex-col items-baseline sm:items-end justify-between shrink-0">
                      <span className="text-base font-black text-foreground">
                        ৳{order.total}
                      </span>
                      {order.discount > 0 && (
                        <span className="text-xs text-emerald-600 font-semibold">
                          Saved ৳{order.discount}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

