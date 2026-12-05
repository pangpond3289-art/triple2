"use client";

import { Icon } from "@/components/payroll/icons";
import { bloomButtonClass } from "@/components/payroll/ui";
import { sortByDateDesc } from "@/lib/payroll-calc";
import { formatCurrency, formatDateTh } from "@/lib/payroll-format";
import type { AdvanceRow, EmployeeRow } from "@/lib/payroll-types";

import Modal from "./Modal";

type Props = {
  employee: EmployeeRow;
  advances: AdvanceRow[];
  periodLabel: string;
  onClose: () => void;
  onEditAdvance: (advance: AdvanceRow) => void;
};

export default function AdvanceHistoryModal({
  employee,
  advances,
  periodLabel,
  onClose,
  onEditAdvance,
}: Props) {
  const sorted = sortByDateDesc(advances);
  const total = sorted.reduce(
    (sum, advance) => sum + advance.amount,
    0,
  );

  return (
    <Modal
      title={
        <>
          ประวัติเบิกล่วงหน้า:&nbsp;
          <span className="text-rose-deep">
            {employee.nickname || employee.name}
          </span>
        </>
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
        <div className="overflow-x-auto rounded-2xl border-2 border-bloom/50 shadow-sm">
          <table className="w-full min-w-[340px] border-collapse text-left">
            <thead>
              <tr className="bg-bloom text-xs font-bold text-ink-deep sm:text-sm">
                <th className="whitespace-nowrap border-r border-bloom-deep p-2.5 text-center sm:p-3">
                  วันที่เบิก
                </th>
                <th className="whitespace-nowrap border-r border-bloom-deep p-2.5 text-right sm:p-3">
                  จำนวนเงิน
                </th>
                <th className="p-2.5 sm:p-3">รายละเอียด</th>
                <th className="whitespace-nowrap p-2.5 text-center sm:p-3">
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
                  <td className="whitespace-nowrap p-2.5 text-center font-bold sm:p-3">
                    {formatDateTh(advance.date)}
                  </td>
                  <td className="whitespace-nowrap p-2.5 text-right font-extrabold text-rose-dark sm:p-3">
                    {formatCurrency(advance.amount)}
                  </td>
                  <td className="break-words p-2.5 text-slate-600 sm:p-3">
                    {advance.note || "-"}
                  </td>
                  <td className="whitespace-nowrap p-2.5 text-center sm:p-3">
                    <button
                      type="button"
                      onClick={() => onEditAdvance(advance)}
                      className="rounded-lg p-1.5 text-rose transition hover:bg-bloom/30 hover:text-ink-deep"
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
              <tr className="bg-bloom/30 text-xs font-extrabold text-ink-deep sm:text-sm">
                <td className="p-2.5 text-center sm:p-3">
                  รวมการเบิกงวดนี้
                </td>
                <td className="whitespace-nowrap p-2.5 text-right text-sm text-rose-dark sm:p-3 sm:text-base">
                  {formatCurrency(total)}
                </td>
                <td colSpan={2} />
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </Modal>
  );
}
