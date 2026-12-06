"use client";

import { Icon } from "@/components/payroll/icons";
import WorkLogMobileList from "@/components/payroll/WorkLogMobileList";
import WorkLogTable from "@/components/payroll/WorkLogTable";
import { summarizeEmployee } from "@/lib/payroll-calc";
import { formatCurrency } from "@/lib/payroll-format";
import type {
  AdvanceRow,
  EmployeeRow,
  WorkLogRow,
} from "@/lib/payroll-types";

type Props = {
  employee: EmployeeRow;
  logs: WorkLogRow[];
  advances: AdvanceRow[];
  onEditEmployee: () => void;
  onEditWork: (log: WorkLogRow) => void;
  onOpenAdvanceHistory: () => void;
  onExport: () => void;
};

export default function EmployeeCard({
  employee,
  logs,
  advances,
  onEditEmployee,
  onEditWork,
  onOpenAdvanceHistory,
  onExport,
}: Props) {
  const summary = summarizeEmployee(logs, advances);
  const displayName = employee.nickname || employee.name;

  return (
    <div className="space-y-3 overflow-hidden rounded-3xl border border-line bg-white p-3.5 shadow-sm sm:space-y-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line pb-3 sm:flex-nowrap sm:items-center sm:gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-bloom text-rose-deep sm:h-12 sm:w-12">
            <Icon name="user" className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-[15px] font-extrabold leading-tight text-ink-deep sm:text-2xl">
              <span className="hidden sm:inline">ตารางบันทึกค่าแรง : </span>
              {displayName}
            </h2>
            <p className="mt-0.5 truncate text-[11px] font-medium text-muted sm:text-xs">
              {[employee.fullName, employee.position]
                .filter(Boolean)
                .join(" · ")}
              {employee.idCard ? (
                <span className="hidden sm:inline">
                  {" "}
                  · ID: {employee.idCard}
                </span>
              ) : null}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onExport}
            className="flex items-center justify-center gap-1 rounded-xl border border-line bg-white px-2 py-2 text-[10px] font-bold text-ink-deep transition hover:bg-cream active:scale-[0.98] sm:gap-1.5 sm:px-3 sm:text-xs"
          >
            <Icon name="image" className="h-3.5 w-3.5 text-rose sm:h-4 sm:w-4" />
            บันทึกรูป
          </button>
          <button
            type="button"
            onClick={onEditEmployee}
            className="flex items-center justify-center gap-1 rounded-xl border border-line bg-white px-2 py-2 text-[10px] font-bold text-ink-deep transition hover:bg-cream active:scale-[0.98] sm:gap-1.5 sm:px-3 sm:text-xs"
          >
            <Icon name="pen" className="h-3.5 w-3.5 text-rose sm:h-4 sm:w-4" />
            <span className="sm:hidden">แก้ไข</span>
            <span className="hidden sm:inline">แก้ไขพนักงาน</span>
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {logs.length === 0 ? (
          <div className="rounded-2xl border border-line bg-cream/60 p-5 text-center text-xs font-medium text-muted sm:p-6 sm:text-sm">
            ยังไม่มีข้อมูลการทำงานในงวดนี้
          </div>
        ) : (
          <>
            <WorkLogMobileList logs={logs} onEdit={onEditWork} />
            <WorkLogTable
              logs={logs}
              summary={summary}
              onEdit={onEditWork}
            />
          </>
        )}
      </div>

      {/* สรุปสำหรับมือถือ: รวมทั้งงวด / เบิก / ต้องจ่าย */}
      <div className="sm:hidden">
        <div className="grid grid-cols-[0.95fr_1.2fr_1.05fr] items-stretch gap-1 rounded-2xl border border-line bg-cream/60 p-1">
          <div className="min-w-0 px-1.5 py-2">
            <span className="block text-[10px] font-semibold leading-tight text-muted">
              รวมทั้งงวด
            </span>
            <span className="mt-0.5 block truncate text-sm font-extrabold text-ink-deep">
              {formatCurrency(summary.workTotal)}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenAdvanceHistory}
            className="min-w-0 rounded-xl px-1.5 py-2 text-left transition active:bg-white"
            aria-label="ดูประวัติเบิกเงินล่วงหน้า"
          >
            <span className="flex items-center gap-0.5 text-[10px] font-semibold leading-tight text-muted">
              <span className="min-w-0 truncate">เบิกเงินล่วงหน้า</span>
              <Icon
                name="chevron-right"
                className="h-3 w-3 shrink-0"
              />
            </span>
            <span className="mt-0.5 block truncate text-sm font-extrabold text-expense">
              {formatCurrency(summary.totalAdvance)}
            </span>
          </button>

          <div className="min-w-0 rounded-xl bg-lemon px-2 py-2 text-right">
            <span className="block text-[10px] font-bold leading-tight text-ink-deep">
              ต้องจ่าย
            </span>
            <span className="mt-0.5 block truncate text-[15px] font-black text-ink-deep">
              {formatCurrency(summary.remainingPay)}
            </span>
          </div>
        </div>
      </div>

      {/* สรุปสำหรับเดสก์ท็อป */}
      <div className="hidden gap-2.5 pt-1 sm:grid sm:grid-cols-3 sm:gap-3 sm:pt-2">
        <button
          type="button"
          onClick={onOpenAdvanceHistory}
          aria-label="ดูประวัติเบิกเงินล่วงหน้า"
          className="group flex w-full items-center justify-between rounded-2xl border border-line bg-bloom/40 p-4 text-left shadow-sm transition hover:bg-bloom/60"
        >
          <div className="flex items-center gap-2">
            <Icon name="hand-coins" className="h-5 w-5 text-rose" />
            <span className="text-sm font-bold text-rose-deep">
              เบิกล่วงหน้า
            </span>
          </div>
          <span className="text-lg font-extrabold text-expense transition group-hover:scale-105">
            {summary.totalAdvance > 0 ? "-" : ""}
            {formatCurrency(summary.totalAdvance)}
          </span>
        </button>

        <div className="flex items-center justify-between rounded-2xl border border-lemon-deep/70 bg-lemon p-4 text-ink-deep shadow-sm sm:col-span-2">
          <span className="text-base font-bold">สุทธิต้องจ่ายจริง</span>
          <span className="block text-2xl font-black">
            {formatCurrency(summary.remainingPay)}
          </span>
        </div>
      </div>
    </div>
  );
}
