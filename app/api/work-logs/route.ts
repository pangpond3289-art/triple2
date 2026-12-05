import { ApiError, handleError, jsonOk } from "@/lib/api/http";
import { parseWorkLogCreate } from "@/lib/api/inputs";
import { readJson } from "@/lib/api/validate";
import { employeeExists, upsertWorkLog } from "@/lib/payroll";

/**
 * POST /api/work-logs
 * บันทึกงาน / OT
 * - ถ้ามี emp_id + work_date เดิมอยู่แล้ว → อัปเดตแถวเดิม
 * - isUpdate = true เมื่อเป็นการอัปเดต
 */
export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const input = parseWorkLogCreate(body);

    if (!(await employeeExists(input.empId))) {
      throw new ApiError(400, "ไม่พบพนักงาน");
    }

    const result = await upsertWorkLog(input);

    return jsonOk({
      success: true,
      isUpdate: result.isUpdate,
      id: result.id,
      data: result.data,
    });
  } catch (error) {
    return handleError(error);
  }
}
