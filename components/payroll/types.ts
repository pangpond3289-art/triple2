import type {
  AdvanceRow,
  EmployeeRow,
  ItemType,
  WorkLogRow,
} from "@/lib/payroll-types";

export type ToastType = "success" | "error" | "warning";

export type ToastMessage = {
  id: number;
  message: string;
  type: ToastType;
};

export type ModalState =
  | { kind: "none" }
  | { kind: "employeeDirectory" }
  | { kind: "work"; item: WorkLogRow | null }
  | { kind: "advance"; item: AdvanceRow | null }
  | { kind: "employee"; item: EmployeeRow | null }
  | { kind: "advanceHistory"; empId: string };

export type ConfirmState = {
  type: ItemType;
  id: string;
  title: string;
  message: string;
};

export type ExportTarget = {
  employee: EmployeeRow;
  logs: WorkLogRow[];
  advances: AdvanceRow[];
  periodKey: string;
  periodLabel: string;
};
