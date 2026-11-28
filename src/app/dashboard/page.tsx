"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  Plus,
  RefreshCw,
  Maximize,
  Minimize,
  Globe,
  Moon,
  Sun,
  Download,
  BarChart,
  Package,
  Layers,
  FileText,
  ChevronRight,
  ChevronLeft,
  X,
  AlertCircle,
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
  status: "In Kitchen" | "Courier Dispatched" | "Ready for Pickup" | "Delivered" | "Cancelled";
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
    status: "Delivered",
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
    status: "Open • Fast Pickups",
    activeStaff: 2,
    currentQueue: 3,
    specialty: "Artisanal Coffee & Fresh Pastries",
  },
  {
    id: "station-3",
    name: "Night Wok & Bowls",
    counter: "Counter #4",
    status: "Open • Active Kitchen",
    activeStaff: 3,
    currentQueue: 5,
    specialty: "Late-night Fried Rice & Noodles",
  },
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<SessionUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Layout states
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeNav, setActiveNav] = useState("Dashboard");
  const [selectedRange, setSelectedRange] = useState("7 Days");
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [chartView, setChartView] = useState<"bar" | "line">("bar");
  const [searchQuery, setSearchQuery] = useState("");

  // Data states
  const [orders, setOrders] = useState<OrderItem[]>(initialOrders);
  const [usersList, setUsersList] = useState<AdminUserRecord[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedUserToAssign, setSelectedUserToAssign] = useState<AdminUserRecord | null>(null);
  const [employeeIdInput, setEmployeeIdInput] = useState("");
  const [assigningLoading, setAssigningLoading] = useState(false);

  // Add Item / Product Modal
  const [addItemModalOpen, setAddItemModalOpen] = useState(false);
  const [newItemName, setNewItemName] = useState("");
  const [newItemPrice, setNewItemPrice] = useState("");
  const [newItemStation, setNewItemStation] = useState("Central Dining Hall");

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
      } finally {
        setAuthLoading(false);
      }
    }
    loadSession();
  }, []);

  // Fetch registered users
  const fetchUsers = async () => {
    setUsersLoading(true);
    try {
      const res = await fetch("/api/admin/users");
      if (res.ok) {
        const data = await res.json();
        setUsersList(data.users || []);
      }
    } catch (err) {
      console.error("Failed to fetch admin users", err);
    } finally {
      setUsersLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Fullscreen toggle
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

  // Assign staff handler
  const handleAssignStaff = async () => {
    if (!selectedUserToAssign) return;
    if (!employeeIdInput.trim()) {
      toast.error("Employee ID is required", { description: "Please enter an official staff employee ID." });
      return;
    }
    setAssigningLoading(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: selectedUserToAssign.id,
          affiliationType: "STAFF",
          employeeId: employeeIdInput.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Failed to assign staff", { description: data.error || "Something went wrong" });
        return;
      }
      toast.success("Staff Assigned!", { description: `${selectedUserToAssign.firstName} is now verified Campus Staff.` });
      setAssignModalOpen(false);
      setSelectedUserToAssign(null);
      setEmployeeIdInput("");
      fetchUsers();
    } catch (err) {
      toast.error("Network Error", { description: "Could not reach the server." });
    } finally {
      setAssigningLoading(false);
    }
  };

  // Role counts
  const roleBreakdown = useMemo(() => {
    let admins = 0;
    let vendors = 0;
    let customers = 0;

    usersList.forEach((u) => {
      const roleNames = u.roles.map((r) => r.role.name.toUpperCase());
      if (roleNames.includes("ADMIN")) {
        admins++;
      } else if (roleNames.includes("VANDOR") || roleNames.includes("VENDOR")) {
        vendors++;
      } else {
        customers++;
      }
    });

    const total = usersList.length || 583;
    if (usersList.length === 0) {
      return { admins: 1, vendors: 2, customers: 580, total: 583 };
    }
    return { admins, vendors, customers, total };
  }, [usersList]);

  // Sidebar navigation menu items matching reference
  const navMenuItems = [
    { label: "Dashboard", icon: <Layers size={18} />, active: activeNav === "Dashboard" },
    { label: "Personal", icon: <User size={18} />, hasSub: true, active: activeNav === "Personal" },
    { label: "Products", icon: <Package size={18} />, hasSub: true, active: activeNav === "Products" },
    { label: "Inventory", icon: <Sparkles size={18} />, hasSub: true, active: activeNav === "Inventory" },
    { label: "Barcode", icon: <FileText size={18} />, hasSub: true, active: activeNav === "Barcode" },
    { label: "Orders", icon: <Clock size={18} />, hasSub: true, active: activeNav === "Orders", count: orders.length },
    { label: "Vendors", icon: <Store size={18} />, hasSub: true, active: activeNav === "Vendors" },
    { label: "Blogs", icon: <FileText size={18} />, hasSub: true, active: activeNav === "Blogs" },
    { label: "Marketing", icon: <Sparkles size={18} />, hasSub: true, active: activeNav === "Marketing" },
    { label: "Forms", icon: <FileText size={18} />, hasSub: true, active: activeNav === "Forms" },
    { label: "Website Setup", icon: <Globe size={18} />, hasSub: true, active: activeNav === "Website Setup" },
    { label: "Media Manager", icon: <Package size={18} />, hasSub: true, active: activeNav === "Media Manager" },
    { label: "Support Tickets", icon: <AlertCircle size={18} />, hasSub: true, active: activeNav === "Support Tickets" },
    { label: "Configurations", icon: <Shield size={18} />, hasSub: true, active: activeNav === "Configurations" },
    { label: "Analytics", icon: <BarChart size={18} />, hasSub: false, active: activeNav === "Analytics" },
    { label: "Advanced Reports", icon: <FileText size={18} />, hasSub: true, active: activeNav === "Advanced Reports" },
  ];

  // Quick stats computed
  const totalProducts = 26;
  const totalOrdersCount = orders.length;
  const deliveredCount = orders.filter((o) => o.status === "Delivered").length;
  const cancelledCount = orders.filter((o) => o.status === "Cancelled").length;
  const awaitingPaymentCount = 2;
  const pendingVendorsCount = 0;
  const paidRevenue = "৳ 980";

  return (
    <div
      className={`w-full h-screen overflow-hidden flex ${
        isDarkMode ? "bg-[#18181b] text-[#f4f4f5]" : "bg-[#f8f9fa] text-[#1c1917]"
      }`}
    >
      {/* =========================================================================
          LEFT SIDEBAR (Borderless, elegant, matches reference)
         ========================================================================= */}
      <aside
        className={`h-full flex flex-col justify-between transition-all duration-300 select-none shrink-0 ${
          isDarkMode ? "bg-[#202024]" : "bg-white"
        } ${sidebarCollapsed ? "w-20" : "w-64"}`}
        style={{
          boxShadow: isDarkMode
            ? "4px 0 24px rgba(0,0,0,0.4)"
            : "4px 0 20px rgba(0,0,0,0.03)",
        }}
      >
        {/* Top: Logo & Toggle */}
        <div>
          <div className="h-16 flex items-center justify-between px-5">
            <Link href="/dashboard" className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#c34e31] to-[#e5732f] flex items-center justify-center text-white font-black text-lg shadow-sm shrink-0">
                CB
              </div>
              {!sidebarCollapsed && (
                <div className="flex flex-col">
                  <span className="font-extrabold tracking-tight text-lg text-[#1c1917] dark:text-white flex items-center gap-1">
                    Campus<span className="text-[#c34e31]">Bite</span>
                  </span>
                  <span className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider -mt-1">
                    Admin Portal
                  </span>
                </div>
              )}
            </Link>

            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {sidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="px-3 py-2 space-y-1 overflow-y-auto max-h-[calc(100vh-190px)] scrollbar-thin">
            {navMenuItems.map((item) => {
              const isActive = activeNav === item.label;
              return (
                <button
                  key={item.label}
                  onClick={() => setActiveNav(item.label)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 group ${
                    isActive
                      ? "bg-[#c34e31]/10 text-[#c34e31] font-bold shadow-sm"
                      : "text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/60 hover:text-[#1c1917]"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`transition-colors ${
                        isActive
                          ? "text-[#c34e31]"
                          : "text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-200"
                      }`}
                    >
                      {item.icon}
                    </span>
                    {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                  </div>

                  {!sidebarCollapsed && (
                    <div className="flex items-center gap-1.5">
                      {item.count !== undefined && (
                        <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-[#c34e31] text-white font-bold">
                          {item.count}
                        </span>
                      )}
                      {item.hasSub && (
                        <ChevronRight
                          size={13}
                          className="text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-300"
                        />
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom User Card & Sign Out button */}
        <div className="p-3">
          <div
            className={`p-3 rounded-2xl mb-2 flex items-center gap-3 transition-colors ${
              isDarkMode ? "bg-zinc-800/70" : "bg-zinc-50"
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#c34e31] to-[#e5732f] flex items-center justify-center text-white font-black text-sm uppercase shadow-sm shrink-0">
              {currentUser?.firstName ? currentUser.firstName.charAt(0) : "A"}
            </div>
            {!sidebarCollapsed && (
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                    {currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : "Campus Admin"}
                  </p>
                  <span className="px-1.5 py-0.5 rounded-md text-[9px] font-extrabold uppercase bg-amber-500 text-white">
                    Super
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400 truncate">
                  {currentUser?.email || "admin@campusbite.com"}
                </p>
              </div>
            )}
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-all shadow-sm shadow-red-600/20 active:scale-[0.98]"
          >
            <ArrowRight size={14} className="rotate-180" />
            {!sidebarCollapsed && <span>Sign out</span>}
          </button>
        </div>
      </aside>

      {/* =========================================================================
          MAIN APPLICATION AREA (Top bar + scrollable content)
         ========================================================================= */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* TOP BAR */}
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
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="text-zinc-400">Admin</span>
            <span className="text-zinc-300">›</span>
            <span className="text-[#c34e31] font-bold">{activeNav}</span>
          </div>

          {/* Search operations & Utility Actions */}
          <div className="flex items-center gap-3">
            {/* Search Input */}
            <div className="relative w-64 md:w-80">
              <Search
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search operations..."
                className={`w-full pl-9 pr-4 py-2 rounded-xl text-xs font-medium focus:outline-none transition-all ${
                  isDarkMode
                    ? "bg-zinc-800/80 text-zinc-100 placeholder-zinc-500 focus:bg-zinc-800"
                    : "bg-zinc-100/90 text-zinc-800 placeholder-zinc-400 focus:bg-zinc-100"
                }`}
              />
            </div>

            {/* + Add Food Item Primary Button */}
            <button
              onClick={() => setAddItemModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#c34e31] to-[#e5732f] hover:opacity-95 text-white text-xs font-bold transition-all shadow-sm shadow-[#c34e31]/25 active:scale-[0.98]"
            >
              <Plus size={15} />
              <span className="hidden sm:inline">Add product</span>
            </button>

            {/* Full screen toggle */}
            <button
              onClick={toggleFullscreen}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                isDarkMode
                  ? "bg-zinc-800 text-zinc-300 hover:text-white"
                  : "bg-zinc-100 text-zinc-700 hover:text-zinc-900"
              }`}
            >
              {isFullscreen ? <Minimize size={14} /> : <Maximize size={14} />}
              <span className="hidden md:inline">Full screen</span>
            </button>

            {/* Visit site link */}
            <Link
              href="/"
              target="_blank"
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                isDarkMode
                  ? "bg-zinc-800 text-zinc-300 hover:text-white"
                  : "bg-zinc-100 text-zinc-700 hover:text-zinc-900"
              }`}
            >
              <Globe size={14} className="text-[#c34e31]" />
              <span className="hidden md:inline">Visit site</span>
            </Link>

            {/* Dark Mode toggle */}
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`p-2 rounded-xl transition-all ${
                isDarkMode
                  ? "bg-zinc-800 text-amber-400 hover:bg-zinc-700"
                  : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
              }`}
              title="Toggle Theme"
            >
              {isDarkMode ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>
        </header>

        {/* DASHBOARD CONTENT BODY (Scrollable, full-width, matches reference) */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
          {/* Dashboard Header Bar: Title + Live Store pill + Date + Ranges + Refresh + Export */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                  Dashboard
                </h1>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  Live Store
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-zinc-500 font-medium mt-1">
                <Clock size={13} className="text-zinc-400" />
                <span>
                  {new Date().toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>
            </div>

            {/* Range selection pills and Action buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <div
                className={`flex items-center p-1 rounded-xl ${
                  isDarkMode ? "bg-zinc-800/80" : "bg-white shadow-sm"
                }`}
              >
                {["Today", "7 Days", "30 Days", "90 Days", "All Time"].map((range) => {
                  const isSelected = selectedRange === range;
                  return (
                    <button
                      key={range}
                      onClick={() => setSelectedRange(range)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        isSelected
                          ? "bg-white dark:bg-zinc-700 text-[#c34e31] shadow-sm"
                          : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                      }`}
                    >
                      {range}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => {
                  fetchUsers();
                  toast.success("Refreshed", { description: "Dashboard live metrics updated." });
                }}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                  isDarkMode
                    ? "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                    : "bg-white text-zinc-700 hover:bg-zinc-50 shadow-sm"
                }`}
              >
                <RefreshCw size={13} className={usersLoading ? "animate-spin" : ""} />
                <span>Refresh</span>
              </button>

              <button
                onClick={() => toast.success("Export started", { description: "Generating CSV export report..." })}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#c34e31] to-[#e5732f] text-white text-xs font-bold transition-all shadow-sm shadow-[#c34e31]/20 hover:opacity-95"
              >
                <Download size={13} />
                <span>Export</span>
              </button>
            </div>
          </div>

          {/* QUICK ACTION ROW (4 Cards) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              onClick={() => setAddItemModalOpen(true)}
              className={`p-4 rounded-2xl text-left transition-all hover:scale-[1.01] flex items-center gap-3.5 ${
                isDarkMode ? "bg-[#202024] hover:bg-zinc-800" : "bg-white hover:bg-zinc-50 shadow-sm"
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
                <Plus size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">Add Product</p>
                <p className="text-[11px] text-zinc-400">New catalog SKU</p>
              </div>
            </button>

            <button
              onClick={() => setActiveNav("Orders")}
              className={`p-4 rounded-2xl text-left transition-all hover:scale-[1.01] flex items-center gap-3.5 ${
                isDarkMode ? "bg-[#202024] hover:bg-zinc-800" : "bg-white hover:bg-zinc-50 shadow-sm"
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center font-bold">
                <Package size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">View Orders</p>
                <p className="text-[11px] text-zinc-400">2 awaiting payment</p>
              </div>
            </button>

            <button
              onClick={() => setActiveNav("Vendors")}
              className={`p-4 rounded-2xl text-left transition-all hover:scale-[1.01] flex items-center gap-3.5 ${
                isDarkMode ? "bg-[#202024] hover:bg-zinc-800" : "bg-white hover:bg-zinc-50 shadow-sm"
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold">
                <CreditCard size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">Pending Payouts</p>
                <p className="text-[11px] text-zinc-400">0 vendor requests</p>
              </div>
            </button>

            <button
              onClick={() => toast.info("Stock status", { description: "All kitchen items have normal inventory levels." })}
              className={`p-4 rounded-2xl text-left transition-all hover:scale-[1.01] flex items-center gap-3.5 ${
                isDarkMode ? "bg-[#202024] hover:bg-zinc-800" : "bg-white hover:bg-zinc-50 shadow-sm"
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
                <AlertCircle size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">Low Stock Alerts</p>
                <p className="text-[11px] text-zinc-400">0 low stock items</p>
              </div>
            </button>
          </div>

          {/* METRICS GRID (2 Rows matching reference image) */}
          {/* Row 1: Total products (26), Total orders (2), Delivered (0), Cancelled (0), Paid revenue (৳ 0) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {/* 1. Total products */}
            <div
              className={`p-4 rounded-2xl flex items-center gap-3.5 ${
                isDarkMode ? "bg-[#202024]" : "bg-white shadow-sm"
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
                <FileText size={18} />
              </div>
              <div>
                <p className="text-xl font-extrabold text-zinc-900 dark:text-white leading-none">
                  {totalProducts}
                </p>
                <p className="text-[11px] text-zinc-400 font-semibold mt-1">Total products</p>
              </div>
            </div>

            {/* 2. Total orders */}
            <div
              className={`p-4 rounded-2xl flex items-center gap-3.5 ${
                isDarkMode ? "bg-[#202024]" : "bg-white shadow-sm"
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center shrink-0">
                <Package size={18} />
              </div>
              <div>
                <p className="text-xl font-extrabold text-zinc-900 dark:text-white leading-none">
                  {totalOrdersCount}
                </p>
                <p className="text-[11px] text-zinc-400 font-semibold mt-1">Total orders</p>
              </div>
            </div>

            {/* 3. Delivered */}
            <div
              className={`p-4 rounded-2xl flex items-center gap-3.5 ${
                isDarkMode ? "bg-[#202024]" : "bg-white shadow-sm"
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                <Check size={18} />
              </div>
              <div>
                <p className="text-xl font-extrabold text-zinc-900 dark:text-white leading-none">
                  {deliveredCount}
                </p>
                <p className="text-[11px] text-zinc-400 font-semibold mt-1">Delivered</p>
              </div>
            </div>

            {/* 4. Cancelled */}
            <div
              className={`p-4 rounded-2xl flex items-center gap-3.5 ${
                isDarkMode ? "bg-[#202024]" : "bg-white shadow-sm"
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-red-500/10 text-red-600 flex items-center justify-center shrink-0">
                <X size={18} />
              </div>
              <div>
                <p className="text-xl font-extrabold text-zinc-900 dark:text-white leading-none">
                  {cancelledCount}
                </p>
                <p className="text-[11px] text-zinc-400 font-semibold mt-1">Cancelled</p>
              </div>
            </div>

            {/* 5. Paid revenue */}
            <div
              className={`p-4 rounded-2xl flex items-center gap-3.5 col-span-2 sm:col-span-1 ${
                isDarkMode ? "bg-[#202024]" : "bg-white shadow-sm"
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                <BarChart size={18} />
              </div>
              <div>
                <p className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 leading-none">
                  {paidRevenue}
                </p>
                <p className="text-[11px] text-zinc-400 font-semibold mt-1">Paid revenue</p>
              </div>
            </div>
          </div>

          {/* Row 2: Vendors (2), Total users (583), Pending vendors (0), Awaiting payment (2) */}
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Vendors */}
            <div
              className={`p-4 rounded-2xl flex items-center gap-3.5 ${
                isDarkMode ? "bg-[#202024]" : "bg-white shadow-sm"
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0">
                <Store size={18} />
              </div>
              <div>
                <p className="text-xl font-extrabold text-zinc-900 dark:text-white leading-none">
                  2
                </p>
                <p className="text-[11px] text-zinc-400 font-semibold mt-1">Vendors</p>
              </div>
            </div>

            {/* Total users */}
            <div
              className={`p-4 rounded-2xl flex items-center gap-3.5 ${
                isDarkMode ? "bg-[#202024]" : "bg-white shadow-sm"
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center shrink-0">
                <Users size={18} />
              </div>
              <div>
                <p className="text-xl font-extrabold text-zinc-900 dark:text-white leading-none">
                  {roleBreakdown.total}
                </p>
                <p className="text-[11px] text-zinc-400 font-semibold mt-1">Total users</p>
              </div>
            </div>

            {/* Pending vendors */}
            <div
              className={`p-4 rounded-2xl flex items-center gap-3.5 ${
                isDarkMode ? "bg-[#202024]" : "bg-white shadow-sm"
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
                <AlertCircle size={18} />
              </div>
              <div>
                <p className="text-xl font-extrabold text-zinc-900 dark:text-white leading-none">
                  {pendingVendorsCount}
                </p>
                <p className="text-[11px] text-zinc-400 font-semibold mt-1">Pending vendors</p>
              </div>
            </div>

            {/* Awaiting payment */}
            <div
              className={`p-4 rounded-2xl flex items-center gap-3.5 ${
                isDarkMode ? "bg-[#202024]" : "bg-white shadow-sm"
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
                <Clock size={18} />
              </div>
              <div>
                <p className="text-xl font-extrabold text-zinc-900 dark:text-white leading-none">
                  {awaitingPaymentCount}
                </p>
                <p className="text-[11px] text-zinc-400 font-semibold mt-1">Awaiting payment</p>
              </div>
            </div>
          </div>

          {/* VISUAL CHARTS ROW (Donut chart Users by Role + Weekly Orders Bar/Line chart) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Users by Role Donut Chart */}
            <div
              className={`lg:col-span-5 p-6 rounded-3xl flex flex-col justify-between ${
                isDarkMode ? "bg-[#202024]" : "bg-white shadow-sm"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users size={16} className="text-[#c34e31]" />
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Users by Role</h3>
                </div>
                <span className="text-xs font-bold text-zinc-400">
                  {roleBreakdown.total} Total
                </span>
              </div>

              {/* Donut representation */}
              <div className="my-6 flex flex-col sm:flex-row items-center justify-center gap-8">
                {/* SVG Ring */}
                <div className="relative w-40 h-40 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    {/* Background circle */}
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      className="text-zinc-100 dark:text-zinc-800"
                      strokeWidth="12"
                      stroke="currentColor"
                      fill="transparent"
                    />
                    {/* Orange arc (Customers) */}
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="#ea580c"
                      strokeWidth="12"
                      strokeDasharray="251.2"
                      strokeDashoffset="18"
                      strokeLinecap="round"
                      fill="transparent"
                    />
                    {/* Blue arc (Vendors/Admins) */}
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="#3b82f6"
                      strokeWidth="12"
                      strokeDasharray="251.2"
                      strokeDashoffset="242"
                      strokeLinecap="round"
                      fill="transparent"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-2xl font-black text-zinc-900 dark:text-white leading-none">
                      {roleBreakdown.total}
                    </span>
                    <span className="text-[10px] text-zinc-400 font-semibold mt-1">
                      Active Users
                    </span>
                  </div>
                </div>

                {/* Legend */}
                <div className="space-y-3 w-full sm:w-auto">
                  <div className="flex items-center justify-between gap-6 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span>
                      <span className="text-zinc-600 dark:text-zinc-300 font-medium">Admins</span>
                    </div>
                    <span className="font-bold text-zinc-900 dark:text-white">
                      {roleBreakdown.admins}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-6 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
                      <span className="text-zinc-600 dark:text-zinc-300 font-medium">Vendors</span>
                    </div>
                    <span className="font-bold text-zinc-900 dark:text-white">
                      {roleBreakdown.vendors}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-6 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                      <span className="text-zinc-600 dark:text-zinc-300 font-medium">Customers</span>
                    </div>
                    <span className="font-bold text-zinc-900 dark:text-white">
                      {roleBreakdown.customers}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 text-center">
                <button
                  onClick={() => setActiveNav("Personal")}
                  className="text-xs font-bold text-[#c34e31] hover:underline"
                >
                  Manage Users & Roles →
                </button>
              </div>
            </div>

            {/* Weekly Orders Summary Chart */}
            <div
              className={`lg:col-span-7 p-6 rounded-3xl flex flex-col justify-between ${
                isDarkMode ? "bg-[#202024]" : "bg-white shadow-sm"
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <BarChart size={16} className="text-[#c34e31]" />
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                      Weekly Orders Summary
                    </h3>
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Orders: <strong className="text-zinc-700 dark:text-zinc-300">1</strong> •
                    Revenue: <strong className="text-zinc-700 dark:text-zinc-300">৳ 980</strong>
                  </p>
                </div>

                {/* Bar / Line toggle */}
                <div
                  className={`flex items-center p-0.5 rounded-xl ${
                    isDarkMode ? "bg-zinc-800" : "bg-zinc-100"
                  }`}
                >
                  <button
                    onClick={() => setChartView("bar")}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                      chartView === "bar"
                        ? "bg-white dark:bg-zinc-700 text-[#c34e31] shadow-sm"
                        : "text-zinc-400"
                    }`}
                  >
                    Bar
                  </button>
                  <button
                    onClick={() => setChartView("line")}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                      chartView === "line"
                        ? "bg-white dark:bg-zinc-700 text-[#c34e31] shadow-sm"
                        : "text-zinc-400"
                    }`}
                  >
                    Line
                  </button>
                </div>
              </div>

              {/* Bar visualization */}
              <div className="my-6 h-48 flex items-end justify-between gap-3 px-4">
                {[
                  { day: "Sun", height: "8%", count: 0 },
                  { day: "Mon", height: "12%", count: 0 },
                  { day: "Tue", height: "6%", count: 0 },
                  { day: "Wed", height: "10%", count: 0 },
                  { day: "Thu", height: "14%", count: 0 },
                  { day: "Fri", height: "10%", count: 0 },
                  { day: "Sat", height: "85%", count: 1, active: true },
                ].map((col) => (
                  <div key={col.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                    <div className="w-full max-w-[42px] h-full flex items-end justify-center">
                      <div
                        style={{ height: col.height }}
                        className={`w-full rounded-t-xl transition-all duration-300 ${
                          col.active
                            ? "bg-gradient-to-t from-[#c34e31] to-[#e5732f] shadow-sm shadow-[#c34e31]/30"
                            : isDarkMode
                            ? "bg-zinc-800 group-hover:bg-zinc-700"
                            : "bg-zinc-100 group-hover:bg-zinc-200"
                        }`}
                      ></div>
                    </div>
                    <span className="text-[11px] font-semibold text-zinc-400">{col.day}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-400">
                <span>Peak hour: 1:30 PM (Lunch Rush)</span>
                <span className="text-emerald-500 font-bold">+18.4% vs last week</span>
              </div>
            </div>
          </div>

          {/* RECENT ORDERS & USER ROLES TABLES (Accessible inside dashboard) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Orders Feed */}
            <div
              className={`lg:col-span-7 p-6 rounded-3xl ${
                isDarkMode ? "bg-[#202024]" : "bg-white shadow-sm"
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                    Live Kitchen Orders & Delivery Queue
                  </h3>
                  <p className="text-xs text-zinc-400">Real-time status updates</p>
                </div>
                <Badge variant="outline" className="border-0 bg-[#c34e31]/10 text-[#c34e31] font-bold">
                  {orders.length} Active Orders
                </Badge>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-zinc-400 border-b border-zinc-100 dark:border-zinc-800">
                      <th className="pb-3 font-semibold">Order ID</th>
                      <th className="pb-3 font-semibold">Customer & Item</th>
                      <th className="pb-3 font-semibold">Amount</th>
                      <th className="pb-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
                    {orders.map((order) => (
                      <tr key={order.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30">
                        <td className="py-3 font-bold text-[#c34e31]">{order.id}</td>
                        <td className="py-3">
                          <p className="font-bold text-zinc-900 dark:text-white">{order.customer}</p>
                          <p className="text-[11px] text-zinc-400 truncate max-w-xs">{order.item}</p>
                        </td>
                        <td className="py-3 font-bold text-zinc-900 dark:text-white">{order.amount}</td>
                        <td className="py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              order.status === "Delivered"
                                ? "bg-emerald-500/10 text-emerald-600"
                                : order.status === "Ready for Pickup"
                                ? "bg-blue-500/10 text-blue-600"
                                : "bg-amber-500/10 text-amber-600"
                            }`}
                          >
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Users & Staff Affiliation Panel */}
            <div
              className={`lg:col-span-5 p-6 rounded-3xl ${
                isDarkMode ? "bg-[#202024]" : "bg-white shadow-sm"
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                    Campus Users & Staff
                  </h3>
                  <p className="text-xs text-zinc-400">Staff assignment by Admin</p>
                </div>
                <button
                  onClick={fetchUsers}
                  className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                  title="Refresh users"
                >
                  <RefreshCw size={14} className={usersLoading ? "animate-spin" : ""} />
                </button>
              </div>

              <div className="space-y-3 max-h-72 overflow-y-auto pr-1 scrollbar-thin">
                {usersList.length === 0 ? (
                  <div className="text-center py-8 text-zinc-400 text-xs">
                    Loading campus members...
                  </div>
                ) : (
                  usersList.slice(0, 5).map((user) => {
                    const isStaff = user.affiliationType === "STAFF";
                    return (
                      <div
                        key={user.id}
                        className={`p-3 rounded-2xl flex items-center justify-between gap-3 ${
                          isDarkMode ? "bg-zinc-800/50" : "bg-zinc-50"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                              {user.firstName} {user.lastName}
                            </p>
                            <span
                              className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold ${
                                isStaff
                                  ? "bg-purple-500/10 text-purple-600"
                                  : user.affiliationType === "FACULTY"
                                  ? "bg-blue-500/10 text-blue-600"
                                  : "bg-emerald-500/10 text-emerald-600"
                              }`}
                            >
                              {user.affiliationType || "STUDENT"}
                            </span>
                          </div>
                          <p className="text-[11px] text-zinc-400 truncate">{user.email}</p>
                          {user.employeeId && (
                            <p className="text-[10px] text-zinc-500 font-mono">
                              Emp ID: {user.employeeId}
                            </p>
                          )}
                        </div>

                        {!isStaff && (
                          <button
                            onClick={() => {
                              setSelectedUserToAssign(user);
                              setEmployeeIdInput("");
                              setAssignModalOpen(true);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#c34e31]/10 text-[#c34e31] hover:bg-[#c34e31] hover:text-white text-[11px] font-bold transition-all shrink-0"
                          >
                            Assign Staff
                          </button>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* =========================================================================
          MODAL: ASSIGN STAFF ACCOUNT
         ========================================================================= */}
      <Dialog open={assignModalOpen} onOpenChange={setAssignModalOpen}>
        <DialogContent className="max-w-md bg-white dark:bg-[#202024] p-6 rounded-3xl border-0 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-zinc-900 dark:text-white">
              Assign Campus Staff Account
            </DialogTitle>
            <DialogDescription className="text-xs text-zinc-500">
              Per campus policy, staff accounts cannot be self-registered and must be assigned by an Admin or Vendor.
            </DialogDescription>
          </DialogHeader>

          <DialogBody className="space-y-4 py-4">
            {selectedUserToAssign && (
              <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800 text-xs space-y-1">
                <p className="font-bold text-zinc-900 dark:text-white">
                  {selectedUserToAssign.firstName} {selectedUserToAssign.lastName}
                </p>
                <p className="text-zinc-500">{selectedUserToAssign.email}</p>
                <p className="text-[11px] text-zinc-400">
                  Current Affiliation: <strong>{selectedUserToAssign.affiliationType || "STUDENT"}</strong>
                </p>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Staff Employee ID <span className="text-[#c34e31]">*</span>
              </label>
              <Input
                placeholder="e.g. EMP-9921"
                value={employeeIdInput}
                onChange={(e) => setEmployeeIdInput(e.target.value)}
                className="bg-zinc-50 dark:bg-zinc-800 text-xs"
              />
            </div>
          </DialogBody>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setAssignModalOpen(false)}
              className="text-xs font-bold"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAssignStaff}
              isLoading={assigningLoading}
              className="bg-gradient-to-r from-[#c34e31] to-[#e5732f] text-white text-xs font-bold"
            >
              Confirm Staff Assignment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* =========================================================================
          MODAL: ADD FOOD PRODUCT
         ========================================================================= */}
      <Dialog open={addItemModalOpen} onOpenChange={setAddItemModalOpen}>
        <DialogContent className="max-w-md bg-white dark:bg-[#202024] p-6 rounded-3xl border-0 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-zinc-900 dark:text-white">
              Add New Food Product SKU
            </DialogTitle>
            <DialogDescription className="text-xs text-zinc-500">
              Create a new item in your campus culinary catalog.
            </DialogDescription>
          </DialogHeader>

          <DialogBody className="space-y-4 py-4">
            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Item Name <span className="text-[#c34e31]">*</span>
              </label>
              <Input
                placeholder="e.g. Spicy Chicken Wok Box"
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                className="bg-zinc-50 dark:bg-zinc-800 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                  Price (৳) <span className="text-[#c34e31]">*</span>
                </label>
                <Input
                  placeholder="e.g. 150"
                  value={newItemPrice}
                  onChange={(e) => setNewItemPrice(e.target.value)}
                  className="bg-zinc-50 dark:bg-zinc-800 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                  Dining Station
                </label>
                <select
                  value={newItemStation}
                  onChange={(e) => setNewItemStation(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-xs font-medium bg-zinc-50 dark:bg-zinc-800 border-0 focus:outline-none"
                >
                  <option value="Central Dining Hall">Central Dining Hall</option>
                  <option value="Campus Cafe Kiosk">Campus Cafe Kiosk</option>
                  <option value="Night Wok & Bowls">Night Wok & Bowls</option>
                </select>
              </div>
            </div>
          </DialogBody>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setAddItemModalOpen(false)}
              className="text-xs font-bold"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!newItemName.trim() || !newItemPrice.trim()) {
                  toast.error("Missing fields", { description: "Please enter item name and price." });
                  return;
                }
                toast.success("Product Created", { description: `${newItemName} added to ${newItemStation}.` });
                setAddItemModalOpen(false);
                setNewItemName("");
                setNewItemPrice("");
              }}
              className="bg-gradient-to-r from-[#c34e31] to-[#e5732f] text-white text-xs font-bold"
            >
              Add Product
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
