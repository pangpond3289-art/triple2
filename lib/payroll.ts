import type {
  ResultSetHeader,
  RowDataPacket,
} from "mysql2/promise";

import { ApiError } from "@/lib/api/http";
import { newId } from "@/lib/api/ids";
import { getPool } from "@/lib/db";
import type {
  AdvanceInput,
  AdvancePatch,
  AdvanceRow,
  EmployeeInput,
  EmployeePatch,
  EmployeeRow,
  Location,
  PayrollData,
  WorkLogInput,
  WorkLogPatch,
  WorkLogRow,
  WorkType,
} from "@/lib/payroll-types";

// re-export ให้ route handlers / input parsers เดิม import จาก "@/lib/payroll" ได้เหมือนเดิม
export { LOCATIONS, WORK_TYPES } from "@/lib/payroll-types";
export type {
  AdvanceInput,
  AdvancePatch,
  AdvanceRow,
  EmployeeInput,
  EmployeePatch,
  EmployeeRow,
  Location,
  PayrollData,
  WorkLogInput,
  WorkLogPatch,
  WorkLogRow,
  WorkType,
} from "@/lib/payroll-types";

const EMPLOYEE_SELECT = `
  SELECT id, nickname, full_name, position, id_card,
         bkk_daily, upcountry_daily
  FROM employees
`;

const WORK_SELECT = `
  SELECT id, emp_id, work_date, location, normal_amount, ot_amount,
         note, work_type, site
  FROM work_logs
`;

const ADVANCE_SELECT = `
  SELECT id, emp_id, advance_date, amount, note
  FROM advances
`;

function toDateString(value: unknown): string {
  if (value instanceof Date) {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, "0");
    const day = String(value.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }
  return String(value ?? "").slice(0, 10);
}

function mapEmployee(row: RowDataPacket): EmployeeRow {
  const nickname = String(row.nickname ?? "");
  const fullName = String(row.full_name ?? "");

  return {
    id: String(row.id),
    nickname,
    fullName,
    position: String(row.position ?? ""),
    idCard: row.id_card === null || row.id_card === undefined
      ? ""
      : String(row.id_card),
    bkkDaily: Number(row.bkk_daily ?? 0),
    upcountryDaily: Number(row.upcountry_daily ?? 0),
    name: nickname + (fullName ? ` (${fullName})` : ""),
  };
}

function mapWorkLog(row: RowDataPacket): WorkLogRow {
  return {
    id: String(row.id),
    empId: String(row.emp_id),
    date: toDateString(row.work_date),
    location: String(row.location) as Location,
    normalAmount: Number(row.normal_amount ?? 0),
    otAmount: Number(row.ot_amount ?? 0),
    note: String(row.note ?? ""),
    workType: String(row.work_type) as WorkType,
    site: String(row.site ?? ""),
  };
}

function mapAdvance(row: RowDataPacket): AdvanceRow {
  return {
    id: String(row.id),
    empId: String(row.emp_id),
    date: toDateString(row.advance_date),
    amount: Number(row.amount ?? 0),
    note: String(row.note ?? ""),
  };
}

export async function getPayroll(): Promise<PayrollData> {
  const pool = getPool();

  const [employeeResult, workResult, advanceResult] = await Promise.all([
    pool.execute<RowDataPacket[]>(
      `${EMPLOYEE_SELECT} ORDER BY nickname ASC`,
    ),
    pool.execute<RowDataPacket[]>(
      `${WORK_SELECT} ORDER BY work_date DESC, created_at DESC`,
    ),
    pool.execute<RowDataPacket[]>(
      `${ADVANCE_SELECT} ORDER BY advance_date DESC, created_at DESC`,
    ),
  ]);

  return {
    employees: employeeResult[0].map(mapEmployee),
    workLogs: workResult[0].map(mapWorkLog),
    advances: advanceResult[0].map(mapAdvance),
  };
}

export async function employeeExists(empId: string): Promise<boolean> {
  const [rows] = await getPool().execute<RowDataPacket[]>(
    "SELECT 1 FROM employees WHERE id = ? LIMIT 1",
    [empId],
  );
  return rows.length > 0;
}

export async function getEmployeeById(
  id: string,
): Promise<EmployeeRow | null> {
  const [rows] = await getPool().execute<RowDataPacket[]>(
    `${EMPLOYEE_SELECT} WHERE id = ? LIMIT 1`,
    [id],
  );
  return rows.length > 0 ? mapEmployee(rows[0]) : null;
}

export async function getWorkLogById(
  id: string,
): Promise<WorkLogRow | null> {
  const [rows] = await getPool().execute<RowDataPacket[]>(
    `${WORK_SELECT} WHERE id = ? LIMIT 1`,
    [id],
  );
  return rows.length > 0 ? mapWorkLog(rows[0]) : null;
}

export async function getAdvanceById(
  id: string,
): Promise<AdvanceRow | null> {
  const [rows] = await getPool().execute<RowDataPacket[]>(
    `${ADVANCE_SELECT} WHERE id = ? LIMIT 1`,
    [id],
  );
  return rows.length > 0 ? mapAdvance(rows[0]) : null;
}

