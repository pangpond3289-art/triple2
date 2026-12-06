"use client";

import { Icon } from "@/components/payroll/icons";
import { ALL_EMPLOYEES } from "@/lib/payroll-calc";
import type { EmployeeRow } from "@/lib/payroll-types";

type Props = {
  employees: EmployeeRow[];
  value: string;
  onChange: (value: string) => void;
};

export default function EmployeeFilter({
  employees,
  value,
  onChange,
}: Props) {
  return (
    <div className="flex flex-col items-stretch justify-between gap-2.5 rounded-2xl border border-line bg-white p-3.5 shadow-sm sm:flex-row sm:items-center sm:gap-3 sm:rounded-3xl sm:p-4">
      <div className="flex w-full flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
        <label
          htmlFor="employee-filter"
          className="flex items-center gap-1.5 whitespace-nowrap text-sm font-bold text-ink-deep sm:text-base"
        >
          <Icon name="filter" className="h-4 w-4 text-rose" />
          <span>เลือกดูพนักงาน:</span>
        </label>
        <select
          id="employee-filter"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="block w-full rounded-xl border border-line bg-cream/60 p-2.5 text-base font-semibold text-ink-deep outline-none transition focus:border-rose focus:ring-2 focus:ring-rose/15 sm:w-80 sm:rounded-2xl sm:text-base"
        >
          <option value={ALL_EMPLOYEES}>
            👤 พนักงานทุกคน (ตารางแยกรายคน)
          </option>
          {employees.map((employee) => (
            <option key={employee.id} value={employee.id}>
              👤 {employee.nickname}
              {employee.position ? ` - ${employee.position}` : ""}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
