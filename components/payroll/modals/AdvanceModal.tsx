"use client";

import { useState, type FormEvent } from "react";

import { Icon } from "@/components/payroll/icons";
import {
  dangerButtonClass,
  Field,
  fieldClass,
  ghostButtonClass,
  primaryButtonClass,
  Spinner,
} from "@/components/payroll/ui";
import { round2 } from "@/lib/payroll-calc";
import { getTodayDateString } from "@/lib/payroll-format";
import type {
  AdvancePayload,
  AdvanceRow,
  EmployeeRow,
} from "@/lib/payroll-types";

import Modal from "./Modal";

type Props = {
  employees: EmployeeRow[];
  item: AdvanceRow | null;
  defaultEmpId?: string;
  busy: boolean;
  onClose: () => void;
  onSubmit: (payload: AdvancePayload) => void;
  onDelete?: () => void;
};

export default function AdvanceModal({
  employees,
  item,
  defaultEmpId,
  busy,
  onClose,
  onSubmit,
  onDelete,
}: Props) {
  const isEdit = item !== null;

  const [empId, setEmpId] = useState(
    item?.empId ?? defaultEmpId ?? employees[0]?.id ?? "",
  );
  const [date, setDate] = useState(item?.date ?? getTodayDateString());
  const [amount, setAmount] = useState(
    item ? String(item.amount) : "",
  );
  const [note, setNote] = useState(item?.note ?? "");
  const [error, setError] = useState("");

  const employee = employees.find((row) => row.id === empId);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError("");

    if (!isEdit && !empId) {
      setError("กรุณาเลือกพนักงานที่เบิกเงิน");
      return;
    }

    if (!date) {
      setError("กรุณาระบุวันที่เบิก");
      return;
    }

    const value = Number(amount);

    if (!Number.isFinite(value) || value <= 0) {
      setError("กรุณาระบุจำนวนเงินเบิกที่ถูกต้อง");
      return;
    }

    onSubmit({
      empId: item?.empId ?? empId,
      date,
      amount: round2(value),
      note: note.trim(),
    });
  };

  return (
    <Modal
      title={
        isEdit ? "แก้ไขบันทึกการเบิกเงินล่วงหน้า" : "บันทึกการเบิกเงินล่วงหน้า"
      }
      icon={
        <Icon name="hand-coins" className="h-5 w-5 text-rose" />
      }
      accent={isEdit ? "bloom" : "white"}
      onClose={busy ? () => undefined : onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {isEdit ? (
          <div className="rounded-xl border-2 border-bloom/50 bg-cream px-3 py-2 text-sm font-bold text-ink-deep">
            {employee?.nickname ?? item?.empId}
          </div>
        ) : (
          <Field label="เลือกพนักงานที่เบิกเงิน">
            <select
              value={empId}
              onChange={(event) => setEmpId(event.target.value)}
              className={fieldClass}
              required
            >
              {employees.map((row) => (
                <option key={row.id} value={row.id}>
                  {row.nickname}
                  {row.position ? ` - ${row.position}` : ""}
                </option>
              ))}
            </select>
          </Field>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="วันที่เบิก">
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className={fieldClass}
              required
            />
          </Field>
          <Field label="จำนวนเงิน (บาท)">
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="0.00"
              className="w-full rounded-xl border-2 border-bloom bg-bloom/30 p-2.5 text-base font-extrabold text-ink-deep outline-none transition focus:border-rose sm:rounded-2xl sm:p-3 sm:text-lg"
              required
            />
          </Field>
        </div>

        <Field label="รายละเอียด / เหตุผล">
          <input
            type="text"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="เช่น ยืมเงินล่วงหน้า, ค่าใช้จ่ายอุปกรณ์"
            className={fieldClass}
          />
        </Field>

        {error && (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
            {error}
          </p>
        )}

        <div className="flex items-center justify-between gap-2 pt-2">
          {isEdit && onDelete ? (
            <button
              type="button"
              onClick={onDelete}
              disabled={busy}
              className={dangerButtonClass}
            >
              <Icon name="trash" className="h-4 w-4" />
              ลบรายการ
            </button>
          ) : (
            <span />
          )}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className={ghostButtonClass}
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={busy}
              className={primaryButtonClass}
            >
              {busy && <Spinner />}
              {isEdit ? "บันทึก" : "บันทึกการเบิกเงิน"}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