export async function findWorkLogByEmpDate(
  empId: string,
  date: string,
): Promise<WorkLogRow | null> {
  const [rows] = await getPool().execute<RowDataPacket[]>(
    `${WORK_SELECT} WHERE emp_id = ? AND work_date = ? LIMIT 1`,
    [empId, date],
  );
  return rows.length > 0 ? mapWorkLog(rows[0]) : null;
}

export async function findAdvanceDuplicate(
  empId: string,
  date: string,
  amount: number,
  excludeId?: string,
): Promise<boolean> {
  const params: Array<string | number> = [empId, date, amount];
  let sql = `
    SELECT id FROM advances
    WHERE emp_id = ? AND advance_date = ? AND amount = ?
  `;

  if (excludeId) {
    sql += " AND id <> ?";
    params.push(excludeId);
  }

  sql += " LIMIT 1";

  const [rows] = await getPool().execute<RowDataPacket[]>(sql, params);
  return rows.length > 0;
}

export async function findEmployeeDuplicate(
  nickname: string,
  idCard: string | null,
  excludeId?: string,
): Promise<"nickname" | "idCard" | null> {
  const pool = getPool();

  const nicknameParams: Array<string> = [nickname];
  let nicknameSql = "SELECT id FROM employees WHERE nickname = ?";

  if (excludeId) {
    nicknameSql += " AND id <> ?";
    nicknameParams.push(excludeId);
  }

  nicknameSql += " LIMIT 1";

  const [nicknameRows] = await pool.execute<RowDataPacket[]>(
    nicknameSql,
    nicknameParams,
  );

  if (nicknameRows.length > 0) return "nickname";

  if (idCard) {
    const idCardParams: Array<string> = [idCard];
    let idCardSql = "SELECT id FROM employees WHERE id_card = ?";

    if (excludeId) {
      idCardSql += " AND id <> ?";
      idCardParams.push(excludeId);
    }

    idCardSql += " LIMIT 1";

    const [idCardRows] = await pool.execute<RowDataPacket[]>(
      idCardSql,
      idCardParams,
    );

    if (idCardRows.length > 0) return "idCard";
  }

  return null;
}

/**
 * บันทึกงานแบบ upsert ตาม UNIQUE(emp_id, work_date)
 * - affectedRows 1 = เพิ่มใหม่
 * - affectedRows 2 หรือ 0 = อัปเดตแถวเดิม
 */
export async function upsertWorkLog(
  input: WorkLogInput,
): Promise<{ id: string; isUpdate: boolean; data: WorkLogRow }> {
  const candidateId = newId("w");

  const [result] = await getPool().execute<ResultSetHeader>(
    `
      INSERT INTO work_logs
        (id, emp_id, work_date, location, normal_amount, ot_amount,
         note, work_type, site)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        location = VALUES(location),
        normal_amount = VALUES(normal_amount),
        ot_amount = VALUES(ot_amount),
        note = VALUES(note),
        work_type = VALUES(work_type),
        site = VALUES(site)
    `,
    [
      candidateId,
      input.empId,
      input.date,
      input.location,
      input.normalAmount,
      input.otAmount,
      input.note,
      input.workType,
      input.site,
    ],
  );

  const data = await findWorkLogByEmpDate(input.empId, input.date);

  if (!data) {
    throw new Error("ไม่พบบันทึกงานที่เพิ่งบันทึก");
  }

  return {
    id: data.id,
    isUpdate: result.affectedRows !== 1,
    data,
  };
}

export async function createAdvance(
  input: AdvanceInput,
): Promise<AdvanceRow> {
  const id = newId("adv");

  await getPool().execute(
    `
      INSERT INTO advances (id, emp_id, advance_date, amount, note)
      VALUES (?, ?, ?, ?, ?)
    `,
    [id, input.empId, input.date, input.amount, input.note],
  );

  const data = await getAdvanceById(id);

  if (!data) {
    throw new Error("ไม่พบรายการเบิกเงินที่เพิ่งบันทึก");
  }

  return data;
}

