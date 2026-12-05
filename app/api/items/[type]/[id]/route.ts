import { ApiError, handleError, jsonOk } from "@/lib/api/http";
import {
  parseAdvancePatch,
  parseEmployeePatch,
  parseWorkLogPatch,
} from "@/lib/api/inputs";
import { readJson } from "@/lib/api/validate";
import {
  deleteAdvance,
  deleteEmployee,
  deleteWorkLog,
  updateAdvance,
  updateEmployee,
  updateWorkLog,
} from "@/lib/payroll";

const ITEM_TYPES = ["work", "advance", "employee"] as const;

type ItemType = (typeof ITEM_TYPES)[number];

type RouteParams = {
  params: Promise<{ type: string; id: string }>;
};

function parseType(value: string): ItemType {
  if (!ITEM_TYPES.includes(value as ItemType)) {
    throw new ApiError(
      400,
      "ประเภทข้อมูลไม่ถูกต้อง (work, advance, employee)",
    );
  }
  return value as ItemType;
}

function parseId(value: string): string {
  const id = value.trim();

  if (!id || id.length > 36) {
    throw new ApiError(400, "รหัสข้อมูลไม่ถูกต้อง");
  }

  return id;
}

/**
 * PUT /api/items/{type}/{id}
 * แก้ไขข้อมูล work / advance / employee (partial update)
 */
export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const { type, id } = await params;
    const itemType = parseType(type);
    const itemId = parseId(id);
    const body = await readJson(request);

    if (itemType === "work") {
      const data = await updateWorkLog(itemId, parseWorkLogPatch(body));
      return jsonOk({ success: true, data });
    }

    if (itemType === "advance") {
      const data = await updateAdvance(itemId, parseAdvancePatch(body));
      return jsonOk({ success: true, data });
    }

    const data = await updateEmployee(itemId, parseEmployeePatch(body));
    return jsonOk({ success: true, data });
  } catch (error) {
    return handleError(error);
  }
}

/**
 * DELETE /api/items/{type}/{id}
 * ลบข้อมูล work / advance / employee
 */
export async function DELETE(_request: Request, { params }: RouteParams) {
  try {
    const { type, id } = await params;
    const itemType = parseType(type);
    const itemId = parseId(id);

    const deleted =
      itemType === "work"
        ? await deleteWorkLog(itemId)
        : itemType === "advance"
          ? await deleteAdvance(itemId)
          : await deleteEmployee(itemId);

    if (!deleted) {
      throw new ApiError(404, "ไม่พบข้อมูลที่ต้องการ");
    }

    return jsonOk({ success: true, id: itemId });
  } catch (error) {
    return handleError(error);
  }
}
