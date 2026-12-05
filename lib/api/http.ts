/**
 * Helper กลางสำหรับ Route Handlers
 * - จัดรูปแบบ response ให้เหมือนกันทุก endpoint
 * - แปลง error จาก MySQL เป็น HTTP status + ข้อความภาษาไทย
 */

export class ApiError extends Error {
  readonly status: number;
  readonly extra?: Record<string, unknown>;

  constructor(
    status: number,
    message: string,
    extra?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.extra = extra;
  }
}

type MysqlError = {
  code?: string;
  errno?: number;
  message?: string;
};

export function jsonOk<T>(
  data: T,
  status = 200,
  headers?: Record<string, string>,
): Response {
  return Response.json(data, { status, headers });
}

export function jsonError(
  status: number,
  message: string,
  extra?: Record<string, unknown>,
): Response {
  return Response.json(
    { success: false, message, ...extra },
    { status },
  );
}

function duplicateResponse(error: MysqlError): Response {
  const message = error.message ?? "";

  if (message.includes("uq_employees_nickname")) {
    return jsonError(409, "มีชื่อเล่นพนักงานคนนี้ในระบบแล้ว", {
      duplicate: true,
    });
  }
  if (message.includes("uq_employees_id_card")) {
    return jsonError(409, "มีเลขประจำตัวนี้ในระบบแล้ว", { duplicate: true });
  }
  if (message.includes("uq_work_logs_emp_date")) {
    return jsonError(
      409,
      "มีบันทึกงานของพนักงานคนนี้ในวันที่เลือกแล้ว",
      { duplicate: true },
    );
  }
  if (message.includes("uq_advances_emp_date_amount")) {
    return jsonError(409, "มีรายการเบิกเงินจำนวนนี้ในวันที่เลือกแล้ว", {
      duplicate: true,
    });
  }
  if (message.includes("PRIMARY")) {
    return jsonError(409, "มีรหัสข้อมูลนี้ในระบบแล้ว", { duplicate: true });
  }

  return jsonError(409, "ข้อมูลซ้ำในระบบ", { duplicate: true });
}

const CONNECTION_ERROR_CODES = new Set([
  "ECONNREFUSED",
  "ETIMEDOUT",
  "ENOTFOUND",
  "EHOSTUNREACH",
  "ENETUNREACH",
  "PROTOCOL_CONNECTION_LOST",
  "ER_CON_COUNT_ERROR",
]);

/**
 * แปลง error ที่ throw จาก route/lib ให้เป็น Response
 * - ApiError = error ที่ตั้งใจส่งกลับ (validation / not found / duplicate)
 * - MySQL error = map ตามรหัส
 * - อื่น ๆ = 500 และ log ฝั่ง server เท่านั้น
 */
export function handleError(error: unknown): Response {
  if (error instanceof ApiError) {
    return jsonError(error.status, error.message, error.extra);
  }

  const err = error as MysqlError;

  if (err.code === "ER_DUP_ENTRY") {
    return duplicateResponse(err);
  }

  if (err.code === "ER_NO_REFERENCED_ROW_2") {
    return jsonError(400, "ไม่พบพนักงานที่อ้างอิง");
  }

  if (err.code === "ER_ROW_IS_REFERENCED_2") {
    return jsonError(
      409,
      "ลบพนักงานไม่ได้ เพราะยังมีประวัติงานหรือการเบิกเงิน",
    );
  }

  if (
    err.code === "ER_DATA_TOO_LONG" ||
    err.code === "WARN_DATA_TRUNCATED" ||
    err.code === "ER_TRUNCATED_WRONG_VALUE"
  ) {
    return jsonError(400, "ข้อมูลไม่ถูกต้องหรือยาวเกินกำหนด");
  }

  if (
    err.code === "ER_BAD_NULL_ERROR" ||
    err.code === "ER_NO_DEFAULT_FOR_FIELD"
  ) {
    return jsonError(400, "ข้อมูลที่จำเป็นไม่ครบถ้วน");
  }

  if (err.code === "ER_LOCK_DEADLOCK" || err.code === "ER_LOCK_WAIT_TIMEOUT") {
    return jsonError(503, "ระบบกำลังใช้งานหนาแน่น กรุณาลองใหม่อีกครั้ง");
  }

  if (err.code && CONNECTION_ERROR_CODES.has(err.code)) {
    return jsonError(503, "เชื่อมต่อฐานข้อมูลไม่ได้");
  }

  console.error("[api] unexpected error:", error);
  return jsonError(500, "เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์");
}
