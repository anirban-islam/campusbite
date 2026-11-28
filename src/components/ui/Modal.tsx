"use client";

import React, { useEffect } from "react";
import { X, AlertTriangle } from "@/lib/icons";
import { cn } from "@/lib/utils";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl";
  className?: string;
  closeButtonVariant?: "default" | "danger";
}

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  maxWidth = "md",
  className,
  closeButtonVariant = "danger",
}: ModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const maxWidthClasses = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-xl",
    "2xl": "max-w-2xl",
  }[maxWidth];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      {/* Backdrop click */}
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      {/* Modal Dialog Box */}
      <div
        className={cn(
          "relative bg-card w-full rounded-sm p-5 shadow-xl border border-border/40 z-10 animate-in zoom-in-95 duration-200",
          maxWidthClasses,
          className
        )}
      >
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            {title && (
              <h3 className="text-lg font-bold text-foreground">
                {title}
              </h3>
            )}
            {description && (
              <p className="text-sm text-muted-foreground mt-0.5">
                {description}
              </p>
            )}
          </div>
          {/* Close button with rounded-full danger variant */}
          <button
            type="button"
            onClick={onClose}
            className={cn(
              "w-7 h-7 flex items-center justify-center rounded-full transition-colors border-0 cursor-pointer shrink-0",
              closeButtonVariant === "danger"
                ? "bg-red-500/10 hover:bg-red-500 text-red-600 hover:text-white"
                : "bg-muted text-muted-foreground hover:bg-red-500 hover:text-white"
            )}
            aria-label="Close modal"
          >
            <X size={15} />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  itemName?: string;
  itemType?: string;
  loading?: boolean;
}

export function ConfirmDeleteModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm Deletion",
  itemName,
  itemType = "user",
  loading = false,
}: ConfirmDeleteModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="sm"
      className="p-4"
      closeButtonVariant="danger"
    >
      <div className="flex items-center gap-2.5 mb-2 text-red-500">
        <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center shrink-0">
          <AlertTriangle size={17} className="text-red-500" />
        </div>
        <div>
          <h4 className="text-base font-bold text-foreground">{title}</h4>
          <p className="text-xs text-muted-foreground">This action cannot be undone.</p>
        </div>
      </div>

      <p className="text-sm text-muted-foreground mb-4 leading-normal">
        Are you sure you want to permanently delete {itemType}{" "}
        {itemName && <strong className="text-foreground font-semibold">"{itemName}"</strong>}?
      </p>

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="px-3.5 py-1.5 text-sm font-medium text-foreground bg-muted hover:bg-muted/80 rounded-sm transition-colors border-0 cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          className="px-4 py-1.5 text-sm font-medium text-white bg-red-600 hover:bg-red-700 active:scale-95 rounded-sm shadow-xs transition-all border-0 cursor-pointer flex items-center gap-1.5"
        >
          {loading ? "Deleting..." : "Delete Permanently"}
        </button>
      </div>
    </Modal>
  );
}
