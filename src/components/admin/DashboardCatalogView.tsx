"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Package,
  Search,
  Plus,
  Flame,
  Clock,
  Star,
  Store,
  Check,
  Edit,
  Trash2,
  X,
  Upload,
  Layers,
  Filter,
  Download,
  AlertTriangle,
  Sparkles,
} from "@/lib/icons";
import { toast } from "@/components/ui";
import { cn } from "@/lib/utils";

interface CatalogViewProps {
  catalogFilter?: string; // "catalog-categories" | "catalog-meals" | "top-meals" | "catalog"
}

export function DashboardCatalogView({
  catalogFilter = "catalog-meals",
}: CatalogViewProps) {
  // Determine subview: "categories" | "meals" | "top-meals"
  const [activeSubView, setActiveSubView] = useState<"meals" | "categories" | "top-meals">(
    catalogFilter === "catalog-categories"
      ? "categories"
      : catalogFilter === "top-meals"
      ? "top-meals"
      : "meals"
  );

  useEffect(() => {
    if (catalogFilter === "catalog-categories") {
      setActiveSubView("categories");
    } else if (catalogFilter === "top-meals") {
      setActiveSubView("top-meals");
    } else {
      setActiveSubView("meals");
    }
  }, [catalogFilter]);

  // Shared Data
  const [meals, setMeals] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCatFilter, setSelectedCatFilter] = useState("ALL");
  const [selectedStationFilter, setSelectedStationFilter] = useState("ALL");

  // Meal Modal states
  const [isMealModalOpen, setIsMealModalOpen] = useState(false);
  const [editingMeal, setEditingMeal] = useState<any | null>(null);
  const [uploadingMealImage, setUploadingMealImage] = useState(false);
  const mealFileInputRef = useRef<HTMLInputElement | null>(null);

  const [mealFormData, setMealFormData] = useState({
    name: "",
    price: "",
    originalPrice: "",
    prepTime: "10-15 min",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=600&auto=format&fit=crop",
    badge: "",
    isSpicy: false,
    isTopMeal: false,
    categoryId: "",
    restaurantId: "",
  });

  // Category Modal states
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any | null>(null);
  const [uploadingCatImage, setUploadingCatImage] = useState(false);
  const catFileInputRef = useRef<HTMLInputElement | null>(null);

  const [catFormData, setCatFormData] = useState({
    name: "",
    description: "",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=400&auto=format&fit=crop",
    tag: "",
  });

  // Delete Confirmation Modal states
  const [deleteTarget, setDeleteTarget] = useState<{
    type: "meal" | "category";
    id: string;
    name: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Load all necessary catalog data
  const loadData = async () => {
    try {
      setLoading(true);
      const [mealsRes, vendorsRes, catsRes] = await Promise.all([
        fetch("/api/admin/meals"),
        fetch("/api/admin/vendors"),
        fetch("/api/admin/categories"),
      ]);

      if (mealsRes.ok) {
        const mData = await mealsRes.json();
        if (mData?.meals) setMeals(mData.meals);
      }

      if (vendorsRes.ok) {
        const vData = await vendorsRes.json();
        if (vData?.restaurants) setRestaurants(vData.restaurants);
      }

      if (catsRes.ok) {
        const cData = await catsRes.json();
        if (cData?.categories) setCategories(cData.categories);
      }
    } catch (err) {
      console.error("Error loading catalog data:", err);
      toast.error("Failed to load catalog data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Meal Image Upload Handler
  const handleMealImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const data = new FormData();
    data.append("file", file);

    try {
      setUploadingMealImage(true);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: data,
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result?.error || "Upload failed");

      setMealFormData((prev) => ({ ...prev, image: result.url }));
      toast.success("Meal image uploaded successfully");
    } catch (err: any) {
      toast.error(err.message || "Failed to upload image");
    } finally {
      setUploadingMealImage(false);
    }
  };

  // Category Image Upload Handler
  const handleCatImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const data = new FormData();
    data.append("file", file);

    try {
      setUploadingCatImage(true);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: data,
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result?.error || "Upload failed");

      setCatFormData((prev) => ({ ...prev, image: result.url }));
      toast.success("Category icon/cover uploaded");
    } catch (err: any) {
      toast.error(err.message || "Failed to upload image");
    } finally {
      setUploadingCatImage(false);
    }
  };

  // Meal Handlers
  const handleOpenAddMeal = () => {
    setEditingMeal(null);
    setMealFormData({
      name: "",
      price: "",
      originalPrice: "",
      prepTime: "10-15 min",
      image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=600&auto=format&fit=crop",
      badge: "",
      isSpicy: false,
      isTopMeal: activeSubView === "top-meals",
      categoryId: categories[0]?.id || "",
      restaurantId: restaurants[0]?.id || "",
    });
    setIsMealModalOpen(true);
  };

  const handleOpenEditMeal = (meal: any) => {
    setEditingMeal(meal);
    setMealFormData({
      name: meal.name,
      price: meal.price.toString(),
      originalPrice: meal.originalPrice ? meal.originalPrice.toString() : "",
      prepTime: meal.prepTime || "10-15 min",
      image: meal.image,
      badge: meal.badge || "",
      isSpicy: !!meal.isSpicy,
      isTopMeal: !!meal.isTopMeal,
      categoryId: meal.categoryId,
      restaurantId: meal.restaurantId,
    });
    setIsMealModalOpen(true);
  };

  const handleSaveMeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mealFormData.name || !mealFormData.price || !mealFormData.categoryId || !mealFormData.restaurantId) {
      toast.error("Please fill in dish name, price, category, and station");
      return;
    }

    try {
      if (editingMeal) {
        const res = await fetch("/api/admin/meals", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editingMeal.id, ...mealFormData }),
        });
        const d = await res.json();
        if (!res.ok) throw new Error(d?.error || "Failed to update dish");
        toast.success("Dish updated successfully");
      } else {
        const res = await fetch("/api/admin/meals", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(mealFormData),
        });
        const d = await res.json();
        if (!res.ok) throw new Error(d?.error || "Failed to create dish");
        toast.success("New dish added to menu");
      }
      setIsMealModalOpen(false);
      loadData();
    } catch (err: any) {
      toast.error(err.message || "Error saving dish");
    }
  };

  // Category Handlers
  const handleOpenAddCategory = () => {
    setEditingCategory(null);
    setCatFormData({
      name: "",
      description: "",
      image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=400&auto=format&fit=crop",
      tag: "",
    });
    setIsCatModalOpen(true);
  };

  const handleOpenEditCategory = (cat: any) => {
    setEditingCategory(cat);
    setCatFormData({
      name: cat.name,
      description: cat.description || "",
      image: cat.image || "",
      tag: cat.tag || "",
    });
    setIsCatModalOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catFormData.name.trim()) {
      toast.error("Category name is required");
      return;
    }

    try {
      if (editingCategory) {
        const res = await fetch("/api/admin/categories", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editingCategory.id, ...catFormData }),
        });
        const d = await res.json();
        if (!res.ok) throw new Error(d?.error || "Failed to update category");
        toast.success("Category updated successfully");
      } else {
        const res = await fetch("/api/admin/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(catFormData),
        });
        const d = await res.json();
        if (!res.ok) throw new Error(d?.error || "Failed to create category");
        toast.success("New category created successfully");
      }
      setIsCatModalOpen(false);
      loadData();
    } catch (err: any) {
      toast.error(err.message || "Error saving category");
    }
  };

  // Toggle Top Meal Fast Action
  const handleToggleTopMeal = async (meal: any) => {
    try {
      const res = await fetch("/api/admin/meals", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: meal.id, isTopMeal: !meal.isTopMeal }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      setMeals((prev) =>
        prev.map((m) => (m.id === meal.id ? { ...m, isTopMeal: !m.isTopMeal } : m))
      );
      toast.success(
        !meal.isTopMeal ? "Featured in Top Meals specials" : "Removed from Top Meals"
      );
    } catch (err: any) {
      toast.error(err.message || "Failed to update top meal status");
    }
  };

  // Unified Delete Action
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);

    try {
      if (deleteTarget.type === "meal") {
        const res = await fetch(`/api/admin/meals?id=${deleteTarget.id}`, {
          method: "DELETE",
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Failed to delete meal");
        toast.success("Meal item deleted successfully");
        setMeals((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      } else {
        const res = await fetch(`/api/admin/categories?id=${deleteTarget.id}`, {
          method: "DELETE",
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Failed to delete category");
        toast.success("Category deleted successfully");
        setCategories((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      }
      setDeleteTarget(null);
    } catch (err: any) {
      toast.error(err.message || "Failed to delete item");
    } finally {
      setIsDeleting(false);
    }
  };

  // CSV Export for Menu Items
  const handleExportCSV = () => {
    if (activeSubView === "categories") {
      const headers = ["ID", "Name", "Slug", "Meals Count", "Tag", "Description"];
      const rows = categories.map((c) => [
        c.id,
        `"${c.name}"`,
        c.slug,
        c._count?.meals || 0,
        `"${c.tag || ""}"`,
        `"${(c.description || "").replace(/"/g, '""')}"`,
      ]);
      const csvContent =
        "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `campus_categories_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("Categories exported to CSV");
      return;
    }

    const headers = [
      "ID",
      "Dish Name",
      "Price (BDT)",
      "Original Price",
      "Prep Time",
      "Category",
      "Station / Eatery",
      "Is Top Meal",
      "Is Spicy",
      "Rating",
    ];
    const targetMeals = activeSubView === "top-meals" ? meals.filter((m) => m.isTopMeal) : meals;
    const rows = targetMeals.map((m) => [
      m.id,
      `"${m.name}"`,
      m.price,
      m.originalPrice || "",
      `"${m.prepTime || ""}"`,
      `"${m.category?.name || ""}"`,
      `"${m.restaurant?.name || ""}"`,
      m.isTopMeal ? "Yes" : "No",
      m.isSpicy ? "Yes" : "No",
      m.rating || 4.8,
    ]);
    const csvContent =
      "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `campus_meals_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Meals exported to CSV");
  };

  // Filtered Meals
  const filteredMeals = meals.filter((m) => {
    const matchesSearch =
      searchQuery.trim() === "" ||
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.restaurant?.name && m.restaurant.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (m.category?.name && m.category.name.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesTopOnly = activeSubView === "top-meals" ? m.isTopMeal : true;
    const matchesCategory =
      selectedCatFilter === "ALL" || m.categoryId === selectedCatFilter;
    const matchesStation =
      selectedStationFilter === "ALL" || m.restaurantId === selectedStationFilter;

    return matchesSearch && matchesTopOnly && matchesCategory && matchesStation;
  });

  // Filtered Categories
  const filteredCategories = categories.filter((c) => {
    return (
      searchQuery.trim() === "" ||
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.description && c.description.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  });

  return (
    <div className="space-y-6">
      {/* 1. Header with Tab Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
              Food & Beverage Catalog
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-black">
              {activeSubView === "categories"
                ? `${categories.length} Categories`
                : activeSubView === "top-meals"
                ? `${meals.filter((m) => m.isTopMeal).length} Top Specials`
                : `${meals.length} Menu Items`}
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage food categories, menu dishes, prices, preparation time, and featured daily campus specials.
          </p>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-muted/60 rounded-sm border border-border/40 shrink-0">
          <button
            type="button"
            onClick={() => setActiveSubView("meals")}
            className={cn(
              "px-3 py-1.5 rounded-sm text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5",
              activeSubView === "meals"
                ? "bg-white text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Package size={15} />
            <span>Meals & Items</span>
            <span className="text-xs px-1.5 py-0.2 rounded-full bg-muted font-normal">
              {meals.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubView("categories")}
            className={cn(
              "px-3 py-1.5 rounded-sm text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5",
              activeSubView === "categories"
                ? "bg-white text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Layers size={15} />
            <span>Categories</span>
            <span className="text-xs px-1.5 py-0.2 rounded-full bg-muted font-normal">
              {categories.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubView("top-meals")}
            className={cn(
              "px-3 py-1.5 rounded-sm text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5",
              activeSubView === "top-meals"
                ? "bg-white text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Sparkles size={15} className="text-amber-500" />
            <span>Top Meals</span>
            <span className="text-xs px-1.5 py-0.2 rounded-full bg-amber-500/10 text-amber-600 font-semibold">
              {meals.filter((m) => m.isTopMeal).length}
            </span>
          </button>
        </div>
      </div>

      {/* 2. Top Control Toolbar: Search, Filters, Export & Add Action */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-3.5 bg-card rounded-sm border border-border/40 shadow-xs">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          {/* Search Input */}
          <div className="relative min-w-[220px] max-w-sm flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                activeSubView === "categories"
                  ? "Search category name or description..."
                  : "Search dish, station, or category..."
              }
              className="w-full pl-9 pr-3 py-2 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30 transition-all font-medium"
            />
          </div>

          {/* Category Filter Dropdown (Meals & Top Meals only) */}
          {activeSubView !== "categories" && (
            <div className="flex items-center gap-2">
              <select
                value={selectedCatFilter}
                onChange={(e) => setSelectedCatFilter(e.target.value)}
                className="px-3 py-2 rounded-sm bg-muted/40 text-sm font-medium text-foreground border border-border/40 outline-none cursor-pointer"
              >
                <option value="ALL">All Categories ({categories.length})</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <select
                value={selectedStationFilter}
                onChange={(e) => setSelectedStationFilter(e.target.value)}
                className="px-3 py-2 rounded-sm bg-muted/40 text-sm font-medium text-foreground border border-border/40 outline-none cursor-pointer"
              >
                <option value="ALL">All Kitchen Stations ({restaurants.length})</option>
                {restaurants.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Action Buttons: Export & Add */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-sm bg-muted hover:bg-muted/80 text-foreground text-sm font-semibold border border-border/40 transition-all flex items-center gap-2 cursor-pointer shadow-2xs"
          >
            <Download size={15} />
            <span>Export CSV</span>
          </button>

          {activeSubView === "categories" ? (
            <button
              type="button"
              onClick={handleOpenAddCategory}
              className="px-4 py-2 rounded-sm bg-[#c34e31] hover:bg-[#a83c22] text-white text-sm font-bold transition-all shadow-xs flex items-center gap-2 border-0 cursor-pointer"
            >
              <Plus size={16} />
              <span>Add Category</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleOpenAddMeal}
              className="px-4 py-2 rounded-sm bg-[#c34e31] hover:bg-[#a83c22] text-white text-sm font-bold transition-all shadow-xs flex items-center gap-2 border-0 cursor-pointer"
            >
              <Plus size={16} />
              <span>Add Dish / Item</span>
            </button>
          )}
        </div>
      </div>

      {/* 3. Main Data Content (Loading / Empty / Cards Grid) */}
      {loading ? (
        <div className="py-24 text-center text-sm font-medium text-muted-foreground bg-card rounded-sm border border-border/40">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          Loading catalog items...
        </div>
      ) : activeSubView === "categories" ? (
        /* CATEGORIES SUBVIEW */
        filteredCategories.length === 0 ? (
          <div className="py-20 text-center bg-card rounded-sm border border-border/40 p-6">
            <Layers className="w-12 h-12 text-muted-foreground/40 mx-auto mb-3" />
            <h3 className="text-base font-bold text-foreground">No Categories Found</h3>
            <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">
              {searchQuery
                ? `No categories match "${searchQuery}".`
                : "Create your first food category to organize dining items."}
            </p>
            <button
              type="button"
              onClick={handleOpenAddCategory}
              className="mt-4 px-4 py-2 rounded-sm bg-[#c34e31] text-white text-sm font-bold inline-flex items-center gap-2"
            >
              <Plus size={16} />
              <span>Add New Category</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredCategories.map((c) => (
              <div
                key={c.id}
                className="flex flex-col rounded-sm bg-card overflow-hidden border border-border/40 shadow-xs hover:border-primary/40 transition-all group"
              >
                <div className="relative w-full h-36 overflow-hidden bg-muted">
                  <img
                    src={c.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=400&auto=format&fit=crop"}
                    alt={c.name}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=400&auto=format&fit=crop";
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {c.tag && (
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-sm text-xs font-bold bg-[#c34e31] text-white shadow-xs">
                      {c.tag}
                    </span>
                  )}
                  <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-sm text-xs font-bold bg-black/70 text-white backdrop-blur-xs">
                    {c._count?.meals || 0} Dishes
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h3 className="text-base font-bold text-foreground line-clamp-1">
                      {c.name}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {c.description || "Campus dining category."}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-border/40 flex items-center justify-between">
                    <span className="text-xs font-semibold text-muted-foreground font-mono">
                      /{c.slug}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenEditCategory(c)}
                        title="Edit Category"
                        className="p-1.5 rounded-sm bg-muted/60 hover:bg-muted text-foreground transition-colors border-0 cursor-pointer"
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteTarget({ type: "category", id: c.id, name: c.name })
                        }
                        title="Delete Category"
                        className="p-1.5 rounded-sm bg-muted/60 hover:bg-red-500/15 hover:text-red-600 text-muted-foreground transition-colors border-0 cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        /* MEALS & TOP MEALS SUBVIEWS */
        filteredMeals.length === 0 ? (
          <div className="py-20 text-center bg-card rounded-sm border border-border/40 p-6">
            <Package className="w-12 h-12 text-muted-foreground/40 mx-auto mb-3" />
            <h3 className="text-base font-bold text-foreground">No Dishes Found</h3>
            <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">
              {searchQuery
                ? `No dishes match "${searchQuery}".`
                : activeSubView === "top-meals"
                ? "No items are currently marked as Top Specials. Check 'Feature in Top Meals' on any dish to spotlight it."
                : "Add dishes to menu to make them available for students to order."}
            </p>
            <button
              type="button"
              onClick={handleOpenAddMeal}
              className="mt-4 px-4 py-2 rounded-sm bg-[#c34e31] text-white text-sm font-bold inline-flex items-center gap-2"
            >
              <Plus size={16} />
              <span>Add New Dish</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredMeals.map((m) => (
              <div
                key={m.id}
                className="flex flex-col rounded-sm bg-card overflow-hidden border border-border/40 shadow-xs hover:border-primary/40 transition-all group"
              >
                <div className="relative w-full h-44 overflow-hidden bg-muted">
                  <img
                    src={m.image}
                    alt={m.name}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=600&auto=format&fit=crop";
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {m.badge && (
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-sm text-xs font-bold bg-[#c34e31] text-white shadow-xs">
                      {m.badge}
                    </span>
                  )}
                  {m.isSpicy && (
                    <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-sm text-xs font-bold bg-red-600 text-white shadow-xs flex items-center gap-1">
                      <Flame size={12} /> Spicy
                    </span>
                  )}
                  {m.isTopMeal && (
                    <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-sm text-xs font-bold bg-amber-500 text-slate-950 shadow-xs flex items-center gap-1 font-sans">
                      <Star size={12} className="fill-slate-950" /> Top Special
                    </span>
                  )}
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center gap-1 text-xs font-semibold text-muted-foreground mb-1">
                      <Store size={13} className="text-[#c34e31] shrink-0" />
                      <span className="truncate">{m.restaurant?.name || "Campus Kitchen"}</span>
                    </div>

                    <h3 className="text-base font-bold text-foreground line-clamp-1">
                      {m.name}
                    </h3>

                    <div className="text-xs text-muted-foreground mt-1 flex items-center gap-2">
                      <span className="font-medium text-foreground/80">{m.category?.name}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock size={11} /> {m.prepTime}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-border/40 flex items-center justify-between">
                    <div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-lg font-black text-foreground">৳{m.price}</span>
                        {m.originalPrice && (
                          <span className="text-xs text-muted-foreground line-through">
                            ৳{m.originalPrice}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleToggleTopMeal(m)}
                        title={m.isTopMeal ? "Remove from Top Meals" : "Feature in Top Meals"}
                        className={cn(
                          "p-1.5 rounded-sm transition-colors border-0 cursor-pointer",
                          m.isTopMeal
                            ? "bg-amber-500/20 text-amber-600 hover:bg-amber-500/30"
                            : "bg-muted/60 hover:bg-muted text-muted-foreground"
                        )}
                      >
                        <Sparkles size={14} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenEditMeal(m)}
                        title="Edit Dish"
                        className="p-1.5 rounded-sm bg-muted/60 hover:bg-muted text-foreground transition-colors border-0 cursor-pointer"
                      >
                        <Edit size={14} />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setDeleteTarget({ type: "meal", id: m.id, name: m.name })
                        }
                        title="Delete Dish"
                        className="p-1.5 rounded-sm bg-muted/60 hover:bg-red-500/15 hover:text-red-600 text-muted-foreground transition-colors border-0 cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* 4. MODAL: Add / Edit Meal */}
      {isMealModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card w-full max-w-xl rounded-sm p-6 sm:p-7 shadow-xl border border-border/40 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-black text-foreground">
                  {editingMeal ? "Edit Food Item" : "Register New Food Item"}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Configure dish pricing, kitchen station assignment, and tags.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsMealModalOpen(false)}
                className="w-7 h-7 rounded-full bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center transition-colors cursor-pointer border-0"
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleSaveMeal} className="space-y-4">
              {/* Photo Upload with Preview */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1.5">
                  Dish Photo (Cloudflare R2)
                </label>
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-sm bg-muted border border-border/40 overflow-hidden shrink-0 relative">
                    <img
                      src={mealFormData.image}
                      alt="Preview"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=600&auto=format&fit=crop";
                      }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 space-y-1.5">
                    <input
                      type="file"
                      ref={mealFileInputRef}
                      onChange={handleMealImageUpload}
                      accept="image/*"
                      className="hidden"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => mealFileInputRef.current?.click()}
                        disabled={uploadingMealImage}
                        className="px-3 py-1.5 rounded-sm bg-muted hover:bg-muted/80 text-foreground text-sm font-medium border border-border/40 transition-colors cursor-pointer flex items-center gap-1.5"
                      >
                        <Upload size={14} />
                        <span>{uploadingMealImage ? "Uploading..." : "Upload Image"}</span>
                      </button>
                      <span className="text-xs text-muted-foreground">JPG, PNG up to 10MB</span>
                    </div>
                    <input
                      type="text"
                      value={mealFormData.image}
                      onChange={(e) => setMealFormData({ ...mealFormData, image: e.target.value })}
                      placeholder="Image URL or upload a file"
                      className="w-full px-3 py-1.5 rounded-sm bg-muted/40 text-xs text-foreground outline-none border border-border/40"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-1.5">
                  Dish Name *
                </label>
                <input
                  type="text"
                  required
                  value={mealFormData.name}
                  onChange={(e) => setMealFormData({ ...mealFormData, name: e.target.value })}
                  placeholder="e.g. Smashed Beef Burger"
                  className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30 font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">
                    Price (৳) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={mealFormData.price}
                    onChange={(e) => setMealFormData({ ...mealFormData, price: e.target.value })}
                    placeholder="180"
                    className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">
                    Original Price (Optional)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={mealFormData.originalPrice}
                    onChange={(e) => setMealFormData({ ...mealFormData, originalPrice: e.target.value })}
                    placeholder="220"
                    className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">
                    Category *
                  </label>
                  <select
                    value={mealFormData.categoryId}
                    onChange={(e) => setMealFormData({ ...mealFormData, categoryId: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 text-base font-medium text-foreground outline-none border border-border/40 cursor-pointer"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">
                    Kitchen / Station *
                  </label>
                  <select
                    value={mealFormData.restaurantId}
                    onChange={(e) => setMealFormData({ ...mealFormData, restaurantId: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 text-base font-medium text-foreground outline-none border border-border/40 cursor-pointer"
                  >
                    {restaurants.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">
                    Prep Turnaround
                  </label>
                  <input
                    type="text"
                    value={mealFormData.prepTime}
                    onChange={(e) => setMealFormData({ ...mealFormData, prepTime: e.target.value })}
                    placeholder="10-15 min"
                    className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 text-base text-foreground outline-none border border-border/40 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">
                    Promo Badge
                  </label>
                  <input
                    type="text"
                    value={mealFormData.badge}
                    onChange={(e) => setMealFormData({ ...mealFormData, badge: e.target.value })}
                    placeholder="Bestseller / Hot"
                    className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 text-base text-foreground outline-none border border-border/40 font-medium"
                  />
                </div>
              </div>

              <div className="flex items-center gap-6 pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold text-foreground">
                  <input
                    type="checkbox"
                    checked={mealFormData.isSpicy}
                    onChange={(e) => setMealFormData({ ...mealFormData, isSpicy: e.target.checked })}
                    className="w-4 h-4 rounded-sm text-primary focus:ring-primary"
                  />
                  <span>Spicy Dish</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold text-foreground">
                  <input
                    type="checkbox"
                    checked={mealFormData.isTopMeal}
                    onChange={(e) => setMealFormData({ ...mealFormData, isTopMeal: e.target.checked })}
                    className="w-4 h-4 rounded-sm text-primary focus:ring-primary"
                  />
                  <span>Feature in Top Meals</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border/40">
                <button
                  type="button"
                  onClick={() => setIsMealModalOpen(false)}
                  className="px-4 py-2 rounded-sm bg-muted hover:bg-muted/80 text-foreground text-sm font-bold transition-all border-0 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-sm bg-[#c34e31] hover:bg-[#a83c22] text-white text-sm font-bold transition-all shadow-xs border-0 cursor-pointer"
                >
                  {editingMeal ? "Update Meal" : "Create Meal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. MODAL: Add / Edit Category */}
      {isCatModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card w-full max-w-lg rounded-sm p-6 sm:p-7 shadow-xl border border-border/40 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-black text-foreground">
                  {editingCategory ? "Edit Food Category" : "Add Food Category"}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Organize dishes under distinct campus culinary categories.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCatModalOpen(false)}
                className="w-7 h-7 rounded-full bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center transition-colors cursor-pointer border-0"
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-4">
              {/* Photo Upload with Preview */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1.5">
                  Category Icon / Cover (Cloudflare R2)
                </label>
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-sm bg-muted border border-border/40 overflow-hidden shrink-0 relative">
                    <img
                      src={catFormData.image}
                      alt="Preview"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=400&auto=format&fit=crop";
                      }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 space-y-1.5">
                    <input
                      type="file"
                      ref={catFileInputRef}
                      onChange={handleCatImageUpload}
                      accept="image/*"
                      className="hidden"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => catFileInputRef.current?.click()}
                        disabled={uploadingCatImage}
                        className="px-3 py-1.5 rounded-sm bg-muted hover:bg-muted/80 text-foreground text-sm font-medium border border-border/40 transition-colors cursor-pointer flex items-center gap-1.5"
                      >
                        <Upload size={14} />
                        <span>{uploadingCatImage ? "Uploading..." : "Upload Image"}</span>
                      </button>
                      <span className="text-xs text-muted-foreground">JPG, PNG up to 10MB</span>
                    </div>
                    <input
                      type="text"
                      value={catFormData.image}
                      onChange={(e) => setCatFormData({ ...catFormData, image: e.target.value })}
                      placeholder="Image URL or upload a file"
                      className="w-full px-3 py-1.5 rounded-sm bg-muted/40 text-xs text-foreground outline-none border border-border/40"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-1.5">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={catFormData.name}
                  onChange={(e) => setCatFormData({ ...catFormData, name: e.target.value })}
                  placeholder="e.g. Burgers & Sandwiches"
                  className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30 font-medium"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-1.5">
                  Tag / Label (Optional)
                </label>
                <input
                  type="text"
                  value={catFormData.tag}
                  onChange={(e) => setCatFormData({ ...catFormData, tag: e.target.value })}
                  placeholder="e.g. Popular / Student Favorite"
                  className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 text-base text-foreground outline-none border border-border/40 font-medium"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={catFormData.description}
                  onChange={(e) => setCatFormData({ ...catFormData, description: e.target.value })}
                  placeholder="Brief description of the category..."
                  className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 text-base text-foreground outline-none border border-border/40 font-medium resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border/40">
                <button
                  type="button"
                  onClick={() => setIsCatModalOpen(false)}
                  className="px-4 py-2 rounded-sm bg-muted hover:bg-muted/80 text-foreground text-sm font-bold transition-all border-0 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-sm bg-[#c34e31] hover:bg-[#a83c22] text-white text-sm font-bold transition-all shadow-xs border-0 cursor-pointer"
                >
                  {editingCategory ? "Update Category" : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. MODAL: Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card w-full max-w-md rounded-sm p-5 shadow-xl border border-border/40 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5 text-red-600">
                <AlertTriangle size={20} />
                <h3 className="text-base font-bold text-foreground">
                  Delete {deleteTarget.type === "meal" ? "Food Item" : "Category"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="w-7 h-7 rounded-full bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center transition-colors cursor-pointer border-0"
              >
                <X size={15} />
              </button>
            </div>

            <p className="text-sm text-muted-foreground">
              Are you sure you want to delete{" "}
              <strong className="text-foreground">"{deleteTarget.name}"</strong>? This action
              cannot be undone.
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-3.5 py-1.5 rounded-sm bg-muted hover:bg-muted/80 text-foreground text-sm font-bold border-0 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-4 py-1.5 rounded-sm bg-red-600 hover:bg-red-700 text-white text-sm font-bold border-0 cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 size={14} />
                <span>{isDeleting ? "Deleting..." : "Delete"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
