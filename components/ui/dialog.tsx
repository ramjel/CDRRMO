"use client";

import { useState, useEffect, useRef } from "react";
import { X } from "lucide-react";
import { Button } from "./button";
import { cn } from "@/lib/utils";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg";
}

export function Dialog({ open, onClose, title, description, children, size = "md" }: DialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    if (open) {
      document.addEventListener("keydown", handleEscape);
    }
    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open, onClose]);

  if (!open) return null;

  const sizes = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        className={cn(
          "bg-white rounded-lg shadow-xl w-full",
          sizes[size]
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
            {description && (
              <p className="mt-1 text-sm text-gray-600">{description}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
}

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "default" | "danger";
  requireInput?: boolean;
  inputPlaceholder?: string;
  inputLabel?: string;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "default",
  requireInput = false,
  inputPlaceholder,
  inputLabel,
}: ConfirmDialogProps) {
  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open && requireInput && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open, requireInput]);

  const handleConfirm = () => {
    if (requireInput && !inputValue.trim()) {
      return;
    }
    onConfirm();
    setInputValue("");
  };

  return (
    <Dialog open={open} onClose={onClose} title={title} description={message} size="md">
      {requireInput && (
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {inputLabel || "Reason"}
          </label>
          <textarea
            ref={inputRef as any}
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-base min-h-[100px]"
            placeholder={inputPlaceholder || "Enter reason..."}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            required
          />
        </div>
      )}
      <div className="flex gap-3 justify-end">
        <Button variant="outline" onClick={onClose}>
          {cancelText}
        </Button>
        <Button
          variant={variant === "danger" ? "danger" : "default"}
          onClick={handleConfirm}
          disabled={requireInput && !inputValue.trim()}
        >
          {confirmText}
        </Button>
      </div>
    </Dialog>
  );
}

