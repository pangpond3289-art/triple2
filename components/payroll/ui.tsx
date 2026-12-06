import type { ReactNode } from "react";

import { Icon } from "@/components/payroll/icons";

export const fieldClass =
  "w-full rounded-xl border border-line bg-white p-2.5 text-base font-medium text-ink outline-none transition placeholder:text-muted/70 focus:border-rose focus:ring-2 focus:ring-rose/15 sm:rounded-2xl sm:p-3 sm:text-base";

export const labelClass =
  "mb-1 block text-xs font-bold text-ink-deep sm:text-sm";

const buttonBase =
  "inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 sm:rounded-2xl";

export const primaryButtonClass = `${buttonBase} bg-lemon text-ink-deep shadow-sm hover:bg-lemon-deep`;
export const bloomButtonClass = `${buttonBase} bg-bloom text-rose-deep shadow-sm hover:bg-bloom-deep`;
export const ghostButtonClass = `${buttonBase} text-muted hover:bg-cream hover:text-ink-deep`;
export const dangerButtonClass = `${buttonBase} bg-[#fdeceb] text-[#b4544a] hover:bg-[#f9ddda]`;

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