export async function createEmployee(
  input: EmployeeInput,
): Promise<EmployeeRow> {
  const id = newId("emp");

  await getPool().execute(
    `
      INSERT INTO employees
        (id, nickname, full_name, position, id_card,
         bkk_daily, upcountry_daily)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
    [
      id,
      input.nickname,
      input.fullName,
      input.position,
      input.idCard,
      input.bkkDaily,
      input.upcountryDaily,
    ],
  );

  const data = await getEmployeeById(id);

  if (!data) {
    throw new Error("ไม่พบพนักงานที่เพิ่งบันทึก");
  }

  return data;
}

export async function updateWorkLog(
  id: string,
  patch: WorkLogPatch,
): Promise<WorkLogRow> {
  const existing = await getWorkLogById(id);

  if (!existing) {
    throw new ApiError(404, "ไม่พบข้อมูลที่ต้องการ");
  }

  if (patch.empId !== undefined && patch.empId !== existing.empId) {
    throw new ApiError(400, "ไม่สามารถเปลี่ยนพนักงานของรายการนี้ได้");
  }

  const next = {
    date: patch.date ?? existing.date,
    location: patch.location ?? existing.location,
    normalAmount: patch.normalAmount ?? existing.normalAmount,
    otAmount: patch.otAmount ?? existing.otAmount,
    note: patch.note ?? existing.note,
    workType: patch.workType ?? existing.workType,
    site: patch.site ?? existing.site,
  };

  if (next.date !== existing.date) {
    const conflict = await findWorkLogByEmpDate(
      existing.empId,
      next.date,
    );

    if (conflict && conflict.id !== id) {
      throw new ApiError(
        409,
        "มีบันทึกงานของพนักงานคนนี้ในวันที่เลือกแล้ว",
        { duplicate: true },
      );
    }
  }

  await getPool().execute(
    `
      UPDATE work_logs
      SET work_date = ?, location = ?, normal_amount = ?, ot_amount = ?,
          note = ?, work_type = ?, site = ?
      WHERE id = ?
    `,
    [
      next.date,
      next.location,
      next.normalAmount,
      next.otAmount,
      next.note,
      next.workType,
      next.site,
      id,
    ],
  );

  const updated = await getWorkLogById(id);

  if (!updated) {
    throw new Error("ไม่พบบันทึกงานหลังอัปเดต");
  }

  return updated;
}

export async function updateAdvance(
  id: string,
  patch: AdvancePatch,
): Promise<AdvanceRow> {
  const existing = await getAdvanceById(id);

  if (!existing) {
    throw new ApiError(404, "ไม่พบข้อมูลที่ต้องการ");
  }

  const next = {
    date: patch.date ?? existing.date,
    amount: patch.amount ?? existing.amount,
    note: patch.note ?? existing.note,
  };

  const conflict = await findAdvanceDuplicate(
    existing.empId,
    next.date,
    next.amount,
    id,
  );

  if (conflict) {
    throw new ApiError(
      409,
      "มีรายการเบิกเงินจำนวนนี้ในวันที่เลือกแล้ว",
      { duplicate: true },
    );
  }

  await getPool().execute(
    `
      UPDATE advances
      SET advance_date = ?, amount = ?, note = ?
      WHERE id = ?
    `,
    [next.date, next.amount, next.note, id],
  );

  const updated = await getAdvanceById(id);

  if (!updated) {
    throw new Error("ไม่พบรายการเบิกเงินหลังอัปเดต");
  }

  return updated;
}

export async function updateEmployee(
  id: string,
  patch: EmployeePatch,
): Promise<EmployeeRow> {
  const existing = await getEmployeeById(id);

  if (!existing) {
    throw new ApiError(404, "ไม่พบข้อมูลที่ต้องการ");
  }

  const next = {
    nickname: patch.nickname ?? existing.nickname,
    fullName: patch.fullName ?? existing.fullName,
    position: patch.position ?? existing.position,
    // existing.idCard = "" หมายถึง DB เก็บ NULL
    idCard:
      patch.idCard === undefined
        ? existing.idCard || null
        : patch.idCard,
    bkkDaily: patch.bkkDaily ?? existing.bkkDaily,
    upcountryDaily:
      patch.upcountryDaily ?? existing.upcountryDaily,
  };

  const duplicate = await findEmployeeDuplicate(
    next.nickname,
    next.idCard,
    id,
  );

  if (duplicate === "nickname") {
    throw new ApiError(409, "มีชื่อเล่นพนักงานคนนี้ในระบบแล้ว", {
      duplicate: true,
    });
  }

  if (duplicate === "idCard") {
    throw new ApiError(409, "มีเลขประจำตัวนี้ในระบบแล้ว", {
      duplicate: true,
    });
  }

  await getPool().execute(
    `
      UPDATE employees
      SET nickname = ?, full_name = ?, position = ?, id_card = ?,
          bkk_daily = ?, upcountry_daily = ?
      WHERE id = ?
    `,
    [
      next.nickname,
      next.fullName,
      next.position,
      next.idCard,
      next.bkkDaily,
      next.upcountryDaily,
      id,
    ],
  );

  const updated = await getEmployeeById(id);

  if (!updated) {
    throw new Error("ไม่พบพนักงานหลังอัปเดต");
  }

  return updated;
}

export async function deleteWorkLog(id: string): Promise<boolean> {
  const [result] = await getPool().execute<ResultSetHeader>(
    "DELETE FROM work_logs WHERE id = ?",
    [id],
  );
  return result.affectedRows > 0;
}

export async function deleteAdvance(id: string): Promise<boolean> {
  const [result] = await getPool().execute<ResultSetHeader>(
    "DELETE FROM advances WHERE id = ?",
    [id],
  );
  return result.affectedRows > 0;
}

export async function deleteEmployee(id: string): Promise<boolean> {
  const [result] = await getPool().execute<ResultSetHeader>(
    "DELETE FROM employees WHERE id = ?",
    [id],
  );
  return result.affectedRows > 0;
}
