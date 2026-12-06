"use client";

import { useEffect, type ReactNode } from "react";

import { Icon } from "@/components/payroll/icons";

type ModalProps = {
  title: ReactNode;
  icon?: ReactNode;
  accent?: "bloom" | "lemon" | "white";
  maxWidth?: "max-w-md" | "max-w-lg" | "max-w-2xl";
  children: ReactNode;
  footer?: ReactNode;
  onClose: () => void;
};

const ACCENTS: Record<NonNullable<ModalProps["accent"]>, string> = {
  bloom: "border-line",
  lemon: "border-line",
  white: "border-line",
};

// ล็อกการเลื่อน body แบบนับจำนวน modal ที่เปิดอยู่
// กัน bug ที่ modal ซ้อนกัน (เช่น กล่องแก้ไข + กล่องยืนยันลบ) แล้วตอนปิด
// พร้อมกัน cleanup ของตัวในไป restore ค่า "hidden" ทับ ทำให้หน้าเว็บเลื่อนไม่ได้ค้าง
let bodyScrollLockCount = 0;
let originalBodyOverflow = "";

function lockBodyScroll() {
  if (typeof document === "undefined") return;

  if (bodyScrollLockCount === 0) {
    originalBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }

  bodyScrollLockCount += 1;
}

function unlockBodyScroll() {
  if (typeof document === "undefined") return;

  bodyScrollLockCount = Math.max(0, bodyScrollLockCount - 1);

  if (bodyScrollLockCount === 0) {
    document.body.style.overflow = originalBodyOverflow;
  }
}

export default function Modal({
  title,
  icon,
  accent = "bloom",
  maxWidth = "max-w-lg",
  children,
  footer,
  onClose,
}: ModalProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    lockBodyScroll();

    return () => unlockBodyScroll();
  }, []);

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-ink-deep/35 p-3 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={`animate-modal-in max-h-[90dvh] w-full ${maxWidth} space-y-4 overflow-y-auto overscroll-contain rounded-2xl border bg-white p-4 shadow-2xl sm:rounded-3xl sm:p-6 ${ACCENTS[accent]}`}
      >
        <div className="flex items-center justify-between border-b border-line pb-3">
          <h3 className="flex min-w-0 flex-1 items-center gap-2 text-lg font-bold text-ink-deep sm:text-xl">
            {icon}
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-lg p-1 text-muted transition hover:text-ink-deep"
            aria-label="ปิดหน้าต่าง"
          >
            <Icon name="x" className="h-6 w-6" />
          </button>
        </div>

        {children}

        {footer}
      </div>
    </div>
  );
}
