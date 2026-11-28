"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header, Footer, Announcement } from "@/components/layout";
import {
  Button,
  Badge,
  Input,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
  DialogFooter,
  toast,
} from "@/components/ui";
import {
  Store,
  Utensils,
  CreditCard,
  Users,
  Clock,
  ArrowRight,
  Sparkles,
  Check,
  Search,
  User,
  Shield,
  GraduationCap,
  Bike,
  Plus,
  RefreshCw,
} from "@/lib/icons";
import type { SessionUser } from "@/lib/auth";

interface AdminUserRecord {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string | null;
  affiliationType?: "STUDENT" | "FACULTY" | "STAFF" | null;
  studentId?: string | null;
  employeeId?: string | null;
  createdAt: string;
  department?: { id: string; name: string } | null;
  roles: { role: { id: string; name: string } }[];
}

interface OrderItem {
  id: string;
  customer: string;
  item: string;
  station: string;
  location: string;
  amount: string;
  status: "In Kitchen" | "Courier Dispatched" | "Ready for Pickup" | "Completed";
  time: string;
}

const initialOrders: OrderItem[] = [
  {
    id: "#CB-9041",
    customer: "Alex Rivera",
    item: "Artisan Pepperoni Flatbread (x1), Cold Brew (x2)",
    station: "Central Dining Hall • Counter #2",
    location: "West Residence Hall, Room 304",
    amount: "৳14.40",
    status: "In Kitchen",
    time: "2 mins ago",
  },
  {
    id: "#CB-9042",
    customer: "Sarah Khan",
    item: "Spicy Night Wok Rice Bowl (x1)",
    station: "Night Wok & Bowls",
    location: "North Residence Quad, Room 112",
    amount: "৳8.50",
    status: "Courier Dispatched",
    time: "8 mins ago",
  },
  {
    id: "#CB-9043",
    customer: "Prof. Hasan",
    item: "Grilled Chicken Salad, Fresh Orange Juice",
    station: "Campus Cafe Kiosk",
    location: "CSE Faculty Lounge • 4th Floor",
    amount: "৳12.20",
    status: "Ready for Pickup",
    time: "14 mins ago",
  },
  {
    id: "#CB-9040",
    customer: "Tariq Ahmed",
    item: "Crispy Chicken Burger, Curly Fries",
    station: "Central Dining Hall",
    location: "East Dorm Building, Room 205",
    amount: "৳9.80",
    status: "Completed",
    time: "32 mins ago",
  },
];

