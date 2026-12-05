/**
 * ตรรกะการคำนวณค่าแรง + รอบงวด (pure function ใช้ได้ทั้ง client/server)
 * ย้ายมาจาก htmlcode.txt โดยรักษาสูตรและพฤติกรรมเดิมไว้
 */

import type {
  AdvanceRow,
  EmployeeRow,
  Location,
  WorkLogRow,
  WorkType,
} from "@/lib/payroll-types";

export const THAI_MONTHS = [
  "ม.ค.",
  "ก.พ.",
  "มี.ค.",
  "เม.ย.",
  "พ.ค.",
  "มิ.ย.",
  "ก.ค.",
  "ส.ค.",
  "ก.ย.",
  "ต.ค.",
  "พ.ย.",
  "ธ.ค.",
] as const;

/** งวดแรกที่ระบบเริ่มแสดง (เหมือน legacy: ก.ย. 2026) */
export const PERIOD_START_YEAR = 2026;
export const PERIOD_START_MONTH = 9;

export const ALL_PERIODS = "ALL";
export const ALL_EMPLOYEES = "ALL";

export type NormalMode =
  | "full"
  | "half"
  | "manual_full"
  | "manual_half"
  | "none";

export type OtMode = "hours_mins" | "manual" | "none";

/** ปัดทศนิยม 2 ตำแหน่งแบบเดียวกับ legacy */
export function round2(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/** งวดของวันนี้: `${YYYY}-${MM}-1` (1-15) หรือ `-2` (16-สิ้นเดือน) */
export function getCurrentPeriodKey(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const half = now.getDate() <= 15 ? "1" : "2";
  return `${year}-${month}-${half}`;
}

/** แปลงวันที่ YYYY-MM-DD → period key */
export function getPeriodKeyFromDate(dateStr: string): string {
  if (!dateStr) return "";

  const str = String(dateStr).trim().split("T")[0];
  const parts = str.split("-");

  if (parts.length < 3) return "";

  const year = parts[0];
  const monthNumber = parseInt(parts[1], 10);
  const day = parseInt(parts[2], 10);

  if (!Number.isFinite(monthNumber) || !Number.isFinite(day)) return "";

  const month = String(monthNumber).padStart(2, "0");
  const half = day <= 15 ? "1" : "2";

  return `${year}-${month}-${half}`;
}

/** "ธ.ค. 2569 (งวดที่ 1)" */
export function getPeriodLabel(periodKey: string): string {
  if (!periodKey || periodKey === ALL_PERIODS) return "แสดงทั้งหมด";

  const parts = periodKey.split("-");

  if (parts.length < 3) return periodKey;

  const year = parseInt(parts[0], 10) + 543;
  const monthIndex = parseInt(parts[1], 10) - 1;
  const half = parts[2];

  const month = THAI_MONTHS[monthIndex];

  if (!month) return periodKey;

  return `${month} ${year} (งวดที่ ${half})`;
}

/** "1-15" หรือ "16-สิ้นเดือน" */
export function getPeriodRangeText(periodKey: string): string {
  const half = periodKey.split("-")[2];
  return half === "1" ? "1-15" : "16-สิ้นเดือน";
}

/**
 * สร้างรายการงวดจาก 2026-09 ถึงงวดปัจจุบัน
 * + งวดที่มีข้อมูลอยู่จริง (เผื่อข้อมูลเก่ากว่างวดเริ่มต้น)
 * เรียงจากใหม่ → เก่า
 */
export function generatePeriodList(
  workLogs: ReadonlyArray<Pick<WorkLogRow, "date">>,
  advances: ReadonlyArray<Pick<AdvanceRow, "date">>,
  now: Date = new Date(),
): string[] {
  const keys = new Set<string>();
  const currentKey = getCurrentPeriodKey(now);

  let year = PERIOD_START_YEAR;
  let month = PERIOD_START_MONTH;
  let half = 1;

  // กัน infinite loop ในกรณีวันที่ระบบผิดปกติ
  for (let guard = 0; guard < 600; guard += 1) {
    const key = `${year}-${String(month).padStart(2, "0")}-${half}`;
    keys.add(key);

    if (key === currentKey) break;

    if (half === 1) {
      half = 2;
    } else {
      half = 1;
      month += 1;
      if (month > 12) {
        month = 1;
        year += 1;
      }
    }
  }

  for (const log of workLogs) {
    const key = getPeriodKeyFromDate(log.date);
    if (key) keys.add(key);
  }

  for (const advance of advances) {
    const key = getPeriodKeyFromDate(advance.date);
    if (key) keys.add(key);
  }

  return Array.from(keys).sort((a, b) => b.localeCompare(a));
}

/** กรองรายการตามงวดที่เลือก (ALL = ไม่กรอง) */
export function filterByPeriod<T extends { date: string }>(
  items: readonly T[],
  periodKey: string,
): T[] {
  if (!periodKey || periodKey === ALL_PERIODS) return [...items];

  return items.filter(
    (item) => getPeriodKeyFromDate(item.date) === periodKey,
  );
}

/** เรียงวันที่จากเก่า → ใหม่ (ใช้แสดงในตาราง) */
export function sortByDateAsc<T extends { date: string }>(
  items: readonly T[],
): T[] {
  return [...items].sort((a, b) => a.date.localeCompare(b.date));
}

/** เรียงวันที่จากใหม่ → เก่า (ใช้ในประวัติเบิก) */
export function sortByDateDesc<T extends { date: string }>(
  items: readonly T[],
): T[] {
  return [...items].sort((a, b) => b.date.localeCompare(a.date));
}

/** เรทค่าแรงต่อวันตามสถานที่ */
export function getDailyRate(
  employee: Pick<EmployeeRow, "bkkDaily" | "upcountryDaily">,
  location: Location,
): number {
  return location === "bkk"
    ? employee.bkkDaily
    : employee.upcountryDaily;
}

export type WorkAmountInput = {
  dailyRate: number;
  normalMode: NormalMode;
  manualNormal: number;
  otMode: OtMode;
  otHours: number;
  otMinutes: number;
  manualOt: number;
};

export type WorkAmountResult = {
  normalSum: number;
  otSum: number;
  workType: WorkType;
  total: number;
  hourlyRate: number;
  minuteRate: number;
};

/**
 * คำนวณค่าแรงปกติ + OT
 * - ค่าแรงปกติ: เต็มวัน / ครึ่งวัน / ระบุเอง / ไม่มี
 * - OT: ชั่วโมง+นาที (เรทเต็มวัน ÷ 8 × 1.5) / ระบุเอง / ไม่มี
 */
export function calcWorkAmounts(
  input: WorkAmountInput,
): WorkAmountResult {
  const dailyRate = Number.isFinite(input.dailyRate)
    ? input.dailyRate
    : 0;

  const hourlyRate = (dailyRate / 8) * 1.5;
  const minuteRate = hourlyRate / 60;

  let normalSum = 0;
  let workType: WorkType = "full";

  switch (input.normalMode) {
    case "full":
      normalSum = dailyRate;
      workType = "full";
      break;
    case "half":
      normalSum = dailyRate / 2;
      workType = "half";
      break;
    case "manual_full":
      normalSum = input.manualNormal;
      workType = "full";
      break;
    case "manual_half":
      normalSum = input.manualNormal;
      workType = "half";
      break;
    case "none":
      normalSum = 0;
      workType = "none";
      break;
  }

  let otSum = 0;

  if (input.otMode === "hours_mins") {
    otSum =
      input.otHours * hourlyRate + input.otMinutes * minuteRate;
  } else if (input.otMode === "manual") {
    otSum = input.manualOt;
  }

  const roundedNormal = round2(normalSum);
  const roundedOt = round2(otSum);

  return {
    normalSum: roundedNormal,
    otSum: roundedOt,
    workType,
    total: round2(roundedNormal + roundedOt),
    hourlyRate,
    minuteRate,
  };
}

/** สร้างหมายเหตุ OT อัตโนมัติ เช่น "OT 2 ชม. 30 นาที" */
export function buildAutoOtNote(
  hours: number,
  minutes: number,
): string {
  const details: string[] = [];

  if (hours > 0) details.push(`${hours} ชม.`);
  if (minutes > 0) details.push(`${minutes} นาที`);

  return details.length > 0 ? `OT ${details.join(" ")}` : "";
}

export type EmployeeSummary = {
  normalFullSum: number;
  normalHalfSum: number;
  otSum: number;
  workTotal: number;
  totalAdvance: number;
  remainingPay: number;
};

/** สรุปยอดต่อพนักงานภายในงวด */
export function summarizeEmployee(
  logs: ReadonlyArray<WorkLogRow>,
  advances: ReadonlyArray<AdvanceRow>,
): EmployeeSummary {
  let normalFullSum = 0;
  let normalHalfSum = 0;
  let otSum = 0;

  for (const log of logs) {
    if (log.workType === "half") {
      normalHalfSum += log.normalAmount;
    } else if (log.workType === "full") {
      normalFullSum += log.normalAmount;
    }

    otSum += log.otAmount;
  }

  const totalAdvance = advances.reduce(
    (sum, advance) => sum + advance.amount,
    0,
  );

  const workTotal = round2(normalFullSum + normalHalfSum + otSum);

  return {
    normalFullSum: round2(normalFullSum),
    normalHalfSum: round2(normalHalfSum),
    otSum: round2(otSum),
    workTotal,
    totalAdvance: round2(totalAdvance),
    remainingPay: round2(Math.max(0, workTotal - totalAdvance)),
  };
}
