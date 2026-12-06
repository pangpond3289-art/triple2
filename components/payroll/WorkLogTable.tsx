"use client";

import { Icon } from "@/components/payroll/icons";
import { round2, type EmployeeSummary } from "@/lib/payroll-calc";
import {
  formatAmount,
  formatCurrency,
  formatDateTh,
} from "@/lib/payroll-format";
import type { WorkLogRow } from "@/lib/payroll-types";

type Props = {
  logs: WorkLogRow[];
  summary: EmployeeSummary;
  onEdit: (log: WorkLogRow) => void;
};

export default function WorkLogTable({ logs, summary, onEdit }: Props) {
  return (
    <div className="hidden overflow-x-auto rounded-2xl border-2 border-bloom/70 bg-white shadow-[0_5px_16px_rgba(163,34,57,0.07)] md:block">
      <table className="w-full min-w-[700px] table-fixed border-collapse text-left">
        <thead>
          <tr className="bg-bloom text-sm text-ink-deep">
            <th
              rowSpan={2}
              className="w-28 whitespace-nowrap border-b border-r border-bloom-deep p-3 text-center align-middle font-bold"
            >
              วันที่
            </th>
            <th
              rowSpan={2}
              className="w-36 whitespace-nowrap border-b border-r border-bloom-deep p-3 text-center align-middle font-bold"
            >
              สถานที่ทำงาน
            </th>
            <th
              colSpan={2}
              className="border-b border-bloom-deep bg-bloom-deep/40 p-1.5 text-center font-bold"
            >
              ค่าแรงปกติ
            </th>
            <th
              rowSpan={2}
              className="w-24 whitespace-nowrap border-b border-l border-bloom-deep p-3 text-center align-middle font-bold"
            >
              ค่า OT
            </th>
            <th
              rowSpan={2}
              className="w-28 whitespace-nowrap border-b border-l border-bloom-deep p-3 text-center align-middle font-bold"
            >
              รวมเป็นเงิน
            </th>
            <th
              rowSpan={2}
              className="border-b border-l border-bloom-deep p-3 text-center align-middle font-bold"
            >
              หมายเหตุ
            </th>
            <th
              rowSpan={2}
              className="w-16 whitespace-nowrap border-b border-l border-bloom-deep p-3 text-center align-middle font-bold"
            >
              แก้ไข
            </th>
          </tr>
          <tr className="bg-bloom text-xs text-ink-deep">
            <th className="w-24 whitespace-nowrap border-b border-r border-bloom-deep p-2 text-center font-bold">
              เต็มวัน
            </th>
            <th className="w-24 whitespace-nowrap border-b border-bloom-deep p-2 text-center font-bold">
              ครึ่งวัน
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-bloom/30 text-base font-medium">
          {logs.map((log) => {
            const dayTotal = round2(log.normalAmount + log.otAmount);
            const isHalf = log.workType === "half";
            const isNone = log.workType === "none";

            return (
              <tr
                key={log.id}
                className="bg-white text-ink-deep transition hover:bg-bloom/10"
              >
                <td className="whitespace-nowrap p-3 text-center text-sm font-bold">
                  {formatDateTh(log.date)}
                </td>
                <td className="break-words p-3 text-center text-sm font-semibold text-rose-deep">
                  {log.site || "-"}
                </td>
                <td className="whitespace-nowrap p-3 text-center">
                  {!isHalf && !isNone
                    ? formatAmount(log.normalAmount)
                    : "-"}
                </td>
                <td className="whitespace-nowrap p-3 text-center">
                  {isHalf ? formatAmount(log.normalAmount) : "-"}
                </td>
                <td className="whitespace-nowrap p-3 text-center font-semibold text-[#786402]">
                  {formatAmount(log.otAmount)}
                </td>
                <td className="whitespace-nowrap p-3 text-center font-extrabold">
                  {formatCurrency(dayTotal)}
                </td>
                <td className="break-words p-3 text-center text-sm text-rose-deep">
                  {log.note || "-"}
                </td>
                <td className="whitespace-nowrap p-3 text-center">
                  <button
                    type="button"
                    onClick={() => onEdit(log)}
                    className="rounded-lg p-2 text-rose transition hover:bg-bloom/30 hover:text-ink-deep"
                    aria-label={`แก้ไขรายการวันที่ ${log.date}`}
                  >
                    <Icon name="pen" className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>

        <tfoot>
          <tr className="border-t-2 border-bloom bg-cream text-sm font-extrabold text-ink-deep">
            <td colSpan={2} className="p-3 text-center">
              รวมเป็นเงิน
            </td>
            <td className="p-3 text-center">
              {formatCurrency(summary.normalFullSum)}
            </td>
            <td className="p-3 text-center">
              {formatCurrency(summary.normalHalfSum)}
            </td>
            <td className="p-3 text-center">
              {formatCurrency(summary.otSum)}
            </td>
            <td className="bg-bloom/50 p-3 text-center text-base">
              {formatCurrency(summary.workTotal)}
            </td>
            <td colSpan={2} className="p-3" />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
