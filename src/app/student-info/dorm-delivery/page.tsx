"use client";

import React from "react";
import Link from "next/link";
import { Announcement, Header, Footer } from "@/components/layout";
import { Bike, MapPin, Clock, Shield, ChevronLeft, CheckCircle2 } from "@/lib/icons";

export default function DormDeliveryPage() {
  const deliveryZones = [
    { name: "North Residential Quad", halls: "Halls 1, 2, 3 & International Dorm", time: "10-15 min", fee: "Free over ৳150" },
    { name: "West Engineering Campus", halls: "Hall 4, Tech Towers & Grad Apartments", time: "12-18 min", fee: "Free over ৳150" },
    { name: "South Residence Commons", halls: "Halls 5 & 6, Women's Residence Annex", time: "15-20 min", fee: "Free Dorm Delivery" },
    { name: "Central Academic Quadrant", halls: "Library Plaza, SAC, Faculty Lounges", time: "8-12 min", fee: "Free Pickup" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Announcement variant="subtle" />
      <Header />

      <main className="flex-1 py-12 sm:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary transition-colors mb-6"
          >
            <ChevronLeft size={16} />
            <span>Back to Home</span>
          </Link>

          <div className="text-center max-w-2xl mx-auto mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold mb-3">
              <Bike size={14} />
              <span>Campus Delivery Network</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-foreground">
              Dormitory Delivery Zones
            </h1>
            <p className="text-sm text-muted-foreground mt-2">
              Fast, direct meal drop-off to student residences, dorm lobbies, and university buildings
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
            {deliveryZones.map((zone) => (
              <div key={zone.name} className="p-5 rounded-xl bg-card border border-border/40 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-foreground">{zone.name}</h3>
                  <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    {zone.fee}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MapPin size={13} className="text-primary shrink-0" />
                  <span>{zone.halls}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-stone-600 dark:text-stone-300 font-medium">
                  <Clock size={13} className="text-primary shrink-0" />
                  <span>Average Turnaround: {zone.time}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Delivery Policy Note */}
          <div className="p-5 rounded-2xl bg-muted/40 border border-border/40 space-y-3">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
              <Shield size={16} className="text-primary" />
              <span>Night Delivery & Access Badging</span>
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Between 11:00 PM and 5:00 AM, all deliveries are received at residential lobby security stations to adhere to university night safety regulations. Couriers wear official CampusBite ID badges and verified uniform jackets.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
