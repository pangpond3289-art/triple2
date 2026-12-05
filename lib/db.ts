import mysql, { type Pool } from "mysql2/promise";

/**
 * เก็บ pool ไว้บน globalThis เพื่อให้ Hot Reload ใน dev
 * และการ import ซ้ำไม่สร้าง connection pool ใหม่
 */
const globalForDb = globalThis as typeof globalThis & {
  __triple2Pool?: Pool;
};

const REQUIRED_ENV = ["DB_HOST", "DB_USER", "DB_PASSWORD", "DB_NAME"] as const;

function createPool(): Pool {
  for (const key of REQUIRED_ENV) {
    if (process.env[key] === undefined) {
      throw new Error(`Missing environment variable: ${key}`);
    }
  }

  return mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    charset: "utf8mb4_unicode_ci",

    // Serverless-friendly pool settings (Vercel)
    waitForConnections: true,
    connectionLimit: Number(process.env.DB_POOL_LIMIT ?? 5),
    maxIdle: 5,
    idleTimeout: 60_000,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,

    // คืน DATE เป็น string "YYYY-MM-DD" กันปัญหา timezone
    dateStrings: true,
    // คืน DECIMAL เป็น number
    decimalNumbers: true,

    ssl:
      process.env.DB_SSL === "true"
        ? { rejectUnauthorized: true }
        : undefined,
  });
}

/**
 * คืนค่า connection pool แบบ lazy singleton
 * (import ไฟล์ได้โดยไม่ต้องมี env ในตอน build)
 */
export function getPool(): Pool {
  return (globalForDb.__triple2Pool ??= createPool());
}
