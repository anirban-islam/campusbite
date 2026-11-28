"use client";

import React, { useState, useEffect } from "react";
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
} from "@/lib/icons";
import { toast } from "@/components/ui";
import { cn } from "@/lib/utils";

interface CatalogViewProps {
  catalogFilter?: string; // "catalog-meals" | "catalog-categories" | "top-meals"
}

export function DashboardCatalogView({ catalogFilter = "catalog-meals" }: CatalogViewProps) {
  const [meals, setMeals] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCat, setSelectedCat] = useState("ALL");

  // Modal states for Add & Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMeal, setEditingMeal] = useState<any | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    originalPrice: "",
    prepTime: "10-15 min",
    image: "",
    badge: "",
    isSpicy: false,
    isTopMeal: false,
    categoryId: "",
    restaurantId: "",
  });

  const loadData = () => {
    setLoading(true);
    Promise.all([
      fetch(`/api/admin/meals?category=${selectedCat}`).then((r) => r.ok ? r.json() : null),
      fetch("/api/admin/vendors").then((r) => r.ok ? r.json() : null),
    ])
      .then(([mealData, vendorData]) => {
        if (mealData?.meals) setMeals(mealData.meals);
        if (mealData?.categories) {
          setCategories(mealData.categories);
          if (!formData.categoryId && mealData.categories.length > 0) {
            setFormData((prev) => ({ ...prev, categoryId: mealData.categories[0].id }));
          }
        }
        if (vendorData?.restaurants) {
          setRestaurants(vendorData.restaurants);
          if (!formData.restaurantId && vendorData.restaurants.length > 0) {
            setFormData((prev) => ({ ...prev, restaurantId: vendorData.restaurants[0].id }));
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [selectedCat]);

  const handleOpenAdd = () => {
    setEditingMeal(null);
    setFormData({
      name: "",
      price: "",
      originalPrice: "",
      prepTime: "10-15 min",
      image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=600&auto=format&fit=crop",
      badge: "",
      isSpicy: false,
      isTopMeal: catalogFilter === "top-meals",
      categoryId: categories[0]?.id || "",
      restaurantId: restaurants[0]?.id || "",
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (meal: any) => {
    setEditingMeal(meal);
    setFormData({
      name: meal.name,
      price: meal.price.toString(),
      originalPrice: meal.originalPrice ? meal.originalPrice.toString() : "",
      prepTime: meal.prepTime,
      image: meal.image,
      badge: meal.badge || "",
      isSpicy: !!meal.isSpicy,
      isTopMeal: !!meal.isTopMeal,
      categoryId: meal.categoryId,
      restaurantId: meal.restaurantId,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;

    try {
      const res = await fetch(`/api/admin/meals?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Meal deleted successfully");
        setMeals((prev) => prev.filter((m) => m.id !== id));
      } else {
        toast.error("Failed to delete meal");
      }
    } catch {
      toast.error("Network error deleting meal");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.price || !formData.categoryId || !formData.restaurantId) {
      toast.error("Please fill in required fields");
      return;
    }

    try {
      if (editingMeal) {
        // PUT Edit
        const res = await fetch("/api/admin/meals", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editingMeal.id, ...formData }),
        });
        if (res.ok) {
          toast.success("Meal updated successfully");
          setIsModalOpen(false);
          loadData();
        } else {
          toast.error("Failed to update meal");
        }
      } else {
        // POST Add
        const res = await fetch("/api/admin/meals", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
        if (res.ok) {
          toast.success("New meal added to catalog");
          setIsModalOpen(false);
          loadData();
        } else {
          toast.error("Failed to add meal");
        }
      }
    } catch {
      toast.error("Error saving meal");
    }
  };

  const filteredMeals = meals.filter((m) => {
    const matchesSearch =
      searchQuery.trim() === "" ||
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.restaurant?.name && m.restaurant.name.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesTopOnly = catalogFilter === "top-meals" ? m.isTopMeal : true;
    return matchesSearch && matchesTopOnly;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
            {catalogFilter === "top-meals" ? "Campus Top Meals & Specials" : "Food Menu & Catalog"}
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Add dishes, modify pricing, update preparation turnaround, and manage specials.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search meal or station..."
              className="w-full pl-9 pr-3 py-1.5 rounded-md bg-muted/40 hover:bg-muted/60 focus:bg-background text-xs sm:text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0"
            />
          </div>

          <button
            type="button"
            onClick={handleOpenAdd}
            className="px-3.5 py-1.5 rounded-md bg-primary hover:bg-primary/90 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 border-0 cursor-pointer shrink-0"
          >
            <Plus size={15} />
            <span>Add Meal</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-xs text-muted-foreground">
          Loading catalog...
        </div>
      ) : filteredMeals.length === 0 ? (
        <div className="py-16 text-center bg-card rounded-xl border border-border/40">
          <Package className="w-10 h-10 text-muted-foreground/40 mx-auto mb-2" />
          <h3 className="text-sm font-bold text-foreground">No menu items found</h3>
          <p className="text-xs text-muted-foreground mt-1">Try another category or click "Add Meal" to create one</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {filteredMeals.map((m) => (
            <div
              key={m.id}
              className="flex flex-col rounded-lg bg-card overflow-hidden border border-border/40 shadow-xs group"
            >
              <div className="relative w-full h-40 overflow-hidden bg-muted">
                <img
                  src={m.image}
                  alt={m.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {m.badge && (
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-primary text-white shadow-xs">
                    {m.badge}
                  </span>
                )}
                {m.isSpicy && (
                  <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-red-600 text-white shadow-xs flex items-center gap-1">
                    <Flame size={11} /> Spicy
                  </span>
                )}
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground mb-1">
                    <Store size={12} className="text-primary shrink-0" />
                    <span className="truncate">{m.restaurant?.name || "Campus Kitchen"}</span>
                  </div>
                  <h3 className="text-sm font-bold text-foreground line-clamp-1">
                    {m.name}
                  </h3>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    Category: {m.category?.name} • {m.prepTime}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-border/40 flex items-center justify-between">
                  <span className="text-base font-black text-foreground">৳{m.price}</span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(m)}
                      title="Edit Meal"
                      className="p-1.5 rounded-md bg-muted/60 hover:bg-muted text-foreground transition-colors border-0 cursor-pointer"
                    >
                      <Edit size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(m.id, m.name)}
                      title="Delete Meal"
                      className="p-1.5 rounded-md bg-muted/60 hover:bg-red-500/15 hover:text-red-600 text-muted-foreground transition-colors border-0 cursor-pointer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Meal Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card w-full max-w-lg rounded-2xl p-6 sm:p-7 shadow-xl border border-border/40 space-y-4 animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-black text-foreground">
                  {editingMeal ? "Edit Food Item" : "Add Food Item"}
                </h3>
                <p className="text-xs text-muted-foreground">
                  Configure dish pricing, kitchen station assignment, and tags.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-muted-foreground hover:text-foreground p-1"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-foreground mb-1">
                  Dish Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Smashed Beef Burger"
                  className="w-full px-3 py-2 rounded-md bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">
                    Price (৳) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="180"
                    className="w-full px-3 py-2 rounded-md bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">
                    Original Price (Optional)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.originalPrice}
                    onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                    placeholder="220"
                    className="w-full px-3 py-2 rounded-md bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">
                    Category *
                  </label>
                  <select
                    value={formData.categoryId}
                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                    className="w-full px-3 py-2 rounded-md bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0 cursor-pointer"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">
                    Kitchen / Restaurant *
                  </label>
                  <select
                    value={formData.restaurantId}
                    onChange={(e) => setFormData({ ...formData, restaurantId: e.target.value })}
                    className="w-full px-3 py-2 rounded-md bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0 cursor-pointer"
                  >
                    {restaurants.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">
                    Prep Turnaround
                  </label>
                  <input
                    type="text"
                    value={formData.prepTime}
                    onChange={(e) => setFormData({ ...formData, prepTime: e.target.value })}
                    placeholder="10-15 min"
                    className="w-full px-3 py-2 rounded-md bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">
                    Promo Badge
                  </label>
                  <input
                    type="text"
                    value={formData.badge}
                    onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                    placeholder="Bestseller / Hot"
                    className="w-full px-3 py-2 rounded-md bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1">
                  Image URL
                </label>
                <input
                  type="url"
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 rounded-md bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0"
                />
              </div>

              <div className="flex items-center gap-6 pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-foreground">
                  <input
                    type="checkbox"
                    checked={formData.isSpicy}
                    onChange={(e) => setFormData({ ...formData, isSpicy: e.target.checked })}
                    className="rounded text-primary focus:ring-primary"
                  />
                  <span>Spicy Dish</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-foreground">
                  <input
                    type="checkbox"
                    checked={formData.isTopMeal}
                    onChange={(e) => setFormData({ ...formData, isTopMeal: e.target.checked })}
                    className="rounded text-primary focus:ring-primary"
                  />
                  <span>Feature in Top Meals</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border/40">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-md bg-muted hover:bg-muted/80 text-foreground text-xs font-bold transition-all border-0 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-md bg-primary hover:bg-primary/90 text-white text-xs font-bold transition-all shadow-xs border-0 cursor-pointer"
                >
                  {editingMeal ? "Update Meal" : "Create Meal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
