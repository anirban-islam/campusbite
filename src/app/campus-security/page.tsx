"use client";

import React from "react";
import Link from "next/link";
import { Announcement, Header, Footer } from "@/components/layout";
import { Shield, ChevronLeft, Phone, Lock, CheckCircle2, AlertCircle } from "@/lib/icons";

export default function CampusSecurityPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Announcement variant="subtle" />
      <Header />

      <main className="flex-1 py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary transition-colors mb-6"
          >
            <ChevronLeft size={16} />
            <span>Back to Home</span>
          </Link>

          <div className="bg-card rounded-2xl p-6 sm:p-10 shadow-xs border border-border/40 space-y-8">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold mb-3">
                <Shield size={14} />
                <span>24/7 Campus Safety Protocol</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-foreground">
                Campus Security & Courier Safety
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-2">
                Certified delivery personnel, hygienic kitchen standards, and residence safety
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-muted/40 space-y-2">
                <div className="flex items-center gap-2 font-bold text-sm text-foreground">
                  <CheckCircle2 size={16} className="text-emerald-600" />
                  <span>ID-Verified Couriers</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  All delivery riders are university-registered personnel with biometric verification and authorized gate permits.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-muted/40 space-y-2">
                <div className="flex items-center gap-2 font-bold text-sm text-foreground">
                  <CheckCircle2 size={16} className="text-emerald-600" />
                  <span>Night Curfew Compliance</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Late-night deliveries follow dorm proctor guidelines and check-in checkpoints to ensure student safety.
                </p>
              </div>
            </div>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-foreground">Hygienic Kitchen Standards</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Every dining hall and kiosk on CampusBite undergoes weekly hygiene inspections by the university health and safety board. Kitchens follow strict food temperature, glove, and hairnet protocols.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-foreground">Emergency Dining & Safety Hotline</h2>
              <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="font-bold text-sm text-primary">Campus Safety & Food Support Center</div>
                  <div className="text-xs text-muted-foreground mt-0.5">Available 24 hours daily for urgent meal or delivery assistance</div>
                </div>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-xs font-bold shrink-0">
                  <Phone size={14} />
                  <span>+8801729652101</span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
