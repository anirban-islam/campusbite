"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useCart } from "@/lib/cart-context";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerBody,
  DrawerFooter,
  Button,
  Badge,
  Input,
  Checkbox,
  EmptyState,
  toast,
} from "@/components/ui";
import {
  ShoppingCart,
  Trash,
  Plus,
  Minus,
  Sparkles,
  Tag,
  Check,
  ArrowRight,
  Bike,
  Store,
  X,
  CreditCard,
} from "@/lib/icons";

export function CartDrawer() {
  const router = useRouter();
  const {
    items,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeItem,
    clearCart,
    subtotal,
    dormLocation,
    roomNumber,
    fulfillmentType,
    itemCount,
  } = useCart();

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any | null>(null);
  const [orderNotes, setOrderNotes] = useState("");
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  // Free delivery threshold
  const freeDeliveryThreshold = 150.0;
  const deliveryFee = 0.0; // Free dorm delivery

  // Calculate discount
  let discountAmount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.type === "PERCENTAGE") {
      const calc = (subtotal * appliedCoupon.value) / 100;
      discountAmount = appliedCoupon.maxDiscount ? Math.min(calc, appliedCoupon.maxDiscount) : calc;
    } else {
      discountAmount = appliedCoupon.value;
    }
  }

  const total = Math.max(0, subtotal - discountAmount + deliveryFee);
  const progressPercent = Math.min(100, Math.round((subtotal / freeDeliveryThreshold) * 100));

  const handleApplyCoupon = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!couponCode.trim()) return;

    try {
      const res = await fetch("/api/admin/discounts");
      if (res.ok) {
        const data = await res.json();
        const found = data?.discounts?.find(
          (d: any) => d.code.toUpperCase() === couponCode.trim().toUpperCase() && d.isActive
        );
        if (found) {
          if (found.minOrder && subtotal < found.minOrder) {
            toast.error(`Minimum spend of ৳${found.minOrder} required for ${found.code}`);
            return;
          }
          setAppliedCoupon(found);
          toast.success(`Promo code ${found.code} applied!`, {
            description: `${found.title} • Enjoy your campus dining discount.`,
            rounded: "sm",
          });
        } else {
          toast.error("Invalid or expired coupon code", { rounded: "sm" });
        }
      }
    } catch {
      toast.error("Could not verify promo code", { rounded: "sm" });
    }
  };

  const handleCheckout = async () => {
    if (items.length === 0) return;

    try {
      setIsCheckingOut(true);
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          fulfillment: fulfillmentType,
          deliveryDorm: dormLocation,
          deliveryRoom: roomNumber,
          notes: orderNotes,
          couponCode: appliedCoupon?.code,
        }),
      });

      const data = await res.json();

      if (res.status === 401) {
        toast.info("Please sign in to complete your meal order", {
          rounded: "sm",
        });
        setIsCartOpen(false);
        router.push("/login?callbackUrl=/account");
        return;
      }

      if (!res.ok) {
        throw new Error(data?.error || "Order placement failed");
      }

      clearCart();
      setIsCartOpen(false);
      setAppliedCoupon(null);
      setOrderNotes("");

      toast.success(`Order Placed Successfully! (${data.order.orderNumber})`, {
        description: `Charged ৳${data.order.total.toFixed(2)} via Smart Pay. ${
          fulfillmentType === "DELIVERY"
            ? `Dropping off at ${dormLocation}, ${roomNumber}.`
            : "Ready for tray pickup at kitchen counter."
        }`,
        rounded: "sm",
        action: {
          label: "View Account",
          onClick: () => router.push("/account"),
        },
      });
    } catch (err: any) {
      toast.error(err.message || "Failed to place order", { rounded: "sm" });
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <Drawer open={isCartOpen} onOpenChange={setIsCartOpen} direction="right" size="md">
      <DrawerContent className="flex flex-col h-full bg-card border-l border-border/40 text-foreground">
        {/* Header */}
        <DrawerHeader className="p-4 border-b border-border/40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-sm bg-[#c34e31]/10 text-[#c34e31] flex items-center justify-center font-bold">
                <ShoppingCart size={16} />
              </div>
              <div>
                <DrawerTitle className="text-base font-black text-foreground">
                  Your Meal Tray
                </DrawerTitle>
                <DrawerDescription className="text-xs text-muted-foreground">
                  {itemCount} item(s) selected
                </DrawerDescription>
              </div>
            </div>

            {items.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="text-xs font-semibold text-muted-foreground hover:text-red-600 transition-colors cursor-pointer"
              >
                Clear All
              </button>
            )}
          </div>

          {/* Delivery Location Indicator */}
          <div className="mt-3 p-2.5 rounded-sm bg-muted/40 border border-border/30 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              {fulfillmentType === "DELIVERY" ? (
                <Bike size={14} className="text-emerald-600 shrink-0" />
              ) : (
                <Store size={14} className="text-blue-600 shrink-0" />
              )}
              <span className="font-semibold text-foreground">
                {fulfillmentType === "DELIVERY"
                  ? `${dormLocation} (${roomNumber})`
                  : "Counter QR Tray Pickup"}
              </span>
            </div>
            <span className="text-[11px] font-bold text-emerald-600 uppercase">
              Free Delivery
            </span>
          </div>
        </DrawerHeader>

        {/* Body Items */}
        <DrawerBody className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 ? (
            <div className="py-20 text-center space-y-3">
              <ShoppingCart className="w-12 h-12 text-muted-foreground/30 mx-auto" />
              <h3 className="text-base font-bold text-foreground">Your tray is empty</h3>
              <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                Explore campus menus and tap "Add to Tray" on your favorite dishes.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-sm bg-muted/30 border border-border/30 shadow-2xs flex items-center justify-between gap-3 group"
              >
                {/* Photo or Dish Info */}
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 rounded-sm object-cover bg-muted shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-foreground truncate">
                      {item.name}
                    </h4>
                    <p className="text-[11px] text-muted-foreground truncate">
                      {item.station}
                    </p>
                    <span className="text-xs font-black text-foreground mt-0.5 block">
                      ৳{item.price}
                    </span>
                  </div>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex items-center rounded-sm border border-border/40 bg-card overflow-hidden">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, -1)}
                      className="w-7 h-7 flex items-center justify-center hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="w-7 text-center font-bold text-xs text-foreground">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, 1)}
                      className="w-7 h-7 flex items-center justify-center hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                    >
                      <Plus size={12} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="p-1.5 text-muted-foreground/60 hover:text-red-600 transition-colors cursor-pointer"
                    title="Remove item"
                  >
                    <Trash size={14} />
                  </button>
                </div>
              </div>
            ))
          )}

          {/* Coupon and Notes Section */}
          {items.length > 0 && (
            <div className="pt-2 space-y-3">
              {/* Coupon Form */}
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Promo Code (e.g. CAMPUS10)"
                  className="flex-1 px-3 py-1.5 text-xs font-mono uppercase font-bold rounded-sm bg-muted/40 border border-border/40 outline-none focus:ring-1 focus:ring-primary"
                />
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-sm bg-muted hover:bg-muted/80 text-foreground text-xs font-bold border border-border/40 cursor-pointer"
                >
                  Apply
                </button>
              </form>

              {appliedCoupon && (
                <div className="p-2 rounded-sm bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-700 font-semibold flex items-center justify-between">
                  <span>
                    ✓ {appliedCoupon.code}: {appliedCoupon.type === "PERCENTAGE" ? `${appliedCoupon.value}%` : `৳${appliedCoupon.value}`} off applied
                  </span>
                  <button
                    type="button"
                    onClick={() => setAppliedCoupon(null)}
                    className="text-xs text-emerald-800 hover:text-red-600 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              )}

              {/* Order Notes */}
              <div>
                <input
                  type="text"
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder="Kitchen note (e.g. Extra napkins, less spicy)"
                  className="w-full px-3 py-1.5 text-xs rounded-sm bg-muted/40 border border-border/40 outline-none"
                />
              </div>
            </div>
          )}
        </DrawerBody>

        {/* Footer Checkout */}
        {items.length > 0 && (
          <DrawerFooter className="p-4 border-t border-border/40 space-y-3 bg-muted/10">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>৳{subtotal.toFixed(2)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Student Discount</span>
                  <span>-৳{discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted-foreground">
                <span>Dorm Delivery</span>
                <span className="text-emerald-600 font-bold">Free</span>
              </div>
              <div className="flex justify-between text-base font-black text-foreground pt-1.5 border-t border-border/40">
                <span>Total Due</span>
                <span>৳{total.toFixed(2)}</span>
              </div>
            </div>

            <Button
              type="button"
              variant="primary"
              size="md"
              rounded="sm"
              disabled={isCheckingOut}
              onClick={handleCheckout}
              className="w-full justify-center font-bold cursor-pointer"
              rightIcon={<ArrowRight size={16} />}
            >
              {isCheckingOut ? "Placing Order..." : `Place Order (৳${total.toFixed(2)})`}
            </Button>
          </DrawerFooter>
        )}
      </DrawerContent>
    </Drawer>
  );
}
