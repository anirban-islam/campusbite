"use client";

import React from "react";
import Link from "next/link";
import { Announcement, Header, Footer } from "@/components/layout";
import { CreditCard, Shield, ChevronLeft, CheckCircle2, Sparkles } from "@/lib/icons";

export default function SmartPayPage() {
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
                <CreditCard size={14} />
                <span>Student Smart Wallet</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-foreground">
                Student Smart Pay & Meal Pass
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-2">
                Fast tap & pay, 5% campus discounts, and daily student meal allowances
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-muted/40 space-y-2">
                <h3 className="text-sm font-bold text-foreground">5% Student Discount</h3>
                <p className="text-xs text-muted-foreground">Automatically applied to every order with verified student ID</p>
              </div>
              <div className="p-4 rounded-xl bg-muted/40 space-y-2">
                <h3 className="text-sm font-bold text-foreground">Instant Mobile Top-Up</h3>
                <p className="text-xs text-muted-foreground">Recharge via bKash, Nagad, cards or campus cash kiosks</p>
              </div>
              <div className="p-4 rounded-xl bg-muted/40 space-y-2">
                <h3 className="text-sm font-bold text-foreground">QR Express Pickup</h3>
                <p className="text-xs text-muted-foreground">Scan your pickup QR code at any dining hall counter without waiting</p>
              </div>
            </div>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-foreground">How to Link Your Student ID</h2>
              <ol className="list-decimal pl-5 text-sm text-muted-foreground space-y-2 leading-relaxed">
                <li>Log in to your CampusBite account using your institutional email.</li>
                <li>Navigate to <strong>Account &rarr; Payment Methods</strong>.</li>
                <li>Click <strong>Connect Student ID</strong> and enter your university identification number.</li>
                <li>Your student meal pass and discount privileges activate immediately.</li>
              </ol>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
