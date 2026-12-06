import type { ReactNode } from "react";

import { Icon } from "@/components/payroll/icons";

export const fieldClass =
  "w-full rounded-xl border-2 border-bloom bg-cream p-2.5 text-sm font-medium text-ink outline-none transition focus:border-rose sm:rounded-2xl sm:p-3 sm:text-base";

export const labelClass =
  "mb-1 block text-xs font-bold text-ink-deep sm:text-sm";

const buttonBase =
  "inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50 sm:rounded-2xl";

export const primaryButtonClass = `${buttonBase} border-2 border-white bg-lemon text-ink-deep shadow-sm hover:bg-lemon-deep`;
export const bloomButtonClass = `${buttonBase} border-2 border-white bg-bloom text-ink-deep shadow-sm hover:bg-bloom-deep`;
export const ghostButtonClass = `${buttonBase} text-slate-600 hover:bg-bloom/30`;
export const dangerButtonClass = `${buttonBase} bg-rose-100 text-rose-700 hover:bg-rose-200`;

type FieldProps = {
  label: ReactNode;
  children: ReactNode;
  className?: string;
};

export function Field({ label, children, className }: FieldProps) {
  return (
    <div className={className}>
      <label className={labelClass}>{label}</label>
      {children}
    </div>
  );
}

export function Spinner({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <Icon name="spinner" className={`${className} animate-spin`} />
  );
}
