import { ApiError, handleError, jsonOk } from "@/lib/api/http";
import { parseAdvanceCreate } from "@/lib/api/inputs";
import { readJson } from "@/lib/api/validate";
import {
  createAdvance,
  employeeExists,
  findAdvanceDuplicate,
} from "@/lib/payroll";

/**
 * POST /api/advances
 * บันทึกการเบิกเงินล่วงหน้า
 * - ซ้ำเมื่อ emp_id + advance_date + amount ตรงกัน → 409
 */
export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const input = parseAdvanceCreate(body);

    if (!(await employeeExists(input.empId))) {
      throw new ApiError(400, "ไม่พบพนักงาน");
    }

    const duplicate = await findAdvanceDuplicate(
      input.empId,
      input.date,
      input.amount,
    );

    if (duplicate) {
      throw new ApiError(
        409,
        "มีรายการเบิกเงินจำนวนนี้ในวันที่เลือกแล้ว",
        { duplicate: true },
      );
    }

    const data = await createAdvance(input);

    return jsonOk({ success: true, id: data.id, data }, 201);
  } catch (error) {
    return handleError(error);
  }
}
