"use client";

import React, { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Logo, Button, Badge, Input, toast } from "@/components/ui";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Sparkles,
  ArrowRight,
  CreditCard,
  Utensils,
  Store,
  Bike,
  Check,
} from "@/lib/icons";

export interface FooterProps {
  className?: string;
}

export function Footer({ className }: FooterProps) {
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      toast.error("Please enter a valid email address", {
        rounded: "sm",
      });
      return;
    }
    
    try {
      setLoading(true);
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Subscription failed");
      }
      setIsSubscribed(true);
      toast.success(data?.message || "Subscribed successfully", {
        description: "We'll send menu updates and discounts to your inbox.",
        rounded: "sm",
      });
      setEmail("");
    } catch (err: any) {
      toast.error(err.message || "Failed to subscribe", {
        rounded: "sm",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer
      className={cn(
        "w-full bg-[#181513] text-[#f4efe9] transition-colors",
        className,
      )}
    >
      {/* Upper Information Bar: Core Value Propositions */}
      <div className="w-full bg-white/[0.03]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div className="flex items-center gap-3.5 p-3.5 rounded-sm bg-white/[0.04] hover:bg-white/[0.07] transition-all">
              <div className="h-11 w-11 rounded-sm bg-primary/20 text-primary-300 flex items-center justify-center shrink-0">
                <Bike className="w-5 h-5 text-primary-400" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">
                  Dorm Delivery
                </h4>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Free drop-off on orders over ৳150
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-3.5 rounded-sm bg-white/[0.04] hover:bg-white/[0.07] transition-all">
              <div className="h-11 w-11 rounded-sm bg-amber-500/20 text-amber-300 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">
                  Late Night Kitchens
                </h4>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Hot meals cooked until 5:00 AM
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-3.5 rounded-sm bg-white/[0.04] hover:bg-white/[0.07] transition-all">
              <div className="h-11 w-11 rounded-sm bg-sky-500/20 text-sky-300 flex items-center justify-center shrink-0">
                <Store className="w-5 h-5 text-sky-400" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">
                  Fast Counter Pickup
                </h4>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Skip the queue with QR tray pickup
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-3.5 rounded-sm bg-white/[0.04] hover:bg-white/[0.07] transition-all">
              <div className="h-11 w-11 rounded-sm bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
                <CreditCard className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">
                  Student Smart Pay
                </h4>
                <p className="text-xs text-neutral-400 mt-0.5">
                  5% campus discount with Student ID
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links & Newsletter */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Column 1: Brand & Details */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <Logo variant="icon" size="lg" asLink={true} />
              <div className="flex flex-col">
                <span className="text-xl sm:text-2xl font-black tracking-tight text-white leading-none">
                  Campus<span className="text-primary-400">Bite</span>
                </span>
                <span className="text-xs font-semibold text-neutral-400 mt-1">
                  Smart Dining & Dorm Delivery
                </span>
              </div>
            </div>

            <p className="text-sm text-neutral-300 leading-relaxed max-w-sm">
              Fresh hot meals, bakery treats, and midnight study fuel ordered directly
              from campus dining halls to your dormitory door.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 text-xs font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Live Kitchens Open (9 AM – 5 AM)
              </span>
            </div>

            <div className="pt-2 text-xs sm:text-sm text-neutral-400 space-y-2 font-medium">
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-primary-400 shrink-0" />
                <span>Central Student Center • Ground Floor, Counter #105</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-primary-400 shrink-0" />
                <span>Hotline: +8801729652101 (24/7 Campus Dining Help)</span>
              </div>
            </div>
          </div>

          {/* Column 2: Campus Dining Stations */}
          <div className="space-y-3 lg:col-span-2">
            <h4 className="text-xs font-black text-white uppercase tracking-widest">
              Dining Stations
            </h4>
            <ul className="space-y-2 text-sm font-medium text-neutral-400">
              {[
                "Central Dining Hall",
                "Campus Cafe Kiosk",
                "Night Wok & Bowls",
                "Bakery & Brew",
                "Main Canteen",
                "Faculty Lounge Hub",
              ].map((item) => (
                <li key={item}>
                  <Link
                    href="/"
                    className="hover:text-primary-300 transition-colors"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Help & Student Services */}
          <div className="space-y-3 lg:col-span-2">
            <h4 className="text-xs font-black text-white uppercase tracking-widest">
              Student Info
            </h4>
            <ul className="space-y-2 text-sm font-medium text-neutral-400">
              {[
                { name: "Dorm Delivery Zones", href: "/student-info/dorm-delivery" },
                { name: "Smart Pay Balance", href: "/student-info/smart-pay" },
                { name: "Dietary & Allergen Guide", href: "/student-info/dietary-guide" },
                { name: "Food Categories", href: "/categories" },
                { name: "Full Campus Menu", href: "/catalog" },
                { name: "Contact Support", href: "/contact" },
              ].map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="hover:text-primary-300 transition-colors"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Newsletter & Discounts */}
          <div className="space-y-3 sm:col-span-2 lg:col-span-4">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded-sm bg-primary/20 text-primary-400 flex items-center justify-center">
                <Mail className="w-3.5 h-3.5" />
              </div>
              <h4 className="text-xs font-black text-white uppercase tracking-widest">
                Student Perks & Menus
              </h4>
            </div>

            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              Subscribe with your university email to unlock weekly promo vouchers
              and chef daily specials directly in your inbox.
            </p>

            {isSubscribed ? (
              <div className="p-3 rounded-sm bg-emerald-500/15 text-emerald-300 text-sm flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="font-semibold text-xs sm:text-sm">
                  Subscribed! Check your campus inbox for discounts.
                </span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2.5 pt-1">
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@campus.edu"
                    className="w-full h-10 px-3.5 text-sm rounded-sm bg-white/[0.08] hover:bg-white/[0.12] focus:bg-white/[0.15] text-white placeholder:text-neutral-500 outline-none focus:ring-2 focus:ring-primary/40 transition-all font-medium"
                  />
                </div>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  rounded="sm"
                  disabled={loading}
                  className="w-full justify-center text-sm font-bold shadow-xs cursor-pointer"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  {loading ? "Subscribing..." : "Subscribe to Perks"}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Sub-Footer: Copyright & Legal */}
      <div className="w-full bg-black/40 py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-neutral-400">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-neutral-300">© 2026 CampusBite.</span>
            <span>All rights reserved. Campus Dining Operations.</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
            <Link href="/privacy-policy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <span>•</span>
            <Link href="/terms-of-service" className="hover:text-white transition-colors">
              Terms of Service
            </Link>
            <span>•</span>
            <Link href="/campus-security" className="hover:text-white transition-colors">
              Campus Security
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
