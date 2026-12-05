/**
 * DTO types ที่ใช้ร่วมกันระหว่าง server (lib/payroll.ts) และ UI
 * ไฟล์นี้ต้องไม่ import อะไรจาก server เพื่อให้ client component ใช้ได้
 */

export const LOCATIONS = ["bkk", "upcountry"] as const;
export const WORK_TYPES = ["full", "half", "none"] as const;

export type Location = (typeof LOCATIONS)[number];
export type WorkType = (typeof WORK_TYPES)[number];

export type EmployeeRow = {
  id: string;
  nickname: string;
  fullName: string;
  position: string;
  /** "" เมื่อไม่มีเลขเอกสาร (DB เก็บ NULL) */
  idCard: string;
  bkkDaily: number;
  upcountryDaily: number;
  /** ฟิลด์คำนวณเพื่อความเข้ากันได้กับ frontend เดิม */
  name: string;
};

export type WorkLogRow = {
  id: string;
  empId: string;
  date: string;
  location: Location;
  normalAmount: number;
  otAmount: number;
  note: string;
  workType: WorkType;
  site: string;
};

export type AdvanceRow = {
  id: string;
  empId: string;
  date: string;
  amount: number;
  note: string;
};

export type PayrollData = {
  employees: EmployeeRow[];
  workLogs: WorkLogRow[];
  advances: AdvanceRow[];
};

export type WorkLogInput = {
  empId: string;
  date: string;
  location: Location;
  normalAmount: number;
  otAmount: number;
  note: string;
  workType: WorkType;
  site: string;
};

export type WorkLogPatch = Partial<Omit<WorkLogInput, "empId">> & {
  empId?: string;
};

export type AdvanceInput = {
  empId: string;
  date: string;
  amount: number;
  note: string;
};

export type AdvancePatch = Partial<Omit<AdvanceInput, "empId">>;

export type EmployeeInput = {
  nickname: string;
  fullName: string;
  position: string;
  idCard: string | null;
  bkkDaily: number;
  upcountryDaily: number;
};

export type EmployeePatch = Partial<Omit<EmployeeInput, "idCard">> & {
  idCard?: string | null;
};

/** ชื่อ type ที่ UI ใช้เรียก payload ตอนส่ง API */
export type WorkLogPayload = WorkLogInput;
export type AdvancePayload = AdvanceInput;
export type EmployeePayload = EmployeeInput;

export type ItemType = "work" | "advance" | "employee";
