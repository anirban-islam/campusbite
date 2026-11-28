"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Mail,
  Search,
  Plus,
  Trash2,
  Download,
  X,
  CheckCircle,
  XCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  Send,
} from "@/lib/icons";
import { toast } from "@/components/ui";
import { cn } from "@/lib/utils";
import { Modal, ConfirmDeleteModal } from "@/components/ui/Modal";

interface SubscriberItem {
  id: string;
  email: string;
  isActive: boolean;
  createdAt: string;
}

export function DashboardSubscribersView() {
  const [subscribers, setSubscribers] = useState<SubscriberItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedSubscriber, setSelectedSubscriber] = useState<SubscriberItem | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [newEmail, setNewEmail] = useState("");

  const loadSubscribers = () => {
    setLoading(true);
    fetch("/api/admin/subscribers")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.subscribers) setSubscribers(data.subscribers);
      })
      .catch(() => {
        toast.error("Failed to load subscriber list");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadSubscribers();
  }, []);

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail || !newEmail.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }

    try {
      setActionLoading(true);
      const res = await fetch("/api/admin/subscribers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: newEmail }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(data.message || "Subscriber added successfully");
        setIsAddModalOpen(false);
        setNewEmail("");
        loadSubscribers();
      } else {
        toast.error(data.error || "Failed to add subscriber");
      }
    } catch {
      toast.error("Error adding subscriber");
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleStatus = async (sub: SubscriberItem) => {
    try {
      const res = await fetch("/api/admin/subscribers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: sub.id, isActive: !sub.isActive }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(data.message || "Subscriber status updated");
        setSubscribers((prev) =>
          prev.map((s) => (s.id === sub.id ? { ...s, isActive: !sub.isActive } : s))
        );
      } else {
        toast.error(data.error || "Failed to update subscriber status");
      }
    } catch {
      toast.error("Error updating status");
    }
  };

  const handleDelete = async () => {
    if (!selectedSubscriber) return;

    try {
      setActionLoading(true);
      const res = await fetch(`/api/admin/subscribers?id=${selectedSubscriber.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(`Removed ${selectedSubscriber.email} from subscriber list`);
        setIsDeleteModalOpen(false);
        setSubscribers((prev) => prev.filter((s) => s.id !== selectedSubscriber.id));
      } else {
        toast.error(data.error || "Failed to delete subscriber");
      }
    } catch {
      toast.error("Error deleting subscriber");
    } finally {
      setActionLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (filteredSubscribers.length === 0) {
      toast.error("No subscriber records to export");
      return;
    }

    const headers = ["ID", "Email", "Status", "Subscribed At"];
    const rows = filteredSubscribers.map((s) => [
      s.id,
      `"${s.email}"`,
      s.isActive ? "Active" : "Unsubscribed",
      `"${new Date(s.createdAt).toISOString()}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `campusbite-subscribers-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Exported ${filteredSubscribers.length} subscribers to CSV`);
  };

  // Filter & Search
  const filteredSubscribers = useMemo(() => {
    return subscribers.filter((s) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q || s.email.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === "ALL"
          ? true
          : statusFilter === "ACTIVE"
          ? s.isActive
          : !s.isActive;
      return matchesSearch && matchesStatus;
    });
  }, [subscribers, searchQuery, statusFilter]);

  // Pagination
  const totalItems = filteredSubscribers.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedSubscribers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredSubscribers.slice(start, start + pageSize);
  }, [filteredSubscribers, currentPage, pageSize]);

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-card rounded-sm p-6 border border-border/40 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-sm bg-[#c34e31]/10 text-[#c34e31] flex items-center justify-center shrink-0">
                <Mail size={22} />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground">
                  Newsletter & Perks Subscribers
                </h2>
                <p className="text-base text-muted-foreground mt-0.5">
                  Campus student discount recipients, weekly menu subscribers, and promo dispatch.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-base font-medium text-foreground bg-muted hover:bg-muted/80 rounded-sm transition-colors cursor-pointer border border-border/40"
              title="Export visible subscribers to CSV spreadsheet"
            >
              <Download size={16} className="text-muted-foreground" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setNewEmail("");
                setIsAddModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-base font-medium text-white bg-[#c34e31] hover:bg-[#c34e31]/90 rounded-sm transition-colors cursor-pointer shadow-xs"
            >
              <Plus size={18} />
              <span>Add Subscriber</span>
            </button>
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 pt-2 border-t border-border/30">
          <div className="sm:col-span-8 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by university email address..."
              className="w-full pl-10 pr-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none focus:ring-2 focus:ring-[#c34e31]/30 border border-border/40 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-0.5"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="sm:col-span-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setStatusFilter("ALL");
                setCurrentPage(1);
              }}
              className={cn(
                "flex-1 py-2 text-sm font-semibold rounded-sm transition-colors border cursor-pointer text-center",
                statusFilter === "ALL"
                  ? "bg-foreground text-background border-foreground"
                  : "bg-muted/40 text-muted-foreground border-border/40 hover:text-foreground"
              )}
            >
              All ({subscribers.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setStatusFilter("ACTIVE");
                setCurrentPage(1);
              }}
              className={cn(
                "flex-1 py-2 text-sm font-semibold rounded-sm transition-colors border cursor-pointer text-center",
                statusFilter === "ACTIVE"
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-muted/40 text-muted-foreground border-border/40 hover:text-foreground"
              )}
            >
              Active ({subscribers.filter((s) => s.isActive).length})
            </button>
            <button
              type="button"
              onClick={() => {
                setStatusFilter("INACTIVE");
                setCurrentPage(1);
              }}
              className={cn(
                "flex-1 py-2 text-sm font-semibold rounded-sm transition-colors border cursor-pointer text-center",
                statusFilter === "INACTIVE"
                  ? "bg-amber-600 text-white border-amber-600"
                  : "bg-muted/40 text-muted-foreground border-border/40 hover:text-foreground"
              )}
            >
              Paused ({subscribers.filter((s) => !s.isActive).length})
            </button>
          </div>
        </div>
      </div>

      {/* Subscribers Table */}
      {loading ? (
        <div className="py-24 text-center bg-card rounded-sm border border-border/40">
          <div className="inline-block animate-spin w-8 h-8 rounded-full border-3 border-[#c34e31] border-t-transparent mb-3" />
          <p className="text-base font-medium text-muted-foreground">
            Loading subscriber directory...
          </p>
        </div>
      ) : filteredSubscribers.length === 0 ? (
        <div className="py-20 text-center bg-card rounded-sm border border-border/40">
          <Mail className="w-12 h-12 text-muted-foreground/40 mx-auto mb-2" />
          <h3 className="text-lg font-semibold text-foreground">No subscribers found</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Try adjusting your search query or status filter.
          </p>
        </div>
      ) : (
        <div className="bg-card rounded-sm border border-border/40 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-base">
              <thead className="bg-muted/50 text-muted-foreground font-semibold border-b border-border/40 text-sm uppercase tracking-wide">
                <tr>
                  <th className="px-5 py-4">Subscriber Email</th>
                  <th className="px-5 py-4">Delivery Status</th>
                  <th className="px-5 py-4">Subscribed Date</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/20">
                {paginatedSubscribers.map((sub, idx) => {
                  const isEven = idx % 2 === 0;

                  return (
                    <tr
                      key={sub.id}
                      className={cn(
                        "transition-colors hover:bg-muted/40",
                        isEven ? "bg-transparent" : "bg-muted/15"
                      )}
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-sm bg-[#c34e31]/10 text-[#c34e31] flex items-center justify-center shrink-0">
                            <Mail size={18} />
                          </div>
                          <div>
                            <div className="font-semibold text-foreground text-base">
                              {sub.email}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              Weekly promo & special combo updates
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(sub)}
                          className={cn(
                            "inline-flex items-center gap-1.5 px-3 py-1 rounded-sm text-xs font-semibold border transition-colors cursor-pointer",
                            sub.isActive
                              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20"
                              : "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20 hover:bg-amber-500/20"
                          )}
                          title="Click to toggle active subscription status"
                        >
                          {sub.isActive ? (
                            <>
                              <CheckCircle size={13} /> Active Recipient
                            </>
                          ) : (
                            <>
                              <XCircle size={13} /> Unsubscribed / Paused
                            </>
                          )}
                        </button>
                      </td>

                      <td className="px-5 py-4 text-sm text-muted-foreground whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Clock size={14} className="text-muted-foreground/70" />
                          <span>{new Date(sub.createdAt).toLocaleDateString()}</span>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedSubscriber(sub);
                              setIsDeleteModalOpen(true);
                            }}
                            title="Remove Subscriber"
                            className="p-2 rounded-sm bg-red-500/10 hover:bg-red-500 hover:text-white text-red-600 transition-colors border border-red-500/20 cursor-pointer"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          <div className="p-5 border-t border-border/30 bg-muted/20 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 text-base text-muted-foreground">
              <span>
                Showing{" "}
                <strong className="text-foreground font-semibold">
                  {totalItems > 0 ? (currentPage - 1) * pageSize + 1 : 0}
                </strong>{" "}
                to{" "}
                <strong className="text-foreground font-semibold">
                  {Math.min(currentPage * pageSize, totalItems)}
                </strong>{" "}
                of <strong className="text-foreground font-semibold">{totalItems}</strong> subscribers
              </span>

              <div className="flex items-center gap-2 ml-2 border-l border-border/40 pl-3.5">
                <span className="hidden sm:inline text-sm text-muted-foreground">Per page:</span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="px-2.5 py-1 text-sm font-medium rounded-sm bg-background border border-border/40 text-foreground outline-none focus:ring-1 focus:ring-[#c34e31] cursor-pointer"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-sm bg-card border border-border/40 text-foreground disabled:opacity-40 disabled:cursor-not-allowed hover:bg-muted transition-colors cursor-pointer"
                title="Previous page"
              >
                <ChevronLeft size={18} />
              </button>

              <div className="flex items-center gap-1.5 px-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
                  .map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setCurrentPage(p)}
                      className={cn(
                        "w-9 h-9 rounded-sm text-sm font-semibold transition-colors border-0 cursor-pointer",
                        currentPage === p
                          ? "bg-[#c34e31] text-white shadow-xs"
                          : "bg-card hover:bg-muted text-foreground border border-border/30"
                      )}
                    >
                      {p}
                    </button>
                  ))}
              </div>

              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages || totalPages === 0}
                className="p-2 rounded-sm bg-card border border-border/40 text-foreground disabled:opacity-40 disabled:cursor-not-allowed hover:bg-muted transition-colors cursor-pointer"
                title="Next page"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Subscriber Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        maxWidth="md"
        title="Add Newsletter Subscriber"
        description="Add a student or faculty email address to receive weekly campus deals and specials."
      >
        <form onSubmit={handleAddSubmit} className="space-y-4 pt-2">
          <div>
            <label className="block text-sm font-semibold text-foreground mb-1.5">
              Email Address *
            </label>
            <input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="e.g. student@university.edu"
              className="w-full px-3.5 py-2.5 rounded-sm bg-muted/40 hover:bg-muted/60 focus:bg-background text-base text-foreground outline-none border border-border/40 focus:ring-2 focus:ring-[#c34e31]/30"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-border/30">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-foreground bg-muted hover:bg-muted/80 rounded-sm transition-colors border-0 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className="px-5 py-2 text-sm font-medium text-white bg-[#c34e31] hover:bg-[#c34e31]/90 active:scale-95 rounded-sm shadow-xs transition-all border-0 cursor-pointer flex items-center gap-2"
            >
              {actionLoading ? "Adding..." : "Add to List"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Remove Subscriber"
        itemName={selectedSubscriber ? selectedSubscriber.email : ""}
        itemType="email recipient"
        loading={actionLoading}
      />
    </div>
  );
}
