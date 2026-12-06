"use client";

import { Icon } from "@/components/payroll/icons";
import type { EmployeeRow } from "@/lib/payroll-types";
import { formatCurrency } from "@/lib/payroll-format";

import Modal from "./Modal";

type Props = {
  employees: EmployeeRow[];
  onClose: () => void;
};

export default function EmployeeDirectoryModal({
  employees,
  onClose,
}: Props) {
  return (
    <Modal
      title="ข้อมูลพนักงาน"
      icon={<Icon name="user" className="h-5 w-5 text-rose" />}
      maxWidth="max-w-2xl"
      onClose={onClose}
    >
      {employees.length === 0 ? (
        <p className="rounded-2xl bg-cream p-5 text-center text-sm font-medium text-muted">
          ยังไม่มีข้อมูลพนักงาน
        </p>
      ) : (
        <div className="max-h-[65dvh] space-y-3 overflow-y-auto pr-1">
          {employees.map((employee) => (
            <section
              key={employee.id}
              className="rounded-2xl border border-bloom bg-cream p-3 sm:p-4"
            >
              <div className="flex items-start gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-bloom text-ink-deep">
                  <Icon name="user" className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <h4 className="truncate text-base font-extrabold text-ink-deep">
                    {employee.nickname || employee.name}
                  </h4>
                  <p className="mt-0.5 text-xs font-medium text-rose-deep">
                    {[employee.fullName, employee.position]
                      .filter(Boolean)
                      .join(" · ") || "ไม่ระบุชื่อ-นามสกุลหรือตำแหน่ง"}
                  </p>
                  {employee.idCard && (
                    <p className="mt-1 text-xs text-muted">
                      ID: {employee.idCard}
                    </p>
                  )}
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-white px-3 py-2">
                  <span className="block text-[11px] font-medium text-muted">
                    ค่าแรง กทม. / วัน
                  </span>
                  <span className="mt-0.5 block text-sm font-bold text-ink-deep">
                    {formatCurrency(employee.bkkDaily)}
                  </span>
                </div>
                <div className="rounded-xl bg-white px-3 py-2">
                  <span className="block text-[11px] font-medium text-muted">
                    ค่าแรงต่างจังหวัด / วัน
                  </span>
                  <span className="mt-0.5 block text-sm font-bold text-ink-deep">
                    {formatCurrency(employee.upcountryDaily)}
                  </span>
                </div>
              </div>
            </section>
          ))}
        </div>
      )}
    </Modal>
  );
}
