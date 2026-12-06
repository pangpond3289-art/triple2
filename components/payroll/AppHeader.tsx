"use client";

import { Icon } from "@/components/payroll/icons";
import PeriodDropdown from "@/components/payroll/PeriodDropdown";

type Props = {
  periods: string[];
  selectedPeriod: string;
  currentPeriodKey: string;
  onSelectPeriod: (key: string) => void;
  onAddEmployee: () => void;
};

export default function AppHeader({
  periods,
  selectedPeriod,
  currentPeriodKey,
  onSelectPeriod,
  onAddEmployee,
}: Props) {
  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-cream/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-3 py-2.5 sm:flex-row sm:gap-4 sm:px-4 sm:py-3.5">
        <div className="flex w-full items-center gap-2.5 text-left sm:w-auto sm:gap-3">
          <div className="flex shrink-0 items-center justify-center rounded-2xl border border-line bg-white p-2 text-rose shadow-sm sm:p-2.5">
            <Icon name="wallet" className="h-6 w-6 sm:h-7 sm:w-7" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold leading-tight text-ink-deep sm:text-2xl">
              ระบบบันทึกค่าแรงพนักงาน
            </h1>
          </div>
        </div>

        <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
          <button
            type="button"
            onClick={onAddEmployee}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-white px-3 py-2 text-xs font-bold text-ink-deep shadow-sm transition hover:bg-lemon/60 active:scale-[0.99] sm:flex-none sm:text-base"
          >
            <Icon name="user-plus" className="h-4 w-4 text-rose" />
            <span>เพิ่มพนักงาน</span>
          </button>

          <PeriodDropdown
            periods={periods}
            selected={selectedPeriod}
            currentPeriodKey={currentPeriodKey}
            onSelect={onSelectPeriod}
          />
        </div>
      </div>
    </header>
  );
}
