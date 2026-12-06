"use client";

import { useMemo, useState, type FormEvent } from "react";

import { Icon } from "@/components/payroll/icons";
import {
  dangerButtonClass,
  Field,
  fieldClass,
  ghostButtonClass,
  labelClass,
  primaryButtonClass,
  Spinner,
} from "@/components/payroll/ui";
import {
  buildAutoOtNote,
  calcWorkAmounts,
  getDailyRate,
  round2,
  type NormalMode,
  type OtMode,
} from "@/lib/payroll-calc";
import { formatCurrency, getTodayDateString } from "@/lib/payroll-format";
import type {
  EmployeeRow,
  Location,
  WorkLogPayload,
  WorkLogRow,
  WorkType,
} from "@/lib/payroll-types";

import Modal from "./Modal";

type Props = {
  employees: EmployeeRow[];
  item: WorkLogRow | null;
  defaultEmpId?: string;
  busy: boolean;
  onClose: () => void;
  onSubmit: (payload: WorkLogPayload) => void;
  onDelete?: () => void;
};

const NORMAL_OPTIONS: Array<{ value: NormalMode; label: string }> = [
  { value: "full", label: "เต็มวัน (ตามเรท)" },
  { value: "half", label: "ครึ่งวัน (50% ของเรท)" },
  { value: "manual_full", label: "ระบุจำนวนเงินเอง (เต็มวัน)" },
  { value: "manual_half", label: "ระบุจำนวนเงินเอง (ครึ่งวัน)" },
  { value: "none", label: "ไม่มี (0 บาท)" },
];

const OT_OPTIONS: Array<{ value: OtMode; label: string }> = [
  {
    value: "hours_mins",
    label: "คำนวณตามชั่วโมง / นาที (เรทเต็มวัน ÷ 8 × 1.5)",
  },
  { value: "manual", label: "ระบุจำนวนเงิน OT เอง (บาท)" },
  { value: "none", label: "ไม่มี OT (0 บาท)" },
];

