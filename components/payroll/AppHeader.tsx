"use client";

import { useEffect, useRef, useState } from "react";

import { Icon } from "@/components/payroll/icons";
import PeriodDropdown from "@/components/payroll/PeriodDropdown";

type Props = {
  periods: string[];
  selectedPeriod: string;
  currentPeriodKey: string;
  onSelectPeriod: (key: string) => void;
  onAddEmployee: () => void;
  onViewEmployees: () => void;
};

export default function AppHeader({
  periods,
  selectedPeriod,
  currentPeriodKey,
  onSelectPeriod,
  onAddEmployee,
  onViewEmployees,
}: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-30 border-b-2 border-white/90 bg-bloom text-ink-deep shadow-[0_4px_14px_rgba(163,34,57,0.08)]">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2.5 px-4 py-2.5 md:flex-row md:gap-4 sm:px-6 sm:py-3.5 lg:px-8">
        <div className="flex w-full items-center gap-2.5 text-left md:w-auto sm:gap-3">
          <div ref={menuRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label="เปิดเมนูข้อมูลพนักงาน"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-rose shadow-sm transition hover:bg-lemon focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose sm:h-12 sm:w-12"
            >
              <Icon name="wallet" className="h-6 w-6 sm:h-7 sm:w-7" />
            </button>
            {menuOpen && (
              <div
                role="menu"
                className="absolute left-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-2xl border-2 border-bloom bg-white p-1.5 shadow-xl"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onViewEmployees();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-ink-deep transition hover:bg-bloom/30"
                >
                  <Icon name="user" className="h-4 w-4 text-rose" />
                  ดูข้อมูลพนักงาน
                </button>
              </div>
            )}
          </div>
          <div className="min-w-0">
            <h1 className="text-lg font-black leading-[1.12] text-ink-deep sm:text-2xl">
              ระบบบันทึกค่าแรงพนักงาน
            </h1>
          </div>
        </div>

        <div className="flex w-full items-center justify-between gap-2 md:w-auto md:justify-end">
          <button
            type="button"
            onClick={onAddEmployee}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-bloom/60 bg-white px-3 py-2 text-xs font-bold text-ink-deep shadow-sm transition hover:bg-lemon sm:flex-none sm:text-base"
          >
            <Icon name="user-plus" className="h-4 w-4 text-rose" />
            <span>เพิ่มพนักงาน</span>
          </button>

          <PeriodDropdown
            periods={periods}
            selected={selectedPeriod}
            currentPeriodKey={currentPeriodKey}
            onSelect={onSelectPeriod}
          />
        </div>
      </div>
    </header>
  );
}
