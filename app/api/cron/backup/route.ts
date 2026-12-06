import { timingSafeEqual } from "node:crypto";

import { connection } from "next/server";

import { createBackup } from "@/lib/backup";

/** Vercel Hobby อนุญาตสูงสุด 60 วินาที */
export const maxDuration = 60;

function isAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;

  if (!secret) {
    return false;
  }

  const header = request.headers.get("authorization") ?? "";
  const expected = `Bearer ${secret}`;
  const actualBuffer = Buffer.from(header);
  const expectedBuffer = Buffer.from(expected);

  return (
    actualBuffer.length === expectedBuffer.length &&
    timingSafeEqual(actualBuffer, expectedBuffer)
  );
}

/**
 * GET /api/cron/backup
 * เรียกโดย Vercel Cron วันละครั้ง (ตั้งเวลาใน vercel.json)
 * หรือเรียกเองด้วย Authorization: Bearer <CRON_SECRET>
 */
export async function GET(request: Request) {
  await connection();

  if (!isAuthorized(request)) {
    return Response.json(
      { success: false, error: "unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const result = await createBackup();

    return Response.json(
      { success: true, ...result },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("[backup] failed", error);

    return Response.json(
      { success: false, error: "backup failed" },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
