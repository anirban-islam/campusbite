"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Announcement, Header, Footer } from "@/components/layout";
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  MessageSquare,
  CheckCircle2,
  ChevronLeft,
} from "@/lib/icons";
import { toast } from "@/components/ui";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ticketNumber, setTicketNumber] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    studentId: "",
    category: "General Inquiry",
    subject: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      toast.error("Please fill in all required fields", { rounded: "sm" });
      return;
    }

    try {
      setLoading(true);
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to submit request");

      setTicketNumber(data?.ticket?.ticketNumber || "");
      setSubmitted(true);
      toast.success("Support ticket created successfully", {
        description: `Ticket ${data?.ticket?.ticketNumber} logged. Our campus team will assist you.`,
        rounded: "sm",
      });
    } catch (err: any) {
      toast.error(err.message || "Failed to send message", { rounded: "sm" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Announcement variant="subtle" />
      <Header />

      <main className="flex-1 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary transition-colors mb-6"
          >
            <ChevronLeft size={16} />
            <span>Back to Home</span>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            {/* Left Info Column */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                  Get in Touch
                </span>
                <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-foreground mt-2">
                  Contact Campus Dining
                </h1>
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                  Have a question about your meal delivery, dietary allergens, or campus vendor partnerships? Our team is here to assist.
                </p>
              </div>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3.5 p-4 rounded-xl bg-card border border-border/40">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-foreground">Student Dining Hotline</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">24/7 Live Support for active orders</p>
                    <a href="tel:+8801729652101" className="text-xs font-bold text-primary mt-1 inline-block hover:underline">
                      +8801729652101
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-4 rounded-xl bg-card border border-border/40">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-foreground">Email Support</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">Inquiries, refunds, and feedback</p>
                    <a href="mailto:support@campusbite.com" className="text-xs font-bold text-primary mt-1 inline-block hover:underline">
                      support@campusbite.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-4 rounded-xl bg-card border border-border/40">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-foreground">Physical Helpdesk</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Student Activity Center • 1st Floor, Counter #105
                    </p>
                    <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1 inline-block">
                      Open Mon – Sat (8:00 AM – 10:00 PM)
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Contact Form Column */}
            <div className="lg:col-span-7">
              <div className="bg-card rounded-2xl p-6 sm:p-8 shadow-xs border border-border/40">
                <h2 className="text-xl font-bold text-foreground">Send Us a Message</h2>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                  We typically reply within 15 to 30 minutes during campus operational hours.
                </p>

                {submitted ? (
                  <div className="py-12 text-center flex flex-col items-center justify-center space-y-3">
                    <div className="w-12 h-12 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
                      <CheckCircle2 className="w-7 h-7" />
                    </div>
                    <h3 className="text-lg font-bold text-foreground">Message Dispatched!</h3>
                    <p className="text-xs text-muted-foreground max-w-sm">
                      Thank you for reaching out. A dining supervisor has received your request and will follow up shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setFormData({
                          name: "",
                          email: "",
                          studentId: "",
                          category: "General Inquiry",
                          subject: "",
                          message: "",
                        });
                      }}
                      className="mt-4 px-4 py-2 rounded-md bg-muted hover:bg-muted/80 text-foreground text-xs font-bold border-0 cursor-pointer"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-foreground mb-1.5">
                          Your Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="e.g. Alex Johnson"
                          className="w-full px-3.5 py-2.5 rounded-lg bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-foreground mb-1.5">
                          Student Email (.edu) *
                        </label>
                        <input
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="alex@campus.edu"
                          className="w-full px-3.5 py-2.5 rounded-lg bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-foreground mb-1.5">
                        Inquiry Category
                      </label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0 cursor-pointer"
                      >
                        <option value="General Inquiry">General Inquiry</option>
                        <option value="Late Order / Delivery Issue">Late Order / Delivery Issue</option>
                        <option value="Smart Pay / Payment Issue">Smart Pay / Payment Issue</option>
                        <option value="Dietary or Food Quality">Dietary or Food Quality</option>
                        <option value="Vendor / Partner Registration">Vendor / Partner Registration</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-foreground mb-1.5">
                        Message Details *
                      </label>
                      <textarea
                        required
                        rows={4}
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="Please describe your order number, hall name, or questions..."
                        className="w-full px-3.5 py-2.5 rounded-lg bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm text-foreground outline-none focus:ring-1 focus:ring-primary border-0 resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-md bg-primary hover:bg-primary/90 text-white text-xs sm:text-sm font-bold shadow-xs transition-all cursor-pointer border-0 flex items-center justify-center gap-2"
                    >
                      <span>Submit Message</span>
                      <Send size={15} />
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
