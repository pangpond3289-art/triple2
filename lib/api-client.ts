/**
 * API client สำหรับเรียก Route Handlers จากฝั่ง browser
 * - แปลง error เป็น ApiClientError พร้อมข้อความภาษาไทยจาก server
 * - แยกธง duplicate (409) ให้ UI แสดงเป็น warning ได้
 */

import type {
  AdvancePayload,
  AdvanceRow,
  EmployeePayload,
  EmployeeRow,
  ItemType,
  PayrollData,
  WorkLogPayload,
  WorkLogRow,
} from "@/lib/payroll-types";

export class ApiClientError extends Error {
  readonly status: number;
  readonly duplicate: boolean;

  constructor(status: number, message: string, duplicate = false) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.duplicate = duplicate;
  }
}

type JsonObject = Record<string, unknown>;

async function request<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(path, {
      ...init,
      headers: {
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        ...init?.headers,
      },
      cache: "no-store",
    });
  } catch {
    throw new ApiClientError(
      0,
      "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาตรวจสอบการเชื่อมต่อ",
    );
  }

  const text = await response.text();
  let payload: unknown = null;

  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const body = (payload ?? {}) as JsonObject;
    const message =
      typeof body.message === "string" && body.message
        ? body.message
        : "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง";

    throw new ApiClientError(
      response.status,
      message,
      body.duplicate === true,
    );
  }

  return payload as T;
}

export type WorkLogSaveResult = {
  success: boolean;
  isUpdate: boolean;
  id: string;
  data: WorkLogRow;
};

export type AdvanceCreateResult = {
  success: boolean;
  id: string;
  data: AdvanceRow;
};

export type EmployeeCreateResult = {
  success: boolean;
  id: string;
  data: EmployeeRow;
};

export const api = {
  getPayroll(): Promise<PayrollData> {
    return request<PayrollData>("/api/payroll");
  },

  saveWorkLog(payload: WorkLogPayload): Promise<WorkLogSaveResult> {
    return request<WorkLogSaveResult>("/api/work-logs", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  createAdvance(
    payload: AdvancePayload,
  ): Promise<AdvanceCreateResult> {
    return request<AdvanceCreateResult>("/api/advances", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  createEmployee(
    payload: EmployeePayload,
  ): Promise<EmployeeCreateResult> {
    return request<EmployeeCreateResult>("/api/employees", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateItem<T = unknown>(
    type: ItemType,
    id: string,
    patch: JsonObject,
  ): Promise<{ success: boolean; data: T }> {
    return request<{ success: boolean; data: T }>(
      `/api/items/${type}/${encodeURIComponent(id)}`,
      { method: "PUT", body: JSON.stringify(patch) },
    );
  },

  deleteItem(
    type: ItemType,
    id: string,
  ): Promise<{ success: boolean; id: string }> {
    return request<{ success: boolean; id: string }>(
      `/api/items/${type}/${encodeURIComponent(id)}`,
      { method: "DELETE" },
    );
  },
};

/** แปลง error ที่ไม่รู้จักให้เป็นข้อความสำหรับ toast */
export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง";
}

export function isDuplicateError(error: unknown): boolean {
  return error instanceof ApiClientError && error.duplicate;
}
