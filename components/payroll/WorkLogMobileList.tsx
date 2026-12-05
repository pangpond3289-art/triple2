"use client";

import { Icon } from "@/components/payroll/icons";
import { round2 } from "@/lib/payroll-calc";
import {
  formatAmount,
  formatCurrency,
  formatDateTh,
} from "@/lib/payroll-format";
import type { WorkLogRow } from "@/lib/payroll-types";

type Props = {
  logs: WorkLogRow[];
  onEdit: (log: WorkLogRow) => void;
};

export default function WorkLogMobileList({ logs, onEdit }: Props) {
  return (
    <div className="block space-y-3 sm:hidden">
      {logs.map((log) => {
        const dayTotal = round2(log.normalAmount + log.otAmount);

        let badgeClass = "bg-emerald-100 text-emerald-800";
        let badgeLabel = "เต็มวัน";

        if (log.workType === "half") {
          badgeClass = "bg-amber-100 text-amber-800";
          badgeLabel = "ครึ่งวัน";
        } else if (log.workType === "none") {
          badgeClass = "bg-slate-100 text-slate-600";
          badgeLabel = "ไม่มี";
        }

        return (
          <div
            key={log.id}
            className="space-y-2 rounded-xl border-2 border-rose/40 bg-cream p-3.5 text-xs"
          >
            <div className="flex items-center justify-between border-b border-bloom/30 pb-2">
              <div className="flex items-center gap-1.5 text-sm font-extrabold text-ink-deep">
                <Icon name="calendar" className="h-4 w-4 text-rose" />
                {formatDateTh(log.date)}
              </div>
              <div className="flex items-center gap-1.5">
                <span
                  className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${badgeClass}`}
                >
                  {badgeLabel}
                </span>
                <button
                  type="button"
                  onClick={() => onEdit(log)}
                  className="rounded-lg p-1 text-sm text-rose transition hover:text-ink-deep"
                  aria-label={`แก้ไขรายการวันที่ ${log.date}`}
                >
                  <Icon name="pen" className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-0.5">
              <div>
                <span className="block text-[10px] text-slate-500">
                  สถานที่ / โครงการ
                </span>
                <span className="block truncate font-semibold text-rose-deep">
                  {log.site || "-"}
                </span>
              </div>
              <div>
                <span className="block text-[10px] text-slate-500">
                  หมายเหตุ
                </span>
                <span className="block truncate font-normal text-rose-deep">
                  {log.note || "-"}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5 border-t border-bloom/30 pt-2 text-center">
              <div className="rounded-lg border border-bloom/40 bg-white p-1.5">
                <span className="block text-[9px] text-slate-500">
                  ค่าแรงปกติ
                </span>
                <span className="font-bold text-ink-deep">
                  {formatAmount(log.normalAmount)}
                </span>
              </div>
              <div className="rounded-lg border border-bloom/40 bg-white p-1.5">
                <span className="block text-[9px] text-slate-500">
                  ค่า OT
                </span>
                <span className="font-bold text-[#786402]">
                  {formatAmount(log.otAmount)}
                </span>
              </div>
              <div className="rounded-lg border border-[#e2e88a] bg-lemon p-1.5">
                <span className="block text-[9px] font-bold text-[#574803]">
                  รวมวัน
                </span>
                <span className="font-extrabold text-ink-deep">
                  {formatCurrency(dayTotal)}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
