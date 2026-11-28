"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { toast } from "@/components/ui";

export interface CartItem {
  id: string; // mealId
  name: string;
  station: string;
  restaurantId: string;
  price: number;
  originalPrice?: number;
  quantity: number;
  image?: string;
  prepTime?: string;
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (id: string, delta: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  itemCount: number;
  subtotal: number;
  dormLocation: string;
  setDormLocation: (loc: string) => void;
  roomNumber: string;
  setRoomNumber: (room: string) => void;
  fulfillmentType: "DELIVERY" | "PICKUP";
  setFulfillmentType: (type: "DELIVERY" | "PICKUP") => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = "campusbite_cart_items";
const LOCATION_STORAGE_KEY = "campusbite_delivery_location";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [dormLocation, setDormLocation] = useState("West Residence Hall");
  const [roomNumber, setRoomNumber] = useState("Room 304");
  const [fulfillmentType, setFulfillmentType] = useState<"DELIVERY" | "PICKUP">("DELIVERY");
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      if (stored) {
        setItems(JSON.parse(stored));
      }
      const locStored = localStorage.getItem(LOCATION_STORAGE_KEY);
      if (locStored) {
        const parsed = JSON.parse(locStored);
        if (parsed.dormLocation) setDormLocation(parsed.dormLocation);
        if (parsed.roomNumber) setRoomNumber(parsed.roomNumber);
        if (parsed.fulfillmentType) setFulfillmentType(parsed.fulfillmentType);
      }
    } catch (e) {
      console.error("Failed to load cart from storage", e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save to localStorage on changes
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.error("Failed to persist cart", e);
    }
  }, [items, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(
        LOCATION_STORAGE_KEY,
        JSON.stringify({ dormLocation, roomNumber, fulfillmentType })
      );
    } catch (e) {
      console.error("Failed to persist location", e);
    }
  }, [dormLocation, roomNumber, fulfillmentType, isLoaded]);

  const addItem = (item: Omit<CartItem, "quantity">, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [...prev, { ...item, quantity }];
    });

    toast.success(`Added ${item.name} to tray!`, {
      description: `৳${item.price} • ${item.station}`,
      rounded: "sm",
      action: {
        label: "View Cart",
        onClick: () => setIsCartOpen(true),
      },
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const nextQty = item.quantity + delta;
            return nextQty > 0 ? { ...item, quantity: nextQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    toast.info("Item removed from tray", { rounded: "sm" });
  };

  const clearCart = () => {
    setItems([]);
  };

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        itemCount,
        subtotal,
        dormLocation,
        setDormLocation,
        roomNumber,
        setRoomNumber,
        fulfillmentType,
        setFulfillmentType,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
