"use client";

import React, { useState, useEffect } from "react";
import {
  AlertCircle,
  Search,
  CheckCircle,
  Clock,
  User,
  Filter,
  Download,
  Eye,
  X,
  Trash2,
  RefreshCw,
  Mail,
  Phone,
  MessageSquare,
  Check,
  AlertTriangle,
  Send,
  Plus,
} from "@/lib/icons";
import { toast } from "@/components/ui";
import { cn } from "@/lib/utils";

export function DashboardSupportView() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusTab, setStatusTab] = useState<string>("ALL");
  const [priorityFilter, setPriorityFilter] = useState<string>("ALL");
  const [stats, setStats] = useState({
    total: 0,
    open: 0,
    inProgress: 0,
    resolved: 0,
    closed: 0,
  });

  // Ticket Detail Drawer / Modal
  const [selectedTicket, setSelectedTicket] = useState<any | null>(null);
  const [replyText, setReplyText] = useState("");
  const [isUpdatingTicket, setIsUpdatingTicket] = useState(false);

  // Delete Modal
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // New Ticket Modal
  const [isNewTicketModalOpen, setIsNewTicketModalOpen] = useState(false);
  const [isSubmittingNew, setIsSubmittingNew] = useState(false);
  const [newTicketForm, setNewTicketForm] = useState({
    name: "",
    email: "",
    studentId: "",
    category: "Order Issue",
    subject: "",
    message: "",
  });

  // Fetch Tickets
  const fetchTickets = async () => {
    setLoading(true);
    try {
      const url = new URL("/api/admin/support", window.location.origin);
      if (statusTab !== "ALL") url.searchParams.set("status", statusTab);
      if (priorityFilter !== "ALL") url.searchParams.set("priority", priorityFilter);
      if (searchQuery.trim()) url.searchParams.set("search", searchQuery.trim());

      const res = await fetch(url.toString());
      if (res.ok) {
        const data = await res.json();
        if (data?.tickets) setTickets(data.tickets);
        if (data?.stats) setStats(data.stats);
      }
    } catch (err) {
      console.error("Failed to load tickets:", err);
      toast.error("Failed to load customer support tickets");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [statusTab, priorityFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTickets();
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Update Status / Priority / Reply
  const handleUpdateTicket = async (patchData: any) => {
    if (!selectedTicket) return;
    setIsUpdatingTicket(true);
    try {
      const res = await fetch("/api/admin/support", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketId: selectedTicket.id,
          ...patchData,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to update ticket");

      toast.success("Support ticket updated successfully");
      setSelectedTicket((prev: any) => ({ ...prev, ...data.ticket }));
      fetchTickets();
    } catch (err: any) {
      toast.error(err.message || "Error updating ticket");
    } finally {
      setIsUpdatingTicket(false);
    }
  };

  // Delete Action
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/admin/support?id=${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to delete ticket");

      toast.success("Support ticket deleted");
      setDeleteTarget(null);
      if (selectedTicket?.id === deleteTarget.id) setSelectedTicket(null);
      fetchTickets();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete ticket");
    } finally {
      setIsDeleting(false);
    }
  };

  // Submit New Ticket
  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTicketForm.name.trim() || !newTicketForm.email.trim() || !newTicketForm.message.trim()) {
      toast.error("Please fill in student name, email, and issue details");
      return;
    }

    try {
      setIsSubmittingNew(true);
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTicketForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to create support ticket");

      toast.success(`Ticket ${data.ticket.ticketNumber} registered successfully`);
      setIsNewTicketModalOpen(false);
      setNewTicketForm({
        name: "",
        email: "",
        studentId: "",
        category: "Order Issue",
        subject: "",
        message: "",
      });
      fetchTickets();
    } catch (err: any) {
      toast.error(err.message || "Error creating ticket");
    } finally {
      setIsSubmittingNew(false);
    }
  };

  // CSV Export
  const handleExportCSV = () => {
    const headers = [
      "Ticket Number",
      "Date",
      "Student Name",
      "Email",
      "Student ID",
      "Category",
      "Subject",
      "Priority",
      "Status",
      "Resolved Date",
      "Message",
      "Support Notes / Reply",
    ];

    const rows = tickets.map((t) => [
      `"${t.ticketNumber}"`,
      `"${new Date(t.createdAt).toLocaleString()}"`,
      `"${t.name}"`,
      `"${t.email}"`,
      `"${t.studentId || "N/A"}"`,
      `"${t.category}"`,
      `"${(t.subject || "").replace(/"/g, '""')}"`,
      t.priority,
      t.status,
      t.resolvedAt ? `"${new Date(t.resolvedAt).toLocaleString()}"` : "N/A",
      `"${(t.message || "").replace(/"/g, '""')}"`,
      `"${(t.reply || "").replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `campus_support_tickets_${statusTab.toLowerCase()}_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Support tickets exported to CSV");
  };

  // Helpers
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "OPEN":
        return {
          bg: "bg-rose-500/10 text-rose-700 border-rose-500/30",
          dot: "bg-rose-500",
          label: "Open / Unassigned",
        };
      case "IN_PROGRESS":
        return {
          bg: "bg-amber-500/10 text-amber-700 border-amber-500/30",
          dot: "bg-amber-500",
          label: "In Progress",
        };
      case "RESOLVED":
        return {
          bg: "bg-emerald-500/10 text-emerald-700 border-emerald-500/30",
          dot: "bg-emerald-500",
          label: "Resolved",
        };
      case "CLOSED":
        return {
          bg: "bg-muted text-muted-foreground border-border/40",
          dot: "bg-muted-foreground",
          label: "Closed",
        };
      default:
        return {
          bg: "bg-muted text-muted-foreground border-border/40",
          dot: "bg-muted-foreground",
          label: status,
        };
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "URGENT":
        return "bg-rose-600 text-white";
      case "HIGH":
        return "bg-amber-500 text-slate-950";
      case "MEDIUM":
        return "bg-blue-500/20 text-blue-700";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header with Stats & Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
              Customer Support & Student Helpdesk
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-black">
              {stats.total} Inquiries
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            Resolve student order disputes, late courier complaints, payment issues, and dietary inquiries.
          </p>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-muted/60 rounded-sm border border-border/40 shrink-0">
          <button
            type="button"
            onClick={() => setStatusTab("ALL")}
            className={cn(
              "px-3 py-1.5 rounded-sm text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5",
              statusTab === "ALL"
                ? "bg-white text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <span>All Tickets</span>
            <span className="text-xs px-1.5 py-0.2 rounded-full bg-muted font-normal">
              {stats.total}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setStatusTab("OPEN")}
            className={cn(
              "px-3 py-1.5 rounded-sm text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5",
              statusTab === "OPEN"
                ? "bg-white text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <AlertCircle size={14} className="text-rose-500" />
            <span>Open</span>
            <span className="text-xs px-1.5 py-0.2 rounded-full bg-rose-500/10 text-rose-700 font-semibold">
              {stats.open}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setStatusTab("IN_PROGRESS")}
            className={cn(
              "px-3 py-1.5 rounded-sm text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5",
              statusTab === "IN_PROGRESS"
                ? "bg-white text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Clock size={14} className="text-amber-500" />
            <span>In Progress</span>
            <span className="text-xs px-1.5 py-0.2 rounded-full bg-amber-500/10 text-amber-700 font-semibold">
              {stats.inProgress}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setStatusTab("RESOLVED")}
            className={cn(
              "px-3 py-1.5 rounded-sm text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5",
              statusTab === "RESOLVED"
                ? "bg-white text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <CheckCircle size={14} className="text-emerald-500" />
            <span>Resolved</span>
            <span className="text-xs px-1.5 py-0.2 rounded-full bg-emerald-500/10 text-emerald-700 font-semibold">
              {stats.resolved}
            </span>
          </button>
        </div>
      </div>

      {/* 2. Control Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-3.5 bg-card rounded-sm border border-border/40 shadow-xs">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          {/* Search Input */}
          <div className="relative min-w-[220px] max-w-sm flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by ticket #, student, email, or message..."
              className="w-full pl-9 pr-3 py-2 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-sm text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30 transition-all font-medium"
            />
          </div>

          {/* Priority Filter */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 rounded-sm bg-muted/40 text-sm font-medium text-foreground border border-border/40 outline-none cursor-pointer"
          >
            <option value="ALL">All Priorities</option>
            <option value="URGENT">Urgent Priority</option>
            <option value="HIGH">High Priority</option>
            <option value="MEDIUM">Medium Priority</option>
            <option value="LOW">Low Priority</option>
          </select>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={fetchTickets}
            disabled={loading}
            className="p-2 rounded-sm bg-muted hover:bg-muted/80 text-foreground text-sm font-semibold border border-border/40 transition-all cursor-pointer shadow-2xs"
            title="Refresh tickets"
          >
            <RefreshCw size={15} className={cn(loading && "animate-spin text-primary")} />
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-sm bg-muted hover:bg-muted/80 text-foreground text-sm font-semibold border border-border/40 transition-all flex items-center gap-2 cursor-pointer shadow-2xs"
          >
            <Download size={15} />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => setIsNewTicketModalOpen(true)}
            className="px-4 py-2 rounded-sm bg-[#c34e31] hover:bg-[#a83c22] text-white text-sm font-bold transition-all shadow-xs flex items-center gap-2 border-0 cursor-pointer"
          >
            <Plus size={16} />
            <span>Log Ticket</span>
          </button>
        </div>
      </div>

      {/* 3. Tickets Table View */}
      {loading ? (
        <div className="py-24 text-center text-sm font-medium text-muted-foreground bg-card rounded-sm border border-border/40">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          Loading support tickets...
        </div>
      ) : tickets.length === 0 ? (
        <div className="py-20 text-center bg-card rounded-sm border border-border/40 p-6">
          <AlertCircle className="w-12 h-12 text-muted-foreground/40 mx-auto mb-3" />
          <h3 className="text-base font-bold text-foreground">No Tickets Found</h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">
            {searchQuery
              ? `No inquiries match "${searchQuery}".`
              : statusTab !== "ALL"
              ? `No tickets currently in ${statusTab} status.`
              : "All campus student inquiries have been resolved."}
          </p>
        </div>
      ) : (
        <div className="bg-card rounded-sm border border-border/40 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-muted/60 text-muted-foreground text-xs uppercase font-bold tracking-wider border-b border-border/40">
                  <th className="py-3 px-4">Ticket</th>
                  <th className="py-3 px-4">Student / Sender</th>
                  <th className="py-3 px-4">Category & Subject</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30 text-sm">
                {tickets.map((t) => {
                  const badge = getStatusBadge(t.status);
                  return (
                    <tr
                      key={t.id}
                      onClick={() => {
                        setSelectedTicket(t);
                        setReplyText(t.reply || "");
                      }}
                      className="hover:bg-muted/30 transition-colors group cursor-pointer"
                    >
                      {/* Ticket Number & Date */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <span className="font-mono font-bold text-foreground text-sm">
                            {t.ticketNumber}
                          </span>
                          <span className="text-xs text-muted-foreground mt-0.5">
                            {new Date(t.createdAt).toLocaleDateString([], {
                              month: "short",
                              day: "numeric",
                            })}{" "}
                            •{" "}
                            {new Date(t.createdAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                      </td>

                      {/* Student Info */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-foreground text-sm">{t.name}</span>
                          <span className="text-xs text-muted-foreground font-mono">
                            {t.studentId ? `ID: ${t.studentId}` : t.email}
                          </span>
                        </div>
                      </td>

                      {/* Category & Subject */}
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-[#c34e31] uppercase tracking-wide">
                            {t.category}
                          </span>
                          <span className="font-bold text-foreground line-clamp-1 mt-0.5">
                            {t.subject}
                          </span>
                          <span className="text-xs text-muted-foreground line-clamp-1">
                            {t.message}
                          </span>
                        </div>
                      </td>

                      {/* Priority */}
                      <td className="py-3.5 px-4">
                        <span
                          className={cn(
                            "px-2 py-0.5 rounded-sm text-xs font-bold uppercase",
                            getPriorityBadge(t.priority)
                          )}
                        >
                          {t.priority}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border",
                            badge.bg
                          )}
                        >
                          <span className={cn("w-2 h-2 rounded-full", badge.dot)} />
                          <span>{badge.label}</span>
                        </span>
                      </td>

                      {/* Actions */}
                      <td
                        className="py-3.5 px-4 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedTicket(t);
                              setReplyText(t.reply || "");
                            }}
                            className="p-1.5 rounded-sm bg-muted/60 hover:bg-muted text-foreground transition-colors border-0 cursor-pointer"
                            title="Inspect & Reply"
                          >
                            <Eye size={14} />
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeleteTarget(t)}
                            className="p-1.5 rounded-sm bg-muted/60 hover:bg-red-500/15 hover:text-red-600 text-muted-foreground transition-colors border-0 cursor-pointer"
                            title="Delete Ticket"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. MODAL: Ticket Detail & Resolution */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card w-full max-w-2xl rounded-sm p-6 shadow-xl border border-border/40 space-y-4 max-h-[92vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-start justify-between pb-3 border-b border-border/40">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-foreground text-lg">
                    {selectedTicket.ticketNumber}
                  </span>
                  <span
                    className={cn(
                      "px-2.5 py-0.5 rounded-full text-xs font-bold border",
                      getStatusBadge(selectedTicket.status).bg
                    )}
                  >
                    {getStatusBadge(selectedTicket.status).label}
                  </span>
                  <span
                    className={cn(
                      "px-2 py-0.5 rounded-sm text-xs font-bold uppercase",
                      getPriorityBadge(selectedTicket.priority)
                    )}
                  >
                    {selectedTicket.priority}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Logged on {new Date(selectedTicket.createdAt).toLocaleString()}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="w-7 h-7 rounded-full bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center transition-colors cursor-pointer border-0"
              >
                <X size={15} />
              </button>
            </div>

            {/* Student & Inquiry Meta */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3.5 bg-muted/40 rounded-sm border border-border/40 text-sm">
              <div className="space-y-1">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">
                  Student Details
                </span>
                <div className="font-bold text-foreground">{selectedTicket.name}</div>
                <div className="text-xs text-muted-foreground">Email: {selectedTicket.email}</div>
                {selectedTicket.studentId && (
                  <div className="text-xs text-primary font-semibold">
                    Campus ID: {selectedTicket.studentId}
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">
                  Category & Status
                </span>
                <div className="font-bold text-[#c34e31]">{selectedTicket.category}</div>
                <div className="text-xs text-muted-foreground">
                  Status: {selectedTicket.status} • Priority: {selectedTicket.priority}
                </div>
                {selectedTicket.resolvedAt && (
                  <div className="text-xs text-emerald-600 font-semibold">
                    Resolved: {new Date(selectedTicket.resolvedAt).toLocaleDateString()}
                  </div>
                )}
              </div>
            </div>

            {/* Inquiry Content */}
            <div className="space-y-2">
              <h4 className="text-base font-bold text-foreground">{selectedTicket.subject}</h4>
              <div className="p-3.5 rounded-sm bg-muted/30 border border-border/30 text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed">
                {selectedTicket.message}
              </div>
            </div>

            {/* Admin Response / Resolution Notes */}
            <div className="space-y-2 pt-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Helpdesk Resolution Notes / Reply
              </label>
              <textarea
                rows={3}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Enter notes on how this inquiry was resolved or reply drafted to the student..."
                className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 text-sm text-foreground outline-none border border-border/40 font-medium resize-none"
              />
              <button
                type="button"
                onClick={() => handleUpdateTicket({ reply: replyText })}
                disabled={isUpdatingTicket}
                className="px-3.5 py-1.5 rounded-sm bg-muted hover:bg-muted/80 text-foreground text-xs font-bold border border-border/40 cursor-pointer"
              >
                Save Notes
              </button>
            </div>

            {/* Quick Status Adjustments */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-border/40">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-muted-foreground">Update Status:</span>
                {["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"].map((st) => (
                  <button
                    key={st}
                    type="button"
                    disabled={selectedTicket.status === st || isUpdatingTicket}
                    onClick={() => handleUpdateTicket({ status: st })}
                    className={cn(
                      "px-2.5 py-1 rounded-sm text-xs font-bold transition-all border-0 cursor-pointer",
                      selectedTicket.status === st
                        ? "bg-primary text-white"
                        : "bg-muted hover:bg-muted/80 text-foreground"
                    )}
                  >
                    {st === "IN_PROGRESS" ? "In Progress" : st}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="px-4 py-1.5 rounded-sm bg-muted hover:bg-muted/80 text-foreground text-sm font-bold border-0 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. MODAL: Create New Ticket */}
      {isNewTicketModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card w-full max-w-lg rounded-sm p-6 shadow-xl border border-border/40 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-black text-foreground">
                  Log Campus Support Ticket
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Record a student inquiry, order delivery dispute, or dining feedback.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsNewTicketModalOpen(false)}
                className="w-7 h-7 rounded-full bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center transition-colors cursor-pointer border-0"
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">
                    Student / Customer Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newTicketForm.name}
                    onChange={(e) =>
                      setNewTicketForm({ ...newTicketForm, name: e.target.value })
                    }
                    placeholder="e.g. Alex Rivera"
                    className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none border border-border/40 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={newTicketForm.email}
                    onChange={(e) =>
                      setNewTicketForm({ ...newTicketForm, email: e.target.value })
                    }
                    placeholder="student@campus.edu"
                    className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none border border-border/40 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">
                    Student ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={newTicketForm.studentId}
                    onChange={(e) =>
                      setNewTicketForm({ ...newTicketForm, studentId: e.target.value })
                    }
                    placeholder="e.g. STU-2026-9041"
                    className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 text-base text-foreground outline-none border border-border/40 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">
                    Category
                  </label>
                  <select
                    value={newTicketForm.category}
                    onChange={(e) =>
                      setNewTicketForm({ ...newTicketForm, category: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 text-base font-medium text-foreground outline-none border border-border/40 cursor-pointer"
                  >
                    <option value="Order Issue">Order Delay / Delivery Issue</option>
                    <option value="Payment & Refunds">Payment & Smart Pay</option>
                    <option value="Food Quality & Allergens">Food Quality & Dietary</option>
                    <option value="Vendor Inquiry">Kitchen & Station Inquiry</option>
                    <option value="General Inquiry">General Question</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-1.5">
                  Subject *
                </label>
                <input
                  type="text"
                  required
                  value={newTicketForm.subject}
                  onChange={(e) =>
                    setNewTicketForm({ ...newTicketForm, subject: e.target.value })
                  }
                  placeholder="e.g. Missing curly fries in order ORD-941"
                  className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none border border-border/40 font-medium"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-1.5">
                  Details & Message *
                </label>
                <textarea
                  rows={3}
                  required
                  value={newTicketForm.message}
                  onChange={(e) =>
                    setNewTicketForm({ ...newTicketForm, message: e.target.value })
                  }
                  placeholder="Describe the student inquiry or dining issue..."
                  className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 text-base text-foreground outline-none border border-border/40 font-medium resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border/40">
                <button
                  type="button"
                  onClick={() => setIsNewTicketModalOpen(false)}
                  className="px-4 py-2 rounded-sm bg-muted hover:bg-muted/80 text-foreground text-sm font-bold transition-all border-0 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingNew}
                  className="px-5 py-2 rounded-sm bg-[#c34e31] hover:bg-[#a83c22] text-white text-sm font-bold transition-all shadow-xs border-0 cursor-pointer"
                >
                  {isSubmittingNew ? "Submitting..." : "Log Ticket"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. MODAL: Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card w-full max-w-md rounded-sm p-5 shadow-xl border border-border/40 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2 text-red-600 font-bold">
                <AlertTriangle size={18} />
                <h3 className="text-base text-foreground">Delete Support Ticket</h3>
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="w-7 h-7 rounded-full bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center transition-colors cursor-pointer border-0"
              >
                <X size={15} />
              </button>
            </div>

            <p className="text-sm text-muted-foreground">
              Are you sure you want to permanently delete ticket{" "}
              <strong className="text-foreground">{deleteTarget.ticketNumber}</strong> from{" "}
              <strong className="text-foreground">{deleteTarget.name}</strong>?
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-3.5 py-1.5 rounded-sm bg-muted hover:bg-muted/80 text-foreground text-sm font-bold border-0 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-4 py-1.5 rounded-sm bg-red-600 hover:bg-red-700 text-white text-sm font-bold border-0 cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 size={14} />
                <span>{isDeleting ? "Deleting..." : "Delete Ticket"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
