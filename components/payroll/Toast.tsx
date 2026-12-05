"use client";

import { useEffect } from "react";

import { Icon, type IconName } from "@/components/payroll/icons";
import type { ToastMessage, ToastType } from "@/components/payroll/types";

const STYLES: Record<ToastType, { className: string; icon: IconName }> = {
  success: {
    className: "bg-emerald-600 text-white",
    icon: "check-circle",
  },
  error: {
    className: "bg-rose-600 text-white",
    icon: "alert-circle",
  },
  warning: {
    className: "bg-amber-500 text-white",
    icon: "warning",
  },
};

type Props = {
  toast: ToastMessage | null;
  onDismiss: () => void;
};

export default function Toast({ toast, onDismiss }: Props) {
  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(onDismiss, 3500);

    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const style = STYLES[toast.type];

  return (
    <div
      role="status"
      aria-live="polite"
      className={`animate-toast-in fixed bottom-4 left-4 right-4 z-[100] flex items-center justify-center gap-2.5 rounded-2xl px-4 py-3 text-xs font-bold shadow-2xl sm:left-auto sm:right-5 sm:justify-start sm:text-sm ${style.className}`}
    >
      <Icon name={style.icon} className="h-5 w-5 shrink-0" />
      <span>{toast.message}</span>
    </div>
  );
}
