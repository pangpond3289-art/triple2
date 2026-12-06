import { put } from "@vercel/blob";
import type { RowDataPacket } from "mysql2";

import { getPool } from "@/lib/db";

/** ตารางทั้งหมดที่ต้องสำรอง (เรียงตาม foreign key) */
const TABLES = ["employees", "work_logs", "advances"] as const;

/** เก็บ backup 90 วัน แล้ว Vercel Blob ลบให้อัตโนมัติ */
const RETENTION_DAYS = 90;

function quoteSqlValue(value: unknown): string {
  if (value === null || value === undefined) {
    return "NULL";
  }

  if (typeof value === "number") {
    return Number.isFinite(value) ? String(value) : "NULL";
  }

  if (typeof value === "bigint") {
    return value.toString();
  }

  if (typeof value === "boolean") {
    return value ? "1" : "0";
  }

  if (Buffer.isBuffer(value)) {
    return `X'${value.toString("hex")}'`;
  }

  if (value instanceof Date) {
    return `'${value.toISOString().slice(0, 19).replace("T", " ")}'`;
  }

  const text = String(value)
    .replace(/\\/g, "\\\\")
    .replace(/\0/g, "\\0")
    .replace(/\n/g, "\\n")
    .replace(/\r/g, "\\r")
    .replace(/\x1a/g, "\\Z")
    .replace(/'/g, "\\'");

  return `'${text}'`;
}

export type BackupResult = {
  filename: string;
  url: string;
  bytes: number;
  counts: Record<string, number>;
};

/**
 * สร้าง SQL dump (schema + ข้อมูล) แล้วอัปโหลดขึ้น Vercel Blob
 * ไฟล์มีข้อมูลส่วนบุคคล จึงเก็บใน private store เท่านั้น
 */
export async function createBackup(): Promise<BackupResult> {
  const pool = getPool();
  const generatedAt = new Date().toISOString();
  const lines: string[] = [];
  const counts: Record<string, number> = {};

  lines.push("-- triple2 payroll backup");
  lines.push(`-- generated_at: ${generatedAt}`);
  lines.push(
    "-- restore: import เข้าฐานข้อมูลใหม่ (อย่ารันทับฐานข้อมูลจริง)",
  );
  lines.push("SET NAMES utf8mb4;");
  lines.push("SET FOREIGN_KEY_CHECKS=0;");
  lines.push("");

  for (const table of TABLES) {
    const [createRows] = await pool.query<RowDataPacket[]>(
      `SHOW CREATE TABLE \`${table}\``,
    );
    const createSql = String(createRows[0]?.["Create Table"] ?? "");

    if (!createSql) {
      throw new Error(`Cannot read schema for table ${table}`);
    }

    lines.push(`-- table: ${table}`);
    lines.push(
      `${createSql.replace(/^CREATE TABLE\s+/, "CREATE TABLE IF NOT EXISTS ")};`,
    );

    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM \`${table}\` ORDER BY 1`,
    );
    counts[table] = rows.length;

    if (rows.length > 0) {
      const columns = Object.keys(rows[0]);
      const columnList = columns.map((column) => `\`${column}\``).join(", ");
      const values = rows
        .map(
          (row) =>
            `(${columns.map((column) => quoteSqlValue(row[column])).join(", ")})`,
        )
        .join(",\n");

      lines.push(
        `INSERT INTO \`${table}\` (${columnList}) VALUES\n${values};`,
      );
    }

    lines.push("");
  }

  lines.push("SET FOREIGN_KEY_CHECKS=1;");
  lines.push("");

  const sql = lines.join("\n");
  const filename = `backups/triple2-${generatedAt.replace(/[:.]/g, "-")}.sql`;

  const blob = await put(filename, sql, {
    access: "private",
    contentType: "application/sql; charset=utf-8",
    addRandomSuffix: false,
    ttlDays: RETENTION_DAYS,
  });

  return {
    filename,
    url: blob.url,
    bytes: Buffer.byteLength(sql, "utf8"),
    counts,
  };
}
