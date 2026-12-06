"use client";

import { Icon } from "@/components/payroll/icons";
import { bloomButtonClass } from "@/components/payroll/ui";
import {
  getPeriodKeyFromDate,
  getPeriodLabel,
  round2,
  sortByDateDesc,
} from "@/lib/payroll-calc";
import {
  formatCurrency,
  formatDateShortTh,
  formatDateTh,
} from "@/lib/payroll-format";
import type { AdvanceRow, EmployeeRow } from "@/lib/payroll-types";

import Modal from "./Modal";

type Props = {
  employee: EmployeeRow;
  advances: AdvanceRow[];
  periodLabel: string;
  allPeriods?: boolean;
  onClose: () => void;
  onEditAdvance: (advance: AdvanceRow) => void;
};

type PeriodGroup = {
  key: string;
  label: string;
  items: AdvanceRow[];
  total: number;
};

export default function AdvanceHistoryModal({
  employee,
  advances,
  periodLabel,
  allPeriods = false,
  onClose,
  onEditAdvance,
}: Props) {
  const sorted = sortByDateDesc(advances);
  const total = round2(
    sorted.reduce((sum, advance) => sum + advance.amount, 0),
  );

  const groups: PeriodGroup[] = [];

  for (const advance of sorted) {
    const key = getPeriodKeyFromDate(advance.date) || "unknown";
    const last = groups[groups.length - 1];

    if (last && last.key === key) {
      last.items.push(advance);
      last.total = round2(last.total + advance.amount);
    } else {
      groups.push({
        key,
        label:
          key === "unknown" ? "ไม่ระบุงวด" : getPeriodLabel(key),
        items: [advance],
        total: advance.amount,
      });
    }
  }

  const showGroups = allPeriods || groups.length > 1;

  return (
    <Modal
      title={
        <span className="flex flex-col sm:block">
          <span>ประวัติเบิกล่วงหน้า</span>
          <span className="mt-0.5 block text-base font-bold text-rose-deep sm:mt-0 sm:inline sm:text-xl">
            <span className="hidden sm:inline">:&nbsp;</span>
            {employee.nickname || employee.name}
          </span>
        </span>
      }
      icon={<Icon name="clock" className="h-5 w-5 text-rose" />}
      maxWidth="max-w-2xl"
      onClose={onClose}
      footer={
        <div className="flex justify-end border-t border-bloom/40 pt-3">
          <button
            type="button"
            onClick={onClose}
            className={bloomButtonClass}
          >
            ปิดหน้าต่าง
          </button>
        </div>
      }
    >
      <p className="text-xs font-semibold text-rose-deep">
        งวด: {periodLabel}
      </p>

      {sorted.length === 0 ? (
        <div className="rounded-2xl border border-bloom/50 bg-cream p-6 text-center text-xs font-medium text-rose-deep sm:p-8 sm:text-sm">
          ไม่มีประวัติการเบิกเงินล่วงหน้าในงวดนี้
        </div>
      ) : (
        <>
          {/* มือถือ: แถวสั้น แตะเพื่อดูรายละเอียด */}
          <div className="space-y-3 sm:hidden">
            {groups.map((group) => (
              <div key={group.key}>
                {showGroups && (
                  <div className="mb-1.5 flex items-center justify-between gap-2 px-1 text-[11px] font-bold leading-snug text-rose-deep">
                    <span className="truncate">{group.label}</span>
                    <span className="shrink-0">
                      {formatCurrency(group.total)}
                    </span>
                  </div>
                )}

                <div className="divide-y divide-bloom/30 overflow-hidden rounded-2xl border-2 border-bloom/50 bg-white">
                  {group.items.map((advance) => (
                    <button
                      key={advance.id}
                      type="button"
                      onClick={() => onEditAdvance(advance)}
                      aria-label={`แก้ไขรายการเบิกวันที่ ${advance.date}`}
                      className="flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left transition active:bg-cream"
                    >
                      <span className="min-w-0">
                        <span className="block text-sm font-bold leading-snug text-ink-deep">
                          เบิกเงินล่วงหน้า
                        </span>
                        <span className="mt-1 block text-[11px] font-medium leading-snug text-muted">
                          {formatDateShortTh(advance.date)}
                        </span>
                      </span>

                      <span className="flex shrink-0 items-center gap-1">
                        <span className="whitespace-nowrap text-sm font-extrabold text-expense">
                          −{formatCurrency(advance.amount)}
                        </span>
                        <Icon
                          name="chevron-right"
                          className="h-4 w-4 text-muted/70"
                        />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <div className="flex items-center justify-between rounded-2xl bg-lemon px-3.5 py-3">
              <span className="text-xs font-bold text-ink-deep">
                {allPeriods
                  ? "รวมการเบิกทั้งหมด"
                  : "รวมการเบิกงวดนี้"}
              </span>
              <span className="text-base font-black text-expense">
                {formatCurrency(total)}
              </span>
            </div>
          </div>

          {/* เดสก์ท็อป: ตารางเดิม */}
          <div className="hidden overflow-x-auto rounded-2xl border-2 border-bloom/50 shadow-sm sm:block">
            <table className="w-full min-w-[420px] border-collapse text-left">
              <thead>
                <tr className="bg-bloom text-xs font-bold text-ink-deep sm:text-sm">
                  <th className="whitespace-nowrap border-r border-bloom-deep p-3 text-center">
                    วันที่เบิก
                  </th>
                  <th className="whitespace-nowrap border-r border-bloom-deep p-3 text-right">
                    จำนวนเงิน
                  </th>
                  <th className="p-3">รายละเอียด</th>
                  <th className="whitespace-nowrap p-3 text-center">
                    จัดการ
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bloom/30 text-xs font-medium sm:text-sm">
                {sorted.map((advance) => (
                  <tr
                    key={advance.id}
                    className="bg-white text-ink-deep transition hover:bg-bloom/10"
                  >
                    <td className="whitespace-nowrap p-3 text-center font-bold">
                      {formatDateTh(advance.date)}
                    </td>
                    <td className="whitespace-nowrap p-3 text-right font-extrabold text-rose-dark">
                      {formatCurrency(advance.amount)}
                    </td>
                    <td className="break-words p-3 text-slate-600">
                      {advance.note || "-"}
                    </td>
                    <td className="whitespace-nowrap p-3 text-center">
                      <button
                        type="button"
                        onClick={() => onEditAdvance(advance)}
                        className="rounded-lg p-1.5 text-rose transition hover:bg-bloom/40 hover:text-ink-deep"
                        title="แก้ไข / ลบ"
                        aria-label={`แก้ไขรายการเบิกวันที่ ${advance.date}`}
                      >
                        <Icon name="pen" className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-bloom bg-cream text-xs font-extrabold text-ink-deep sm:text-sm">
                  <td className="p-3 text-center">รวมการเบิกงวดนี้</td>
                  <td className="whitespace-nowrap p-3 text-right text-sm text-rose-dark sm:text-base">
                    {formatCurrency(total)}
                  </td>
                  <td colSpan={2} />
                </tr>
              </tfoot>
            </table>
          </div>
        </>
      )}
    </Modal>
  );
}
