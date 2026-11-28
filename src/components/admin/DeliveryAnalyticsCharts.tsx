"use client";

import React, { useState } from "react";
import { Users, BarChart } from "@/lib/icons";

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
  isDarkMode = false,
}: AnalyticsChartsProps) {
  const [chartView, setChartView] = useState<"bar" | "line">("bar");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Users by Role / Campus Affiliation */}
      <div
        className={`lg:col-span-5 p-5 rounded-xl flex flex-col justify-between ${
          isDarkMode ? "bg-[#202024]" : "bg-white shadow-sm"
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users size={16} className="text-[#c34e31]" />
            <h3 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
              Campus Users by Role
            </h3>
          </div>
          <span className="text-xs font-bold text-zinc-400">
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
                className="text-zinc-100 dark:text-zinc-800"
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
              <span className="text-xl font-black text-zinc-900 dark:text-white leading-none">
                {roleBreakdown.total}
              </span>
              <span className="text-[10px] text-zinc-400 font-semibold mt-1">
                Active Users
              </span>
            </div>
          </div>

          <div className="space-y-2.5 w-full sm:w-auto">
            <div className="flex items-center justify-between gap-5 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#c34e31]"></span>
                <span className="text-zinc-600 dark:text-zinc-300 font-medium">Students/Faculty</span>
              </div>
              <span className="font-bold text-zinc-900 dark:text-white">
                {roleBreakdown.customers}
              </span>
            </div>

            <div className="flex items-center justify-between gap-5 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-sm bg-blue-500"></span>
                <span className="text-zinc-600 dark:text-zinc-300 font-medium">Dining Vendors</span>
              </div>
              <span className="font-bold text-zinc-900 dark:text-white">
                {roleBreakdown.vendors}
              </span>
            </div>

            <div className="flex items-center justify-between gap-5 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-sm bg-amber-500"></span>
                <span className="text-zinc-600 dark:text-zinc-300 font-medium">Admins</span>
              </div>
              <span className="font-bold text-zinc-900 dark:text-white">
                {roleBreakdown.admins}
              </span>
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 text-center">
          <button
            onClick={onNavigatePersonal}
            className="text-xs font-bold text-[#c34e31] hover:underline"
          >
            Manage Staff & Campus Affiliations →
          </button>
        </div>
      </div>

      {/* Weekly Food Orders Peak Times & Revenue Chart */}
      <div
        className={`lg:col-span-7 p-5 rounded-xl flex flex-col justify-between ${
          isDarkMode ? "bg-[#202024]" : "bg-white shadow-sm"
        }`}
      >
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <BarChart size={16} className="text-[#c34e31]" />
              <h3 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
                Weekly Dining Orders Summary
              </h3>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              Peak Meal Demand: <strong className="text-zinc-700 dark:text-zinc-300">1:30 PM (Lunch) & 8:00 PM (Dinner)</strong>
            </p>
          </div>

          <div
            className={`flex items-center p-0.5 rounded-md ${
              isDarkMode ? "bg-zinc-800" : "bg-zinc-100"
            }`}
          >
            <button
              onClick={() => setChartView("bar")}
              className={`px-2.5 py-1 rounded text-xs font-bold transition-all ${
                chartView === "bar"
                  ? "bg-white dark:bg-zinc-700 text-[#c34e31] shadow-xs"
                  : "text-zinc-400"
              }`}
            >
              Bar
            </button>
            <button
              onClick={() => setChartView("line")}
              className={`px-2.5 py-1 rounded text-xs font-bold transition-all ${
                chartView === "line"
                  ? "bg-white dark:bg-zinc-700 text-[#c34e31] shadow-xs"
                  : "text-zinc-400"
              }`}
            >
              Line
            </button>
          </div>
        </div>

        {/* Visual Bar Column */}
        <div className="my-5 h-44 flex items-end justify-between gap-2.5 px-3">
          {[
            { day: "Sun", height: "18%", count: 12 },
            { day: "Mon", height: "55%", count: 48 },
            { day: "Tue", height: "62%", count: 52 },
            { day: "Wed", height: "70%", count: 64 },
            { day: "Thu", height: "82%", count: 75 },
            { day: "Fri", height: "45%", count: 38 },
            { day: "Sat", height: "92%", count: 88, active: true },
          ].map((col) => (
            <div key={col.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
              <div className="w-full max-w-[38px] h-full flex items-end justify-center">
                <div
                  style={{ height: col.height }}
                  className={`w-full rounded-t-md transition-all duration-300 ${
                    col.active
                      ? "bg-gradient-to-t from-[#c34e31] to-[#e5732f] shadow-xs shadow-[#c34e31]/30"
                      : isDarkMode
                      ? "bg-zinc-800 group-hover:bg-zinc-700"
                      : "bg-zinc-100 group-hover:bg-zinc-200"
                  }`}
                ></div>
              </div>
              <span className="text-[11px] font-semibold text-zinc-400">{col.day}</span>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-400">
          <span>Courier delivery speed avg: <strong>14 mins</strong></span>
          <span className="text-emerald-500 font-bold">+24% meal turnover</span>
        </div>
      </div>
    </div>
  );
}
