import { ApiError, handleError, jsonOk } from "@/lib/api/http";
import { parseEmployeeCreate } from "@/lib/api/inputs";
import { readJson } from "@/lib/api/validate";
import { createEmployee, findEmployeeDuplicate } from "@/lib/payroll";

/**
 * POST /api/employees
 * เพิ่มพนักงานใหม่
 * - ชื่อเล่นซ้ำ (ไม่สนตัวพิมพ์เล็ก-ใหญ่) → 409
 * - เลขเอกสารซ้ำ → 409
 */
export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const input = parseEmployeeCreate(body);

    const duplicate = await findEmployeeDuplicate(
      input.nickname,
      input.idCard,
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

    const data = await createEmployee(input);

    return jsonOk({ success: true, id: data.id, data }, 201);
  } catch (error) {
    return handleError(error);
  }
}
