/**
 * แปลง request body → input ของแต่ละ entity
 * รองรับทั้ง camelCase และ snake_case (alias) เพื่อการ migrate
 */

import type {
  AdvanceInput,
  AdvancePatch,
  EmployeeInput,
  EmployeePatch,
  WorkLogInput,
  WorkLogPatch,
} from "@/lib/payroll";
import { LOCATIONS, WORK_TYPES } from "@/lib/payroll";

import {
  has,
  parseDate,
  parseEnum,
  parseIdCard,
  parseMoney,
  parseString,
  pick,
} from "./validate";

const EMP_KEYS = ["empId", "emp_id"] as const;
const DATE_KEYS = [
  "date",
  "workDate",
  "work_date",
  "advanceDate",
  "advance_date",
] as const;
const NORMAL_KEYS = ["normalAmount", "normal_amount"] as const;
const OT_KEYS = ["otAmount", "ot_amount"] as const;
const WORK_TYPE_KEYS = ["workType", "work_type"] as const;
const FULL_NAME_KEYS = ["fullName", "full_name"] as const;
const ID_CARD_KEYS = ["idCard", "id_card"] as const;
const BKK_KEYS = ["bkkDaily", "bkk_daily"] as const;
const UPCOUNTRY_KEYS = ["upcountryDaily", "upcountry_daily"] as const;
const NICKNAME_KEYS = ["nickname", "name"] as const;

export function parseWorkLogCreate(
  body: Record<string, unknown>,
): WorkLogInput {
  return {
    empId: parseString(pick(body, EMP_KEYS), "พนักงาน", {
      required: true,
      max: 36,
    }),
    date: parseDate(pick(body, DATE_KEYS), "วันที่ทำงาน"),
    location: parseEnum(
      pick(body, ["location"]),
      LOCATIONS,
      "สถานที่ทำงาน",
      "bkk",
    ),
    normalAmount: parseMoney(pick(body, NORMAL_KEYS), "ค่าแรงปกติ", {
      required: false,
    }),
    otAmount: parseMoney(pick(body, OT_KEYS), "ค่า OT", {
      required: false,
    }),
    note: parseString(pick(body, ["note"]), "หมายเหตุ", { max: 500 }),
    workType: parseEnum(
      pick(body, WORK_TYPE_KEYS),
      WORK_TYPES,
      "ประเภทงาน",
      "full",
    ),
    site: parseString(pick(body, ["site"]), "สถานที่ก่อสร้าง", {
      max: 255,
    }),
  };
}

export function parseWorkLogPatch(
  body: Record<string, unknown>,
): WorkLogPatch {
  const patch: WorkLogPatch = {};

  if (has(body, EMP_KEYS)) {
    patch.empId = parseString(pick(body, EMP_KEYS), "พนักงาน", {
      required: true,
      max: 36,
    });
  }

  if (has(body, DATE_KEYS)) {
    patch.date = parseDate(pick(body, DATE_KEYS), "วันที่ทำงาน");
  }

  if (has(body, ["location"])) {
    patch.location = parseEnum(
      pick(body, ["location"]),
      LOCATIONS,
      "สถานที่ทำงาน",
    );
  }

  if (has(body, NORMAL_KEYS)) {
    patch.normalAmount = parseMoney(
      pick(body, NORMAL_KEYS),
      "ค่าแรงปกติ",
    );
  }

  if (has(body, OT_KEYS)) {
    patch.otAmount = parseMoney(pick(body, OT_KEYS), "ค่า OT");
  }

  if (has(body, ["note"])) {
    patch.note = parseString(pick(body, ["note"]), "หมายเหตุ", {
      max: 500,
    });
  }

  if (has(body, WORK_TYPE_KEYS)) {
    patch.workType = parseEnum(
      pick(body, WORK_TYPE_KEYS),
      WORK_TYPES,
      "ประเภทงาน",
    );
  }

  if (has(body, ["site"])) {
    patch.site = parseString(pick(body, ["site"]), "สถานที่ก่อสร้าง", {
      max: 255,
    });
  }

  return patch;
}

export function parseAdvanceCreate(
  body: Record<string, unknown>,
): AdvanceInput {
  return {
    empId: parseString(pick(body, EMP_KEYS), "พนักงาน", {
      required: true,
      max: 36,
    }),
    date: parseDate(pick(body, DATE_KEYS), "วันที่เบิกเงิน"),
    amount: parseMoney(pick(body, ["amount"]), "จำนวนเงินเบิก", {
      min: 0.01,
    }),
    note: parseString(pick(body, ["note"]), "หมายเหตุ", { max: 500 }),
  };
}

export function parseAdvancePatch(
  body: Record<string, unknown>,
): AdvancePatch {
  const patch: AdvancePatch = {};

  if (has(body, DATE_KEYS)) {
    patch.date = parseDate(pick(body, DATE_KEYS), "วันที่เบิกเงิน");
  }

  if (has(body, ["amount"])) {
    patch.amount = parseMoney(pick(body, ["amount"]), "จำนวนเงินเบิก", {
      min: 0.01,
    });
  }

  if (has(body, ["note"])) {
    patch.note = parseString(pick(body, ["note"]), "หมายเหตุ", {
      max: 500,
    });
  }

  return patch;
}

export function parseEmployeeCreate(
  body: Record<string, unknown>,
): EmployeeInput {
  return {
    nickname: parseString(pick(body, NICKNAME_KEYS), "ชื่อเล่น", {
      required: true,
      max: 100,
    }),
    fullName: parseString(pick(body, FULL_NAME_KEYS), "ชื่อ-นามสกุล", {
      max: 255,
    }),
    position: parseString(pick(body, ["position"]), "ตำแหน่ง", {
      max: 150,
    }),
    idCard: parseIdCard(pick(body, ID_CARD_KEYS)),
    bkkDaily: parseMoney(pick(body, BKK_KEYS), "ค่าแรง กทม.", {
      required: false,
    }),
    upcountryDaily: parseMoney(
      pick(body, UPCOUNTRY_KEYS),
      "ค่าแรงต่างจังหวัด",
      { required: false },
    ),
  };
}

export function parseEmployeePatch(
  body: Record<string, unknown>,
): EmployeePatch {
  const patch: EmployeePatch = {};

  if (has(body, NICKNAME_KEYS)) {
    patch.nickname = parseString(pick(body, NICKNAME_KEYS), "ชื่อเล่น", {
      required: true,
      max: 100,
    });
  }

  if (has(body, FULL_NAME_KEYS)) {
    patch.fullName = parseString(
      pick(body, FULL_NAME_KEYS),
      "ชื่อ-นามสกุล",
      { max: 255 },
    );
  }

  if (has(body, ["position"])) {
    patch.position = parseString(pick(body, ["position"]), "ตำแหน่ง", {
      max: 150,
    });
  }

  if (has(body, ID_CARD_KEYS)) {
    patch.idCard = parseIdCard(pick(body, ID_CARD_KEYS));
  }

  if (has(body, BKK_KEYS)) {
    patch.bkkDaily = parseMoney(pick(body, BKK_KEYS), "ค่าแรง กทม.");
  }

  if (has(body, UPCOUNTRY_KEYS)) {
    patch.upcountryDaily = parseMoney(
      pick(body, UPCOUNTRY_KEYS),
      "ค่าแรงต่างจังหวัด",
    );
  }

  return patch;
}
