"use client";

import React from "react";
import Link from "next/link";
import { Announcement, Header, Footer } from "@/components/layout";
import { Shield, ChevronLeft, Lock, FileText, CheckCircle2 } from "@/lib/icons";

export default function PrivacyPolicyPage() {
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
                <Shield size={14} />
                <span>Student Data Protection</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-foreground">
                Privacy Policy
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-2">
                Last updated: November 2026 • Campus Dining & Student Operations
              </p>
            </div>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-foreground">1. Campus Information We Collect</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                CampusBite collects only the information necessary to provide efficient food ordering, dining hall tray pickup, and dormitory room delivery:
              </p>
              <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1.5 leading-relaxed">
                <li><strong>Student Identity:</strong> Name, University Email (.edu address), Student ID number, and academic department.</li>
                <li><strong>Dormitory Delivery Address:</strong> Hall name, block number, room number, and phone number for delivery verification.</li>
                <li><strong>Order History:</strong> Meal preferences, dining hall ratings, and delivery timestamps.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-foreground">2. How We Use Student Data</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Your data is strictly utilized for campus dining logistical operations:
              </p>
              <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1.5 leading-relaxed">
                <li>Verifying active student status and faculty meal pass eligibility.</li>
                <li>Dispatching dorm couriers to authorized campus residence gates and corridors.</li>
                <li>Sending order status updates and kitchen preparation notifications via SMS/email.</li>
                <li>We <strong>never sell, lease, or distribute</strong> student information to third-party commercial advertisers.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-foreground">3. Payment & Smart Pay Security</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Campus Smart Pay and mobile wallet transactions are encrypted with bank-level TLS 1.3 standards. No raw credit card or mobile banking PIN codes are stored on campus servers.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-foreground">4. Contact Privacy Officer</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                If you have questions regarding campus privacy policies or data deletion requests, contact the Campus Dining Services Office at <strong className="text-foreground">privacy@campusbite.com</strong>.
              </p>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
