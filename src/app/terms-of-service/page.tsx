"use client";

import React from "react";
import Link from "next/link";
import { Announcement, Header, Footer } from "@/components/layout";
import { FileText, ChevronLeft, Shield, CheckCircle2 } from "@/lib/icons";

export default function TermsOfServicePage() {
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
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold mb-3">
                <FileText size={14} />
                <span>Campus Dining Agreement</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-foreground">
                Terms of Service
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-2">
                Operational Rules & Student Dining Service Agreement
              </p>
            </div>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-foreground">1. Campus Platform Eligibility</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                CampusBite is dedicated to university students, faculty members, administrative staff, and certified dining vendors. Users must register with a valid institutional account to access student discounts and dorm delivery privileges.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-foreground">2. Ordering & Kitchen Preparation</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Orders placed through certified dining kitchens are sent immediately into the kitchen preparation queue. Due to rapid food cooking turnaround, cancellation is only available within 2 minutes of placement before food preparation commences.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-foreground">3. Dormitory Delivery Guidelines</h2>
              <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1.5 leading-relaxed">
                <li>Couriers possess verified campus security access badges.</li>
                <li>During late-night hours (11:00 PM – 5:00 AM), deliveries are coordinated at residential lobby security desks per university curfew regulations.</li>
                <li>Please ensure your contact phone number is reachable upon rider arrival.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-foreground">4. Refund & Replacement Policy</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                If an order is incorrect, missing items, or compromised in temperature, students may report the issue through the order dashboard within 30 minutes for an immediate kitchen remake or Smart Pay wallet refund.
              </p>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
