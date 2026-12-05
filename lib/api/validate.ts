/**
 * ตัวช่วยตรวจสอบและแปลงค่าจาก request body
 * ทุกฟังก์ชัน throw ApiError(400) เมื่อข้อมูลไม่ถูกต้อง
 */

import { ApiError } from "./http";

/** DECIMAL(12,2) รองรับสูงสุด 9,999,999,999.99 */
const MAX_MONEY = 9_999_999_999.99;

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * อ่าน JSON body และตรวจว่าเป็น object
 * (ไม่รับ array / null / JSON ที่ parse ไม่ได้)
 */
export async function readJson(
  request: Request,
): Promise<Record<string, unknown>> {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    throw new ApiError(400, "รูปแบบ JSON ไม่ถูกต้อง");
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new ApiError(400, "ข้อมูลที่ส่งมาต้องเป็น JSON object");
  }

  return body as Record<string, unknown>;
}

/** คืนค่าฟิลด์แรกที่มีอยู่ (รองรับ camelCase + snake_case alias) */
export function pick(
  body: Record<string, unknown>,
  keys: readonly string[],
): unknown {
  for (const key of keys) {
    if (Object.prototype.hasOwnProperty.call(body, key)) {
      const value = body[key];
      if (value !== undefined) return value;
    }
  }
  return undefined;
}

/** ใช้กับ PUT เพื่อรู้ว่าฟิลด์นั้นถูกส่งมาจริงหรือไม่ */
export function has(
  body: Record<string, unknown>,
  keys: readonly string[],
): boolean {
  return keys.some(
    (key) =>
      Object.prototype.hasOwnProperty.call(body, key) &&
      body[key] !== undefined,
  );
}

type StringOptions = {
  max?: number;
  required?: boolean;
  defaultValue?: string;
};

/**
 * แปลงเป็น string + trim
 * - trim ตัดเฉพาะช่องว่างหัวท้าย ไม่แตะเลข 0 นำหน้า
 * - required = true และว่างหลัง trim → 400
 */
export function parseString(
  value: unknown,
  label: string,
  options: StringOptions = {},
): string {
  const { max, required = false, defaultValue = "" } = options;

  if (value === undefined || value === null) {
    if (required) throw new ApiError(400, `กรุณาระบุ${label}`);
    return defaultValue;
  }

  if (typeof value !== "string") {
    throw new ApiError(400, `${label}ต้องเป็นข้อความ`);
  }

  const text = value.trim();

  if (required && text === "") {
    throw new ApiError(400, `กรุณาระบุ${label}`);
  }

  if (max !== undefined && text.length > max) {
    throw new ApiError(400, `${label}ยาวเกิน ${max} ตัวอักษร`);
  }

  return text;
}

type MoneyOptions = {
  min?: number;
  required?: boolean;
};

/**
 * แปลงเป็นตัวเลขเงิน ปัดทศนิยม 2 ตำแหน่ง
 * รับได้ทั้ง number และ numeric string
 */
export function parseMoney(
  value: unknown,
  label: string,
  options: MoneyOptions = {},
): number {
  const { min = 0, required = true } = options;

  if (value === undefined || value === null || value === "") {
    if (!required) return 0;
    throw new ApiError(400, `กรุณาระบุ${label}`);
  }

  let parsed: number;

  if (typeof value === "number") {
    parsed = value;
  } else if (typeof value === "string") {
    parsed = Number(value.trim());
  } else {
    throw new ApiError(400, `${label}ต้องเป็นตัวเลข`);
  }

  if (!Number.isFinite(parsed)) {
    throw new ApiError(400, `${label}ต้องเป็นตัวเลข`);
  }

  const rounded = Math.round((parsed + Number.EPSILON) * 100) / 100;

  if (rounded < min) {
    throw new ApiError(
      400,
      min > 0 ? `${label}ต้องมากกว่า 0` : `${label}ต้องไม่น้อยกว่า 0`,
    );
  }

  if (rounded > MAX_MONEY) {
    throw new ApiError(400, `${label}เกินขีดจำกัดที่ระบบรองรับ`);
  }

  return rounded;
}

/**
 * วันที่แบบ YYYY-MM-DD ที่มีอยู่จริงในปฏิทิน
 * (กัน 2026-02-30, 2026-13-01 ฯลฯ)
 */
export function parseDate(value: unknown, label = "วันที่"): string {
  if (typeof value !== "string") {
    throw new ApiError(400, `${label}ต้องเป็นข้อความรูปแบบ YYYY-MM-DD`);
  }

  const text = value.trim();
  const match = DATE_RE.exec(text);

  if (!match) {
    throw new ApiError(400, `${label}ต้องอยู่ในรูปแบบ YYYY-MM-DD`);
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new ApiError(400, `${label}ไม่ใช่วันที่ที่ถูกต้อง`);
  }

  if (year < 1900 || year > 2200) {
    throw new ApiError(400, `${label}อยู่นอกช่วงที่ระบบรองรับ`);
  }

  return text;
}

export function parseEnum<T extends string>(
  value: unknown,
  allowed: readonly T[],
  label: string,
  fallback?: T,
): T {
  if (value === undefined || value === null || value === "") {
    if (fallback !== undefined) return fallback;
    throw new ApiError(400, `กรุณาระบุ${label}`);
  }

  if (typeof value !== "string") {
    throw new ApiError(400, `${label}ไม่ถูกต้อง`);
  }

  const text = value.trim() as T;

  if (!allowed.includes(text)) {
    throw new ApiError(
      400,
      `${label}ต้องเป็นหนึ่งใน: ${allowed.join(", ")}`,
    );
  }

  return text;
}

/**
 * เลขเอกสารระบุตัวตน (บัตรประชาชน / พาสปอร์ต / ใบอนุญาตทำงาน)
 * - ต้องเป็น string เท่านั้น เพื่อรักษาเลข 0 นำหน้า
 * - ว่าง → null (ไม่ชน unique กับพนักงานคนอื่น)
 * - ไม่บังคับรูปแบบตัวเลข 13 หลัก
 */
export function parseIdCard(value: unknown): string | null {
  if (value === undefined || value === null) return null;

  if (typeof value !== "string") {
    throw new ApiError(
      400,
      "เลขเอกสารต้องเป็นข้อความ (string) เพื่อรักษาเลข 0 นำหน้า",
    );
  }

  const text = value.trim();

  if (text === "") return null;

  if (text.length > 20) {
    throw new ApiError(400, "เลขเอกสารยาวเกิน 20 ตัวอักษร");
  }

  if (!/^[A-Za-z0-9\-/ ]+$/.test(text)) {
    throw new ApiError(400, "เลขเอกสารมีอักขระที่ไม่รองรับ");
  }

  return text;
}
