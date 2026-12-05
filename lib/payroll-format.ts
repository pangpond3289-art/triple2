/** ตัวช่วยจัดรูปแบบการแสดงผล (ภาษาไทย) */

import { THAI_MONTHS } from "@/lib/payroll-calc";

const currencyFormatter = new Intl.NumberFormat("th-TH", {
  style: "currency",
  currency: "THB",
});

const numberFormatter = new Intl.NumberFormat("th-TH", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** "฿1,000.00" */
export function formatCurrency(value: number): string {
  return currencyFormatter.format(Number.isFinite(value) ? value : 0);
}

/** "1,000.00" */
export function formatNumber(value: number): string {
  return numberFormatter.format(Number.isFinite(value) ? value : 0);
}

/** "฿1,000.00" หรือ "-" เมื่อเป็น 0 (ใช้ในตาราง) */
export function formatAmount(value: number): string {
  return value > 0 ? `฿${formatNumber(value)}` : "-";
}

/** "5 ธ.ค. 2569" */
export function formatDateTh(dateStr: string): string {
  if (!dateStr) return "";

  const parts = String(dateStr).trim().split("T")[0].split("-");

  if (parts.length < 3) return dateStr;

  const year = parseInt(parts[0], 10) + 543;
  const month = THAI_MONTHS[parseInt(parts[1], 10) - 1];
  const day = parseInt(parts[2], 10);

  if (!month || !Number.isFinite(day)) return dateStr;

  return `${day} ${month} ${year}`;
}

/** "5 ธ.ค. 2569 14:30" */
export function formatDateTimeTh(date: Date = new Date()): string {
  const day = date.getDate();
  const month = THAI_MONTHS[date.getMonth()] ?? "";
  const year = date.getFullYear() + 543;
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${day} ${month} ${year} ${hours}:${minutes}`;
}

/** วันที่วันนี้แบบ YYYY-MM-DD (เวลาท้องถิ่น) */
export function getTodayDateString(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

/** ตัดอักขระที่ใช้ในชื่อไฟล์ไม่ได้ */
export function sanitizeFileName(value: string): string {
  const cleaned = value
    .replace(/[\\/:*?"<>|]/g, "")
    .replace(/\s+/g, "-")
    .trim();

  return cleaned || "payroll";
}
