import { randomBytes } from "node:crypto";

/**
 * สร้าง ID รูปแบบเดิมของระบบ (emp_..., w_..., adv_...)
 * แต่เติม random 6 bytes ต่อท้าย timestamp เพื่อกันชนกัน
 * เมื่อมีหลาย request ใน millisecond เดียวกัน
 *
 * ความยาวสูงสุด: prefix(4) + 1 + 13 + 1 + 12 = 31 ตัวอักษร
 * (คอลัมน์ VARCHAR(36) รองรับได้)
 */
export function newId(prefix: string): string {
  return `${prefix}_${Date.now()}_${randomBytes(6).toString("hex")}`;
}
