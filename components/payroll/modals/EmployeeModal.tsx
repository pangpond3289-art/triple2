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
import type {
  EmployeePayload,
  EmployeeRow,
} from "@/lib/payroll-types";

import Modal from "./Modal";

type Props = {
  item: EmployeeRow | null;
  busy: boolean;
  onClose: () => void;
  onSubmit: (payload: EmployeePayload) => void;
  onDelete?: () => void;
};

export default function EmployeeModal({
  item,
  busy,
  onClose,
  onSubmit,
  onDelete,
}: Props) {
  const isEdit = item !== null;

  const [nickname, setNickname] = useState(item?.nickname ?? "");
  const [fullName, setFullName] = useState(item?.fullName ?? "");
  const [position, setPosition] = useState(item?.position ?? "");
  const [idCard, setIdCard] = useState(item?.idCard ?? "");
  const [bkkDaily, setBkkDaily] = useState(
    item ? String(item.bkkDaily) : "",
  );
  const [upcountryDaily, setUpcountryDaily] = useState(
    item ? String(item.upcountryDaily) : "",
  );
  const [error, setError] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError("");

    if (!nickname.trim()) {
      setError("กรุณาระบุชื่อเล่น / ชื่อเรียก");
      return;
    }

    const bkk = Number(bkkDaily) || 0;
    const upcountry = Number(upcountryDaily) || 0;

    if (bkk < 0 || upcountry < 0) {
      setError("อัตราค่าแรงต้องไม่ติดลบ");
      return;
    }

    onSubmit({
      nickname: nickname.trim(),
      fullName: fullName.trim(),
      position: position.trim(),
      idCard: idCard.trim(),
      bkkDaily: round2(bkk),
      upcountryDaily: round2(upcountry),
    });
  };

  return (
    <Modal
      title={isEdit ? "แก้ไขข้อมูลพนักงาน & เรทราคา" : "เพิ่มพนักงานใหม่"}
      icon={<Icon name="user-plus" className="h-5 w-5 text-rose" />}
      accent={isEdit ? "bloom" : "white"}
      onClose={busy ? () => undefined : onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="ชื่อเล่น / ชื่อเรียก">
            <input
              type="text"
              value={nickname}
              onChange={(event) => setNickname(event.target.value)}
              maxLength={100}
              className={fieldClass}
              required
            />
          </Field>
          <Field label="ชื่อ-นามสกุลจริง">
            <input
              type="text"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              maxLength={255}
              className={fieldClass}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="ตำแหน่งงาน">
            <input
              type="text"
              value={position}
              onChange={(event) => setPosition(event.target.value)}
              maxLength={150}
              className={fieldClass}
            />
          </Field>
          <Field label="เลขบัตร / ID (สูงสุด 20 ตัวอักษร)">
            <input
              type="text"
              value={idCard}
              onChange={(event) => setIdCard(event.target.value)}
              maxLength={20}
              inputMode="text"
              placeholder="เช่น 00123456789012"
              className={fieldClass}
            />
          </Field>
        </div>

        <div className="space-y-3 rounded-2xl border-2 border-bloom/50 bg-bloom/20 p-3 sm:p-4">
          <span className="block border-b border-bloom pb-2 text-xs font-bold text-ink-deep sm:text-sm">
            <span className="inline-flex items-center gap-1">
              <Icon name="coins" className="h-4 w-4 text-rose" />
              กำหนดอัตราค่าแรงปกติ (บาท/วัน)
            </span>
          </span>

          <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <Field label="ปกติ กทม. / วัน">
              <input
                type="number"
                step="0.01"
                min="0"
                value={bkkDaily}
                onChange={(event) => setBkkDaily(event.target.value)}
                className="w-full rounded-xl border border-bloom bg-white p-2.5 text-xs font-bold outline-none sm:text-sm"
                required
              />
            </Field>
            <Field label="ปกติ ต่างจังหวัด / วัน">
              <input
                type="number"
                step="0.01"
                min="0"
                value={upcountryDaily}
                onChange={(event) => setUpcountryDaily(event.target.value)}
                className="w-full rounded-xl border border-bloom bg-white p-2.5 text-xs font-bold outline-none sm:text-sm"
                required
              />
            </Field>
          </div>
        </div>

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
              ลบพนักงาน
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
              {isEdit ? "บันทึก" : "บันทึกพนักงาน"}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