const campusStations = [
  {
    id: "station-1",
    name: "Central Dining Hall",
    counter: "Counter #1 & #2",
    status: "Open • Normal Queue",
    activeStaff: 4,
    currentQueue: 8,
    specialty: "Artisan Pizzas, Burgers & Grills",
  },
  {
    id: "station-2",
    name: "Campus Cafe Kiosk",
    counter: "Student Center Kiosk",
    status: "Open • Low Queue",
    activeStaff: 2,
    currentQueue: 3,
    specialty: "Cold Brews, Espresso & Bakery",
  },
  {
    id: "station-3",
    name: "Night Wok & Bowls",
    counter: "West Quad Food Hub",
    status: "Open • Peak Midnight Rush",
    activeStaff: 3,
    currentQueue: 12,
    specialty: "Rice Bowls, Noodles & Late Night Fuel",
  },
  {
    id: "station-4",
    name: "Bakery & Brew",
    counter: "Library Concourse",
    status: "Open • Low Queue",
    activeStaff: 2,
    currentQueue: 2,
    specialty: "Fresh Pastries & Snacks",
  },
  {
    id: "station-5",
    name: "Main Canteen",
    counter: "Administrative Plaza",
    status: "Open • Normal Queue",
    activeStaff: 5,
    currentQueue: 6,
    specialty: "Full Lunch Platters & Local Specials",
  },
];

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Active Tab: "orders" | "users" | "stations"
  const [activeTab, setActiveTab] = useState<"orders" | "users" | "stations">("orders");

  // Orders State
  const [orders, setOrders] = useState<OrderItem[]>(initialOrders);
  const [orderFilter, setOrderFilter] = useState<string>("ALL");

  // Users State (From API)
  const [usersList, setUsersList] = useState<AdminUserRecord[]>([]);
  const [isUsersLoading, setIsUsersLoading] = useState(false);
  const [userSearch, setUserSearch] = useState("");
  const [affiliationFilter, setAffiliationFilter] = useState("ALL");

  // Staff Assignment Modal State
  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
  const [selectedUserForStaff, setSelectedUserForStaff] = useState<AdminUserRecord | null>(null);
  const [staffEmployeeId, setStaffEmployeeId] = useState("");
  const [isAssigningStaff, setIsAssigningStaff] = useState(false);

  // 1. Authenticate user & load session
  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) {
          setUser(data.user);
          if (data.user.role === "customer") {
            router.push("/account");
          }
        } else {
          router.push("/login");
        }
      })
      .catch(() => router.push("/login"))
      .finally(() => setIsLoading(false));
  }, [router]);

  // 2. Fetch Users when Users tab is clicked
  const fetchUsers = () => {
    setIsUsersLoading(true);
    fetch("/api/admin/users")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.users) {
          setUsersList(data.users);
        }
      })
      .catch(() => {})
      .finally(() => setIsUsersLoading(false));
  };

  useEffect(() => {
    if (activeTab === "users") {
      fetchUsers();
    }
  }, [activeTab]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    toast.info("Logged out", { rounded: "sm" });
    router.push("/login");
  };

  // Order status advancement
  const handleAdvanceOrderStatus = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        let nextStatus: OrderItem["status"] = "Completed";
        if (order.status === "In Kitchen") nextStatus = "Courier Dispatched";
        else if (order.status === "Courier Dispatched") nextStatus = "Ready for Pickup";
        else if (order.status === "Ready for Pickup") nextStatus = "Completed";

        toast.success(`Order ${order.id} updated`, {
          description: `Status changed to ${nextStatus}`,
          rounded: "sm",
        });
        return { ...order, status: nextStatus };
      })
    );
  };

  // Assign Staff Account Action
  const handleOpenStaffModal = (targetUser?: AdminUserRecord) => {
    if (targetUser) {
      setSelectedUserForStaff(targetUser);
      setStaffEmployeeId(targetUser.employeeId || `STF-${Math.floor(1000 + Math.random() * 9000)}`);
    } else {
      setSelectedUserForStaff(null);
      setStaffEmployeeId(`STF-${Math.floor(1000 + Math.random() * 9000)}`);
    }
    setIsStaffModalOpen(true);
  };

  const handleConfirmStaffAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserForStaff) {
      toast.error("Please select a user to assign as staff", { rounded: "sm" });
      return;
    }

    if (!staffEmployeeId.trim()) {
      toast.error("Staff Employee ID is required", { rounded: "sm" });
      return;
    }

    setIsAssigningStaff(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: selectedUserForStaff.id,
          affiliationType: "STAFF",
          employeeId: staffEmployeeId.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.error || "Failed to assign staff affiliation", { rounded: "sm" });
        setIsAssigningStaff(false);
        return;
      }

      toast.success("Staff Account Assigned!", {
        description: `${selectedUserForStaff.firstName} ${selectedUserForStaff.lastName} is now designated as Campus Staff (${staffEmployeeId}).`,
        rounded: "sm",
      });

      setIsStaffModalOpen(false);
      fetchUsers();
    } catch {
      toast.error("Network error while assigning staff", { rounded: "sm" });
    } finally {
      setIsAssigningStaff(false);
    }
  };

  // Filtered Users
  const filteredUsers = useMemo(() => {
    return usersList.filter((u) => {
      const matchesSearch =
        !userSearch ||
        `${u.firstName} ${u.lastName}`.toLowerCase().includes(userSearch.toLowerCase()) ||
        u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
        (u.studentId && u.studentId.toLowerCase().includes(userSearch.toLowerCase())) ||
        (u.employeeId && u.employeeId.toLowerCase().includes(userSearch.toLowerCase()));

      const matchesAffiliation =
        affiliationFilter === "ALL" ||
        u.affiliationType === affiliationFilter ||
        (affiliationFilter === "VENDOR" && u.roles.some((r) => r.role.name === "vendor"));

      return matchesSearch && matchesAffiliation;
    });
  }, [usersList, userSearch, affiliationFilter]);

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    if (orderFilter === "ALL") return orders;
    return orders.filter((o) => o.status === orderFilter);
  }, [orders, orderFilter]);

  const isAdmin = user?.role === "admin";
  const isVendor = user?.role === "vendor";

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Announcement variant="subtle" />
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        {/* Top Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
          <div>
            <div className="flex items-center gap-2">
              <Badge
                variant={isAdmin ? "primary" : "popular"}
                size="md"
                rounded="sm"
                className="uppercase tracking-wider font-bold"
              >
                {isAdmin ? "Admin Operations Portal" : "Vendor Kitchen Hub"}
              </Badge>
              <Badge variant="available" size="sm" rounded="sm" dot pulse>
                Live Kitchens Active
              </Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-foreground mt-1.5">
              Welcome, {user ? `${user.firstName} ${user.lastName}` : "Admin"}
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              {isAdmin
                ? "Manage live orders, staff assignments, cafeterias, and campus members."
                : "Manage preparation queues, incoming orders, and cafeteria counter pickup."}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              rounded="sm"
              onClick={handleLogout}
              className="font-semibold cursor-pointer"
            >
              Sign Out
            </Button>
            <Link href="/">
              <Button
                variant="primary"
                size="sm"
                rounded="sm"
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                className="font-bold cursor-pointer shadow-xs"
              >
                Storefront
              </Button>
            </Link>
          </div>
        </div>

        {/* Quick Stat Cards (Borderless Design) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-sm bg-card shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Active Orders
              </span>
              <div className="h-8 w-8 rounded-sm bg-primary-subtle text-primary flex items-center justify-center">
                <Utensils className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-foreground">
              {orders.filter((o) => o.status !== "Completed").length}
            </div>
            <p className="text-xs text-muted-foreground">
              {orders.filter((o) => o.status === "In Kitchen").length} in prep •{" "}
              {orders.filter((o) => o.status === "Courier Dispatched").length} in transit
            </p>
          </div>

          <div className="p-5 rounded-sm bg-card shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Today&apos;s Revenue
              </span>
              <div className="h-8 w-8 rounded-sm bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                <CreditCard className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-foreground">৳3,420</div>
            <p className="text-xs text-emerald-600 font-semibold">
              +14% from yesterday • Smart Pay
            </p>
          </div>

          <div className="p-5 rounded-sm bg-card shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Campus Members
              </span>
              <div className="h-8 w-8 rounded-sm bg-sky-500/10 text-sky-600 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-foreground">
              {usersList.length > 0 ? usersList.length : "1,248"}
            </div>
            <p className="text-xs text-muted-foreground">
              Students, Faculty & Kitchen Staff
            </p>
          </div>

          <div className="p-5 rounded-sm bg-card shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Active Stations
              </span>
              <div className="h-8 w-8 rounded-sm bg-secondary-subtle text-secondary flex items-center justify-center">
                <Store className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-foreground">5 / 5</div>
            <p className="text-xs text-muted-foreground">
              All 5 kitchens open • Avg. 11 min prep
            </p>
          </div>
        </div>

        {/* Dashboard Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setActiveTab("orders")}
            className={`py-2 px-4 rounded-sm text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === "orders"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Utensils className="w-4 h-4" />
            Live Kitchen Queue ({orders.filter((o) => o.status !== "Completed").length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("users")}
            className={`py-2 px-4 rounded-sm text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === "users"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Users className="w-4 h-4" />
            Users & Staff Assignment
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("stations")}
            className={`py-2 px-4 rounded-sm text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === "stations"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Store className="w-4 h-4" />
            Dining Counters & Kitchens
          </button>
        </div>

        {/* =================================================================
           TAB 1: LIVE KITCHEN QUEUE
           ================================================================= */}
        {activeTab === "orders" && (
          <div className="bg-card rounded-sm shadow-xs p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-foreground">
                  Live Preparation & Courier Dispatch Queue
                </h3>
                <p className="text-xs text-muted-foreground">
                  Advance orders as food moves from kitchen prep to dormitory delivery.
                </p>
              </div>

              {/* Status Filter Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { label: "All Orders", val: "ALL" },
                  { label: "In Kitchen", val: "In Kitchen" },
                  { label: "Dispatched", val: "Courier Dispatched" },
                  { label: "Pickup", val: "Ready for Pickup" },
                  { label: "Done", val: "Completed" },
                ].map((f) => (
                  <button
                    key={f.val}
                    type="button"
                    onClick={() => setOrderFilter(f.val)}
                    className={`py-1 px-2.5 rounded-sm text-xs font-semibold cursor-pointer transition-all ${
                      orderFilter === f.val
                        ? "bg-primary-subtle text-primary font-bold shadow-2xs"
                        : "bg-muted/40 text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {filteredOrders.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  No orders found under this filter.
                </div>
              ) : (
                filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className="p-4 rounded-sm bg-muted/20 hover:bg-muted/40 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4 text-sm"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-primary">
                          {order.id}
                        </span>
                        <span className="font-semibold text-foreground">
                          • {order.customer}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          ({order.time})
                        </span>
                        <Badge
                          variant={
                            order.status === "In Kitchen"
                              ? "popular"
                              : order.status === "Courier Dispatched"
                              ? "new"
                              : order.status === "Ready for Pickup"
                              ? "available"
                              : "outline"
                          }
                          size="sm"
                          rounded="sm"
                        >
                          {order.status}
                        </Badge>
                      </div>

                      <p className="text-xs text-foreground font-medium">
                        {order.item}
                      </p>

                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Store className="w-3.5 h-3.5 text-primary" />
                          {order.station}
                        </span>
                        <span>→</span>
                        <span className="flex items-center gap-1">
                          <Bike className="w-3.5 h-3.5 text-secondary" />
                          {order.location}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 justify-between md:justify-end">
                      <div className="text-left md:text-right">
                        <span className="font-black text-foreground text-base block font-mono">
                          {order.amount}
                        </span>
                        <span className="text-[10px] text-emerald-600 font-bold uppercase">
                          Smart Pay Verified
                        </span>
                      </div>

                      {order.status !== "Completed" && (
                        <Button
                          variant="primary"
                          size="sm"
                          rounded="sm"
                          onClick={() => handleAdvanceOrderStatus(order.id)}
                          className="font-bold cursor-pointer shadow-xs text-xs"
                        >
                          {order.status === "In Kitchen"
                            ? "Dispatch Courier"
                            : order.status === "Courier Dispatched"
                            ? "Mark Arrived"
                            : "Complete Order"}
                        </Button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* =================================================================
           TAB 2: USERS & STAFF ASSIGNMENT (Directly addressing user requirement)
           ================================================================= */}
        {activeTab === "users" && (
          <div className="bg-card rounded-sm shadow-xs p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                  <Shield className="w-4 h-4 text-primary" />
                  Campus Members & Staff Authority
                </h3>
                <p className="text-xs text-muted-foreground">
                  Staff accounts cannot self-register. Only Admins and Vendors can assign Staff status.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  rounded="sm"
                  onClick={fetchUsers}
                  disabled={isUsersLoading}
                  leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${isUsersLoading ? "animate-spin" : ""}`} />}
                >
                  Refresh
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  rounded="sm"
                  onClick={() => handleOpenStaffModal()}
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                  className="font-bold shadow-xs cursor-pointer"
                >
                  Assign Staff
                </Button>
              </div>
            </div>

            {/* Filter & Search Controls */}
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="flex-1 w-full">
                <Input
                  type="search"
                  placeholder="Search by name, email, student ID, employee ID..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  leftIcon={<Search className="w-4 h-4 text-muted-foreground" />}
                  variant="filled"
                  inputSize="sm"
                  rounded="sm"
                  className="bg-muted/40 text-xs"
                />
              </div>

              <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
                {[
                  { label: "All", val: "ALL" },
                  { label: "Students", val: "STUDENT" },
                  { label: "Faculty", val: "FACULTY" },
                  { label: "Staff", val: "STAFF" },
                  { label: "Vendors", val: "VENDOR" },
                ].map((af) => (
                  <button
                    key={af.val}
                    type="button"
                    onClick={() => setAffiliationFilter(af.val)}
                    className={`py-1 px-2.5 rounded-sm text-xs font-semibold cursor-pointer transition-all shrink-0 ${
                      affiliationFilter === af.val
                        ? "bg-primary text-primary-foreground font-bold shadow-xs"
                        : "bg-muted/40 text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {af.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Users Table / List */}
            <div className="space-y-2">
              {isUsersLoading ? (
                <div className="text-center py-10 text-muted-foreground text-sm">
                  Loading campus member directory...
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="text-center py-10 text-muted-foreground text-sm">
                  No matching members found.
                </div>
              ) : (
                filteredUsers.map((u) => {
                  const isStaff = u.affiliationType === "STAFF";
                  const isUserAdmin = u.roles.some((r) => r.role.name === "admin");
                  const isUserVendor = u.roles.some((r) => r.role.name === "vendor");

                  return (
                    <div
                      key={u.id}
                      className="p-3.5 rounded-sm bg-muted/20 hover:bg-muted/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-sm bg-primary-subtle text-primary flex items-center justify-center font-bold text-sm shrink-0">
                          {u.firstName[0]}
                          {u.lastName[0]}
                        </div>

                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-foreground">
                              {u.firstName} {u.lastName}
                            </span>

                            {isUserAdmin && (
                              <Badge variant="primary" size="sm" rounded="sm">
                                Admin
                              </Badge>
                            )}

                            {isUserVendor && (
                              <Badge variant="popular" size="sm" rounded="sm">
                                Vendor
                              </Badge>
                            )}

                            <Badge
                              variant={
                                isStaff
                                  ? "discount"
                                  : u.affiliationType === "STUDENT"
                                  ? "available"
                                  : "outline"
                              }
                              size="sm"
                              rounded="sm"
                            >
                              {u.affiliationType || "Member"}
                            </Badge>
                          </div>

                          <p className="text-xs text-muted-foreground">
                            {u.email}
                            {u.studentId && ` • Student ID: ${u.studentId}`}
                            {u.employeeId && ` • Employee ID: ${u.employeeId}`}
                            {u.department && ` • ${u.department.name}`}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 justify-end">
                        {isStaff ? (
                          <span className="text-xs font-bold text-emerald-600 inline-flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" />
                            Assigned Staff ({u.employeeId})
                          </span>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            rounded="sm"
                            onClick={() => handleOpenStaffModal(u)}
                            className="text-xs font-semibold cursor-pointer"
                          >
                            Assign Staff
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* =================================================================
           TAB 3: DINING COUNTERS & STATIONS
           ================================================================= */}
        {activeTab === "stations" && (
          <div className="bg-card rounded-sm shadow-xs p-6 space-y-5">
            <div>
              <h3 className="text-base font-bold text-foreground">
                Campus Dining Counters & Kitchen Stations
              </h3>
              <p className="text-xs text-muted-foreground">
                Real-time queue depth and kitchen station status across campus.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {campusStations.map((station) => (
                <div
                  key={station.id}
                  className="p-4 rounded-sm bg-muted/20 hover:bg-muted/30 transition-colors space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-foreground text-sm">
                        {station.name}
                      </h4>
                      <p className="text-xs text-muted-foreground">
                        {station.counter} • {station.specialty}
                      </p>
                    </div>
                    <Badge variant="available" size="sm" rounded="sm">
                      {station.status}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                    <div className="p-2 rounded-sm bg-card shadow-2xs">
                      <span className="text-muted-foreground block">Active Staff:</span>
                      <span className="font-bold text-foreground">{station.activeStaff} Assigned</span>
                    </div>
                    <div className="p-2 rounded-sm bg-card shadow-2xs">
                      <span className="text-muted-foreground block">Queue Depth:</span>
                      <span className="font-bold text-primary">{station.currentQueue} Orders</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* =================================================================
         STAFF ASSIGNMENT DIALOG MODAL
         ================================================================= */}
      <Dialog open={isStaffModalOpen} onOpenChange={setIsStaffModalOpen} size="md">
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-foreground flex items-center gap-2">
              <Shield className="w-4 h-4 text-primary" />
              Assign Staff Authority
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Designate a campus member as cafeteria or counter Staff with an official Employee ID.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleConfirmStaffAssignment} className="space-y-4">
            <DialogBody className="space-y-4">
              {/* Target User Info */}
              <div className="p-3 rounded-sm bg-primary-subtle/30 space-y-1">
                <span className="text-[11px] font-bold text-primary uppercase tracking-wider block">
                  Designated Campus Member
                </span>
                {selectedUserForStaff ? (
                  <div>
                    <span className="font-bold text-foreground text-sm block">
                      {selectedUserForStaff.firstName} {selectedUserForStaff.lastName}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {selectedUserForStaff.email} • Current: {selectedUserForStaff.affiliationType || "Member"}
                    </span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-foreground">
                      Select Member:
                    </label>
                    <select
                      onChange={(e) => {
                        const found = usersList.find((u) => u.id === e.target.value);
                        if (found) setSelectedUserForStaff(found);
                      }}
                      className="w-full h-9 px-3 text-xs rounded-sm bg-card text-foreground border-none shadow-2xs cursor-pointer outline-none"
                    >
                      <option value="">-- Choose Member --</option>
                      {usersList.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.firstName} {u.lastName} ({u.email})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Staff Employee ID */}
              <Input
                label="Staff Employee ID"
                placeholder="e.g. STF-8092"
                value={staffEmployeeId}
                onChange={(e) => setStaffEmployeeId(e.target.value)}
                variant="filled"
                inputSize="md"
                rounded="sm"
                required
              />

              {/* Authority Notice */}
              <p className="text-xs text-muted-foreground leading-relaxed">
                Assigning this member as <strong>Staff</strong> grants kitchen counter and order fulfillment permissions under the CampusBite dining operations protocol.
              </p>
            </DialogBody>

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                rounded="sm"
                onClick={() => setIsStaffModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                rounded="sm"
                isLoading={isAssigningStaff}
                className="font-bold shadow-xs cursor-pointer"
              >
                Confirm Staff Assignment
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
}
