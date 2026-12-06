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
            className="grid w-full grid-cols-[72px_minmax(0,1fr)_auto_16px] items-center gap-x-2.5 px-3.5 py-3 text-left transition active:bg-cream"
          >
            <span className="text-xs font-extrabold leading-tight text-ink-deep">
              {formatDateShortTh(log.date)}
            </span>

            <span className="min-w-0">
              <span className="block truncate text-sm font-bold leading-tight text-ink-deep">
                {log.site || "ค่าแรงปกติ"}
              </span>
              <span className="mt-1 flex min-w-0 items-center gap-1 text-[11px] font-medium leading-tight text-muted">
                <span
                  className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full ${getWorkTypeDot(
                    log,
                  )}`}
                />
                <span className="shrink-0">{getWorkTypeLabel(log)}</span>
                {otLabel && (
                  <>
                    <span className="shrink-0">·</span>
                    <span className="truncate">{otLabel}</span>
                  </>
                )}
              </span>
            </span>

            <span className="whitespace-nowrap text-sm font-extrabold text-ink-deep">
              {formatCurrency(dayTotal)}
            </span>

            <Icon
              name="chevron-right"
              className="h-4 w-4 text-muted/70"
            />
          </button>
        );
      })}
    </div>
  );
}
