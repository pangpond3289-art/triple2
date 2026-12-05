import { connection } from "next/server";

import { handleError, jsonOk } from "@/lib/api/http";
import { getPayroll } from "@/lib/payroll";

/**
 * GET /api/payroll
 * คืนข้อมูลทั้ง 3 ตารางในครั้งเดียว
 *
 * ต้องเรียก connection() เพราะโปรเจกต์เปิด cacheComponents ไว้
 * ถ้าไม่เรียก GET handler จะถูก prerender ตอน build
 */
export async function GET() {
  // ต้องอยู่นอก try/catch: ตอน build Next.js ใช้ error นี้เป็นสัญญาณ bail-out
  // ถ้าจับไว้จะกลายเป็น log noise และตอบ 500 ระหว่าง prerender
  await connection();

  try {
    const data = await getPayroll();

    return jsonOk(data, 200, { "Cache-Control": "no-store" });
  } catch (error) {
    return handleError(error);
  }
}
