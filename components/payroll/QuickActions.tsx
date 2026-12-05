"use client";

import { Icon } from "@/components/payroll/icons";

type Props = {
  onAddWork: () => void;
  onAddAdvance: () => void;
};

export default function QuickActions({
  onAddWork,
  onAddAdvance,
}: Props) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
      <button
        type="button"
        onClick={onAddWork}
        className="group flex items-center justify-between rounded-2xl border-2 border-white bg-lemon p-4 text-left text-ink-deep shadow-sm transition hover:bg-lemon-deep hover:shadow active:scale-[0.99] sm:col-span-2 sm:rounded-3xl sm:p-5"
      >
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-[#d48806] shadow-sm transition group-hover:scale-110 sm:h-14 sm:w-14">
            <Icon
              name="plus-circle"
              className="h-6 w-6 sm:h-7 sm:w-7"
            />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-ink-deep sm:text-2xl">
              บันทึกงาน / OT
            </h2>
            <p className="text-xs font-normal text-rose-deep sm:hidden">
              ลงเวลาทำงานประจำวัน
            </p>
          </div>
        </div>
        <Icon
          name="chevron-right"
          className="h-5 w-5 text-ink-deep/70 transition group-hover:translate-x-1 sm:h-6 sm:w-6"
        />
      </button>

      <button
        type="button"
        onClick={onAddAdvance}
        className="group flex items-center justify-between rounded-2xl border-2 border-bloom bg-white p-4 text-left text-ink-deep shadow-sm transition hover:bg-[#fff9fa] hover:shadow active:scale-[0.99] sm:rounded-3xl sm:p-5"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-bloom text-rose-deep transition group-hover:scale-105 sm:h-12 sm:w-12">
            <Icon name="hand-coins" className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-ink-deep sm:text-lg">
              เบิกเงินล่วงหน้า
            </h3>
          </div>
        </div>
        <Icon
          name="chevron-right"
          className="h-4 w-4 text-ink-deep/70 sm:hidden"
        />
      </button>
    </div>
  );
}