export default function WorkLogModal({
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
  const [location, setLocation] = useState<Location>(
    item?.location ?? "bkk",
  );
  const [site, setSite] = useState(item?.site ?? "");
  const [note, setNote] = useState(item?.note ?? "");

  // โหมดฟอร์มเพิ่มใหม่
  const [normalMode, setNormalMode] = useState<NormalMode>("full");
  const [manualNormal, setManualNormal] = useState("");
  const [otMode, setOtMode] = useState<OtMode>("hours_mins");
  const [otHours, setOtHours] = useState("");
  const [otMinutes, setOtMinutes] = useState("");
  const [manualOt, setManualOt] = useState("");

  // โหมดฟอร์มแก้ไข (แก้ยอดตรง ๆ)
  const [editWorkType, setEditWorkType] = useState<WorkType>(
    item?.workType ?? "full",
  );
  const [editNormal, setEditNormal] = useState(
    String(item?.normalAmount ?? 0),
  );
  const [editOt, setEditOt] = useState(String(item?.otAmount ?? 0));

  const [error, setError] = useState("");

  const selectedEmployee = employees.find((employee) => employee.id === empId);

  const preview = useMemo(
    () =>
      calcWorkAmounts({
        dailyRate: selectedEmployee
          ? getDailyRate(selectedEmployee, location)
          : 0,
        normalMode,
        manualNormal: Number(manualNormal) || 0,
        otMode,
        otHours: Number(otHours) || 0,
        otMinutes: Number(otMinutes) || 0,
        manualOt: Number(manualOt) || 0,
      }),
    [
      selectedEmployee,
      location,
      normalMode,
      manualNormal,
      otMode,
      otHours,
      otMinutes,
      manualOt,
    ],
  );

  const isManualNormal =
    normalMode === "manual_full" || normalMode === "manual_half";

  const handleCreate = (event: FormEvent) => {
    event.preventDefault();
    setError("");

    if (!empId) {
      setError("กรุณาเลือกพนักงานก่อนบันทึก");
      return;
    }

    if (!date) {
      setError("กรุณาระบุวันที่ทำงาน");
      return;
    }

    if (isManualNormal) {
      const value = Number(manualNormal);
      if (!Number.isFinite(value) || value < 0) {
        setError("กรุณาระบุจำนวนเงินค่าแรงปกติให้ถูกต้อง");
        return;
      }
    }

    const hours = Number(otHours) || 0;
    const minutes = Number(otMinutes) || 0;

    if (otMode === "hours_mins" && (hours < 0 || minutes < 0)) {
      setError("จำนวนชั่วโมง / นาที OT ต้องไม่ติดลบ");
      return;
    }

    if (otMode === "manual") {
      const value = Number(manualOt);
      if (!Number.isFinite(value) || value < 0) {
        setError("กรุณาระบุจำนวนเงิน OT ให้ถูกต้อง");
        return;
      }
    }

    const result = calcWorkAmounts({
      dailyRate: selectedEmployee
        ? getDailyRate(selectedEmployee, location)
        : 0,
      normalMode,
      manualNormal: Number(manualNormal) || 0,
      otMode,
      otHours: hours,
      otMinutes: minutes,
      manualOt: Number(manualOt) || 0,
    });

    const autoNote =
      otMode === "hours_mins" ? buildAutoOtNote(hours, minutes) : "";

    onSubmit({
      empId,
      date,
      location,
      normalAmount: result.normalSum,
      otAmount: result.otSum,
      note: note.trim() || autoNote,
      workType: result.workType,
      site: site.trim(),
    });
  };

  const handleEdit = (event: FormEvent) => {
    event.preventDefault();
    setError("");

    if (!item) return;

    const normal = Number(editNormal);
    const ot = Number(editOt);

    if (!Number.isFinite(normal) || normal < 0) {
      setError("กรุณาระบุยอดเงินปกติให้ถูกต้อง");
      return;
    }

    if (!Number.isFinite(ot) || ot < 0) {
      setError("กรุณาระบุยอดเงิน OT ให้ถูกต้อง");
      return;
    }

    if (!date) {
      setError("กรุณาระบุวันที่ทำงาน");
      return;
    }

    onSubmit({
      empId: item.empId,
      date,
      location,
      normalAmount: round2(normal),
      otAmount: round2(ot),
      note: note.trim(),
      workType: editWorkType,
      site: site.trim(),
    });
  };

  return (
    <Modal
      title={isEdit ? "แก้ไขบันทึกงาน / OT" : "บันทึกการทำงาน / OT"}
      icon={
        <Icon
          name={isEdit ? "pen" : "calendar"}
          className="h-5 w-5 text-rose"
        />
      }
      accent={isEdit ? "bloom" : "lemon"}
      onClose={busy ? () => undefined : onClose}
    >
      <form
        onSubmit={isEdit ? handleEdit : handleCreate}
        className="space-y-3.5"
      >
        {isEdit ? (
          <div className="rounded-xl border border-line bg-cream/60 px-3 py-2 text-sm font-bold text-ink-deep">
            {selectedEmployee?.nickname ?? item?.empId}
          </div>
        ) : (
          <Field label="เลือกพนักงาน">
            <select
              value={empId}
              onChange={(event) => setEmpId(event.target.value)}
              className={fieldClass}
              required
            >
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.nickname}
                  {employee.position ? ` - ${employee.position}` : ""}
                </option>
              ))}
            </select>
          </Field>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="วันที่ทำงาน">
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className={fieldClass}
              required
            />
          </Field>
          <Field label="ประเภทเรทค่าแรง">
            <select
              value={location}
              onChange={(event) =>
                setLocation(event.target.value as Location)
              }
              className={fieldClass}
            >
              <option value="bkk">กรุงเทพ</option>
              <option value="upcountry">ต่างจังหวัด</option>
            </select>
          </Field>
        </div>

        <Field
          label={
            <span className="flex items-center gap-1">
              <Icon name="map-pin" className="h-4 w-4 text-rose" />
              สถานที่ทำงาน / โครงการ
            </span>
          }
        >
          <input
            type="text"
            value={site}
            onChange={(event) => setSite(event.target.value)}
            placeholder="เช่น คอนโดพระราม 2, โรงเรียนพัทยา"
            className={fieldClass}
          />
        </Field>

        {isEdit ? (
          <>
            <Field label="ประเภทการทำงาน">
              <select
                value={editWorkType}
                onChange={(event) =>
                  setEditWorkType(event.target.value as WorkType)
                }
                className={fieldClass}
              >
                <option value="full">เต็มวัน</option>
                <option value="half">ครึ่งวัน</option>
                <option value="none">ไม่มี (0 บาท)</option>
              </select>
            </Field>

            <div className="grid grid-cols-2 gap-2">
              <Field label="ยอดเงินปกติ (บาท)">
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={editNormal}
                  onChange={(event) => setEditNormal(event.target.value)}
                  className={fieldClass}
                />
              </Field>
              <Field label="ยอดเงิน OT (บาท)">
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={editOt}
                  onChange={(event) => setEditOt(event.target.value)}
                  className={fieldClass}
                />
              </Field>
            </div>
          </>
        ) : (
          <>
            <div className="space-y-2 rounded-2xl border border-line bg-bloom/30 p-3 sm:p-4">
              <span className="block text-xs font-bold text-ink-deep sm:text-sm">
                <span className="mr-1 inline-flex items-center gap-1">
                  <Icon name="briefcase" className="h-4 w-4 text-rose" />
                  เวลาทำงานปกติ
                </span>
              </span>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <select
                  value={normalMode}
                  onChange={(event) =>
                    setNormalMode(event.target.value as NormalMode)
                  }
                  className="rounded-xl border border-line bg-white p-2.5 text-base font-medium outline-none sm:text-sm"
                >
                  {NORMAL_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={manualNormal}
                  onChange={(event) => setManualNormal(event.target.value)}
                  disabled={!isManualNormal}
                  placeholder="ระบุจำนวนเงิน (บาท)"
                  className="rounded-xl border border-line bg-white p-2.5 text-base font-bold outline-none disabled:opacity-50 sm:text-sm"
                />
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-lemon-deep/70 bg-lemon/40 p-3 sm:p-4">
              <span className="block text-xs font-bold text-ink-deep sm:text-sm">
                <span className="mr-1 inline-flex items-center gap-1">
                  <Icon name="clock" className="h-4 w-4 text-rose" />
                  ทำงาน OT
                </span>
              </span>

              <select
                value={otMode}
                onChange={(event) =>
                  setOtMode(event.target.value as OtMode)
                }
                className="w-full rounded-xl border border-lemon-deep/70 bg-white p-2.5 text-base font-medium outline-none sm:text-sm"
              >
                {OT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              {otMode === "hours_mins" && (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className={labelClass}>จำนวนชั่วโมง</label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        value={otHours}
                        onChange={(event) => setOtHours(event.target.value)}
                        placeholder="0"
                        className="w-full rounded-xl border border-lemon-deep/70 bg-white p-2.5 pr-10 text-base font-bold outline-none sm:text-sm"
                      />
                      <span className="absolute right-3 top-2.5 text-xs font-semibold text-gray-500">
                        ชม.
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>จำนวนนาที</label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        max="59"
                        value={otMinutes}
                        onChange={(event) => setOtMinutes(event.target.value)}
                        placeholder="0"
                        className="w-full rounded-xl border border-lemon-deep/70 bg-white p-2.5 pr-12 text-base font-bold outline-none sm:text-sm"
                      />
                      <span className="absolute right-3 top-2.5 text-xs font-semibold text-gray-500">
                        นาที
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {otMode === "manual" && (
                <div>
                  <label className={labelClass}>
                    จำนวนเงิน OT (บาท)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={manualOt}
                    onChange={(event) => setManualOt(event.target.value)}
                    placeholder="ระบุค่า OT (บาท)"
                    className="w-full rounded-xl border border-lemon-deep/70 bg-white p-2.5 text-base font-bold outline-none sm:text-sm"
                  />
                </div>
              )}
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-lemon-deep/70 bg-lemon/30 p-3 shadow-sm sm:p-3.5">
              <span className="text-xs font-bold text-ink-deep sm:text-sm">
                รวมเงินรายการนี้:
              </span>
              <span className="text-lg font-extrabold text-ink sm:text-xl">
                {formatCurrency(preview.total)}
              </span>
            </div>
          </>
        )}

        <Field label="หมายเหตุเพิ่มเติม (ถ้ามี)">
          <input
            type="text"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="เช่น ซ่อมแซมระบบ, ติดตั้งงาน"
            className={fieldClass}
          />
        </Field>

        {error && (
          <p className="rounded-xl bg-[#fdeceb] px-3 py-2 text-xs font-semibold text-[#a94f46]">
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
              {isEdit ? "บันทึก" : "บันทึกข้อมูล"}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
