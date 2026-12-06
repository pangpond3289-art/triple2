"use client";

import { useEffect, useRef, useState } from "react";

import { Icon } from "@/components/payroll/icons";
import {
  ALL_PERIODS,
  getPeriodLabel,
  getPeriodRangeText,
} from "@/lib/payroll-calc";

type Props = {
  periods: string[];
  selected: string;
  currentPeriodKey: string;
  onSelect: (key: string) => void;
};

export default function PeriodDropdown({
  periods,
  selected,
  currentPeriodKey,
  onSelect,
}: Props) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleMouseDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleMouseDown);

    return () =>
      document.removeEventListener("mousedown", handleMouseDown);
  }, [open]);

  const label =
    !selected || selected === ALL_PERIODS
      ? "แสดงทุกงวด"
      : getPeriodLabel(selected);

  return (
    <div ref={containerRef} className="relative flex-1 sm:flex-none">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex w-full items-center justify-between gap-1.5 rounded-xl border border-bloom/60 bg-white px-3 py-2 text-xs font-bold text-ink-deep shadow-sm transition hover:bg-lemon sm:justify-start sm:text-base"
      >
        <span className="flex min-w-0 items-center gap-1.5">
          <Icon name="calendar" className="h-4 w-4 shrink-0 text-rose" />
          <span className="truncate">{label}</span>
        </span>
        <Icon
          name="chevron-down"
          className={`h-3.5 w-3.5 shrink-0 text-rose transition ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 max-h-80 w-72 max-w-[90vw] overflow-y-auto rounded-2xl border-2 border-bloom bg-white py-1 shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-bloom/50 bg-bloom/30 px-3.5 py-2 text-xs font-bold text-ink-deep">
            <span className="flex items-center gap-1">
              <Icon name="clock" className="h-3.5 w-3.5" />
              เลือกรอบงวดค่าแรง
            </span>
            <span className="text-[10px] font-normal text-rose-deep">
              (ตัดงวด 1 และ 16)
            </span>
          </div>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onSelect(ALL_PERIODS);
              setOpen(false);
            }}
            className={`flex w-full items-center justify-between border-b border-gray-100 px-3.5 py-2 text-left text-sm font-bold text-ink-deep hover:bg-bloom/20 ${
              selected === ALL_PERIODS
                ? "bg-lemon font-extrabold text-rose-deep"
                : ""
            }`}
          >
            <span>📊 แสดงทุกงวด/ทุกเดือน</span>
            {selected === ALL_PERIODS && (
              <Icon
                name="check-circle"
                className="h-4 w-4 text-emerald-600"
              />
            )}
          </button>

          {periods.map((key) => {
            const isCurrent = key === currentPeriodKey;
            const isSelected = key === selected;

            return (
              <button
                key={key}
                type="button"
                role="menuitem"
                onClick={() => {
                  onSelect(key);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between border-b border-gray-50 px-3.5 py-2 text-left text-xs font-semibold text-ink-deep hover:bg-bloom/20 ${
                  isSelected
                    ? "bg-lemon font-bold text-rose-deep"
                    : ""
                }`}
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold text-ink-deep sm:text-sm">
                    {getPeriodLabel(key)}
                  </span>
                  <span className="text-[10px] text-slate-500">
                    ({getPeriodRangeText(key)})
                  </span>
                  {isCurrent && (
                    <span className="rounded-full bg-bloom px-1.5 py-0.5 text-[9px] font-bold text-rose-deep">
                      งวดปัจจุบัน
                    </span>
                  )}
                </div>
                {isSelected && (
                  <Icon
                    name="check-circle"
                    className="ml-1 h-3.5 w-3.5 shrink-0 text-emerald-600"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
