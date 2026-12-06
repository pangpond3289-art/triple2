"use client";

import { Icon } from "@/components/payroll/icons";
import { round2 } from "@/lib/payroll-calc";
import {
  formatCurrency,
  formatDateShortTh,
} from "@/lib/payroll-format";
import type { WorkLogRow } from "@/lib/payroll-types";

type Props = {
  logs: WorkLogRow[];
  onEdit: (log: WorkLogRow) => void;
};

function getWorkTypeLabel(log: WorkLogRow): string {
  if (log.workType === "half") return "ครึ่งวัน";
  if (log.workType === "none") return "ไม่มีงาน";
  return "เต็มวัน";
}

function getWorkTypeDot(log: WorkLogRow): string {
  if (log.workType === "half") return "bg-amber-400";
  if (log.workType === "none") return "bg-muted";
  return "bg-income";
}

/** ใช้หมายเหตุ OT ที่ระบบสร้างให้ เช่น "OT 2 ชม. 30 นาที" */
function getOtLabel(log: WorkLogRow): string {
  if (log.otAmount <= 0) return "";

  const note = log.note.trim();

  return /^OT\b/i.test(note) ? note : "OT";
}

export default function WorkLogMobileList({ logs, onEdit }: Props) {
  return (
    <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white sm:hidden">
      {logs.map((log) => {
        const dayTotal = round2(log.normalAmount + log.otAmount);
        const otLabel = getOtLabel(log);

        return (
          <button
            key={log.id}
            type="button"
            onClick={() => onEdit(log)}
            aria-label={`แก้ไขรายการวันที่ ${log.date}`}
            className="flex w-full items-center gap-x-2 px-3.5 py-3 text-left transition active:bg-cream"
          >
            <span className="w-16 shrink-0 text-xs font-extrabold leading-snug text-ink-deep">
              {formatDateShortTh(log.date)}
            </span>

            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-bold leading-snug text-ink-deep">
                {log.site || "ค่าแรงปกติ"}
              </span>
              <span className="mt-0.5 flex flex-wrap items-center gap-x-1 gap-y-0.5 text-[11px] font-medium leading-snug text-muted">
                <span
                  className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full ${getWorkTypeDot(
                    log,
                  )}`}
                />
                <span className="shrink-0">{getWorkTypeLabel(log)}</span>
                {otLabel && (
                  <span className="inline-flex min-w-0 items-center gap-x-1">
                    <span className="shrink-0">·</span>
                    <span className="min-w-0 break-words">{otLabel}</span>
                  </span>
                )}
              </span>
            </span>

            <span className="shrink-0 whitespace-nowrap text-sm font-extrabold text-ink-deep">
              {formatCurrency(dayTotal)}
            </span>

            <Icon
              name="chevron-right"
              className="h-4 w-4 shrink-0 text-muted/70"
            />
          </button>
        );
      })}
    </div>
  );
}
