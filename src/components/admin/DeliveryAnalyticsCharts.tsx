"use client";

import React, { useState } from "react";
import { Users, BarChart } from "@/lib/icons";
import { cn } from "@/lib/utils";

interface RoleBreakdown {
  admins: number;
  vendors: number;
  customers: number;
  total: number;
}

interface AnalyticsChartsProps {
  roleBreakdown: RoleBreakdown;
  onNavigatePersonal: () => void;
  isDarkMode?: boolean;
}

export function DeliveryAnalyticsCharts({
  roleBreakdown,
  onNavigatePersonal,
}: AnalyticsChartsProps) {
  const [chartView, setChartView] = useState<"bar" | "line">("bar");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Users by Role / Campus Affiliation */}
      <div className="lg:col-span-5 p-5 rounded-sm bg-card border border-border/40 shadow-2xs flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users size={16} className="text-[#c34e31]" />
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wide">
              Campus Users by Role
            </h3>
          </div>
          <span className="text-xs font-bold text-muted-foreground">
            {roleBreakdown.total} Total
          </span>
        </div>

        {/* Ring Chart */}
        <div className="my-5 flex flex-col sm:flex-row items-center justify-center gap-6">
          <div className="relative w-36 h-36 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                className="text-muted"
                strokeWidth="11"
                stroke="currentColor"
                fill="transparent"
              />
              {/* Customers Arc */}
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="#c34e31"
                strokeWidth="11"
                strokeDasharray="251.2"
                strokeDashoffset="24"
                strokeLinecap="round"
                fill="transparent"
              />
              {/* Vendors Arc */}
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="#3b82f6"
                strokeWidth="11"
                strokeDasharray="251.2"
                strokeDashoffset="240"
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-xl font-black text-foreground leading-none">
                {roleBreakdown.total}
              </span>
              <span className="text-[10px] text-muted-foreground font-semibold mt-1">
                Active Users
              </span>
            </div>
          </div>

          <div className="space-y-2.5 w-full sm:w-auto">
            <div className="flex items-center justify-between gap-5 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#c34e31]"></span>
                <span className="text-foreground font-medium">Students/Faculty</span>
              </div>
              <span className="font-bold text-foreground">
                {roleBreakdown.customers}
              </span>
            </div>

            <div className="flex items-center justify-between gap-5 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#3b82f6]"></span>
                <span className="text-foreground font-medium">Kitchen Vendors</span>
              </div>
              <span className="font-bold text-foreground">
                {roleBreakdown.vendors}
              </span>
            </div>

            <div className="flex items-center justify-between gap-5 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600"></span>
                <span className="text-foreground font-medium">Admins</span>
              </div>
              <span className="font-bold text-foreground">
                {roleBreakdown.admins}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onNavigatePersonal}
          className="w-full py-2 rounded-sm bg-muted hover:bg-muted/80 text-foreground text-xs font-bold transition-all border border-border/40 cursor-pointer"
        >
          Manage All Campus Members
        </button>
      </div>

      {/* Hourly Kitchen Dispatch Demand */}
      <div className="lg:col-span-7 p-5 rounded-sm bg-card border border-border/40 shadow-2xs flex flex-col justify-between">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wide">
              Peak Meal Demand Hours
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Live orders and kitchen dispatch turnaround distribution
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-muted/60 rounded-sm border border-border/40 text-xs">
            <button
              onClick={() => setChartView("bar")}
              className={`px-2.5 py-1 rounded-sm font-bold cursor-pointer transition-all ${
                chartView === "bar"
                  ? "bg-white text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Hourly Bars
            </button>
            <button
              onClick={() => setChartView("line")}
              className={`px-2.5 py-1 rounded-sm font-bold cursor-pointer transition-all ${
                chartView === "line"
                  ? "bg-white text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Trendline
            </button>
          </div>
        </div>

        {/* Bar Visuals */}
        <div className="h-44 flex items-end justify-between gap-2 pt-4 px-2">
          {[
            { hour: "11 AM", height: "45%", orders: "14", isPeak: false },
            { hour: "12 PM", height: "85%", orders: "42", isPeak: true },
            { hour: "1 PM", height: "95%", orders: "56", isPeak: true },
            { hour: "2 PM", height: "60%", orders: "28", isPeak: false },
            { hour: "6 PM", height: "70%", orders: "35", isPeak: false },
            { hour: "7 PM", height: "90%", orders: "50", isPeak: true },
            { hour: "8 PM", height: "75%", orders: "38", isPeak: false },
            { hour: "11 PM", height: "65%", orders: "32", isPeak: false },
            { hour: "12 AM", height: "55%", orders: "24", isPeak: false },
          ].map((bar, idx) => (
            <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
              <span className="text-[10px] font-bold text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                {bar.orders}
              </span>
              <div
                style={{ height: bar.height }}
                className={cn(
                  "w-full rounded-sm transition-all group-hover:opacity-90",
                  bar.isPeak ? "bg-[#c34e31]" : "bg-muted-foreground/30"
                )}
              />
              <span className="text-[10px] font-semibold text-muted-foreground whitespace-nowrap">
                {bar.hour}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
