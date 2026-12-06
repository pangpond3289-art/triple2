"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import AppHeader from "@/components/payroll/AppHeader";
import ConfirmDialog from "@/components/payroll/ConfirmDialog";
import EmployeeCard from "@/components/payroll/EmployeeCard";
import EmployeeFilter from "@/components/payroll/EmployeeFilter";
import ExportSheet from "@/components/payroll/ExportSheet";
import { Icon } from "@/components/payroll/icons";
import QuickActions from "@/components/payroll/QuickActions";
import Toast from "@/components/payroll/Toast";
import AdvanceHistoryModal from "@/components/payroll/modals/AdvanceHistoryModal";
import AdvanceModal from "@/components/payroll/modals/AdvanceModal";
import EmployeeModal from "@/components/payroll/modals/EmployeeModal";
import EmployeeDirectoryModal from "@/components/payroll/modals/EmployeeDirectoryModal";
import WorkLogModal from "@/components/payroll/modals/WorkLogModal";
import type {
  ConfirmState,
  ExportTarget,
  ModalState,
  ToastMessage,
  ToastType,
} from "@/components/payroll/types";
import { primaryButtonClass } from "@/components/payroll/ui";
import {
  api,
  getErrorMessage,
  isDuplicateError,
} from "@/lib/api-client";
import {
  ALL_EMPLOYEES,
  ALL_PERIODS,
  filterByPeriod,
  generatePeriodList,
  getCurrentPeriodKey,
  getPeriodKeyFromDate,
  getPeriodLabel,
  sortByDateAsc,
} from "@/lib/payroll-calc";
import {
  formatCurrency,
  formatDateTh,
  formatDateTimeTh,
  sanitizeFileName,
} from "@/lib/payroll-format";
import type {
  AdvancePayload,
  AdvanceRow,
  EmployeePayload,
  EmployeeRow,
  ItemType,
  PayrollData,
  WorkLogPayload,
} from "@/lib/payroll-types";

const subscribeToNothing = () => () => {};

export default function PayrollApp() {
  const [data, setData] = useState<PayrollData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [currentView, setCurrentView] = useState<string>(ALL_EMPLOYEES);
  const [periodOverride, setPeriodOverride] = useState<string | null>(
    null,
  );
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [modal, setModal] = useState<ModalState>({ kind: "none" });
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);
  const [exportTarget, setExportTarget] =
    useState<ExportTarget | null>(null);
  const exportRef = useRef<HTMLDivElement>(null);

  const notify = useCallback(
    (message: string, type: ToastType = "success") => {
      setToast({ id: Date.now(), message, type });
    },
    [],
  );

  const dismissToast = useCallback(() => setToast(null), []);

  const load = useCallback(
    async (options?: { silent?: boolean }) => {
      if (!options?.silent) setLoading(true);

      try {
        const payroll = await api.getPayroll();
        setData(payroll);
        setLoadError("");
      } catch (error) {
        const message = getErrorMessage(error);
        setLoadError(message);
        if (options?.silent) notify(message, "error");
      } finally {
        setLoading(false);
      }
    },
    [notify],
  );

  const isMounted = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );

  const currentPeriodKey = isMounted ? getCurrentPeriodKey() : "";
  const selectedPeriod =
    periodOverride ?? (isMounted ? currentPeriodKey : ALL_PERIODS);

  // โหลดข้อมูลครั้งแรก — เรียก setState หลัง await เท่านั้น
  useEffect(() => {
    let cancelled = false;

    const fetchInitial = async () => {
      try {
        const payroll = await api.getPayroll();
        if (cancelled) return;
        setData(payroll);
        setLoadError("");
      } catch (error) {
        if (cancelled) return;
        setLoadError(getErrorMessage(error));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void fetchInitial();

    return () => {
      cancelled = true;
    };
  }, []);

  const employees = useMemo(() => data?.employees ?? [], [data]);
  const workLogs = useMemo(() => data?.workLogs ?? [], [data]);
  const advances = useMemo(() => data?.advances ?? [], [data]);

  const periods = useMemo(() => {
    if (!isMounted) return [];
    return generatePeriodList(workLogs, advances);
  }, [isMounted, workLogs, advances]);

  const visibleEmployees = useMemo(() => {
    const employeeIdsWithData = new Set([
      ...filterByPeriod(workLogs, selectedPeriod).map((log) => log.empId),
      ...filterByPeriod(advances, selectedPeriod).map(
        (advance) => advance.empId,
      ),
    ]);
    const selectedEmployees =
      currentView === ALL_EMPLOYEES
        ? employees
        : employees.filter((employee) => employee.id === currentView);

    return selectedEmployees.filter((employee) =>
      employeeIdsWithData.has(employee.id),
    );
  }, [advances, currentView, employees, selectedPeriod, workLogs]);

  const historyEmployee =
    modal.kind === "advanceHistory"
      ? (employees.find((employee) => employee.id === modal.empId) ??
        null)
      : null;

  const periodLabel =
    selectedPeriod === ALL_PERIODS
      ? "แสดงทุกงวด"
      : getPeriodLabel(selectedPeriod);

  const closeModal = useCallback(
    () => setModal({ kind: "none" }),
    [],
  );

  const handleCreateWork = useCallback(
    async (payload: WorkLogPayload) => {
      setBusy("work");
      try {
        const result = await api.saveWorkLog(payload);
        setModal({ kind: "none" });
        setPeriodOverride(getPeriodKeyFromDate(payload.date));
        await load({ silent: true });
        notify(
          result.isUpdate
            ? "อัปเดตข้อมูลการทำงานเดิมสำเร็จ"
            : "บันทึกงาน / OT เรียบร้อยแล้ว",
          "success",
        );
      } catch (error) {
        notify(
          getErrorMessage(error),
          isDuplicateError(error) ? "warning" : "error",
        );
      } finally {
        setBusy(null);
      }
    },
    [load, notify],
  );

  const handleUpdateWork = useCallback(
    async (id: string, payload: WorkLogPayload) => {
      setBusy("work");
      try {
        await api.updateItem("work", id, { ...payload });
        setModal({ kind: "none" });
        setPeriodOverride(getPeriodKeyFromDate(payload.date));
        await load({ silent: true });
        notify("อัปเดตข้อมูลเรียบร้อยแล้ว", "success");
      } catch (error) {
        notify(
          getErrorMessage(error),
          isDuplicateError(error) ? "warning" : "error",
        );
      } finally {
        setBusy(null);
      }
    },
    [load, notify],
  );

  const handleCreateAdvance = useCallback(
    async (payload: AdvancePayload) => {
      setBusy("advance");
      try {
        await api.createAdvance(payload);
        setModal({ kind: "none" });
        setPeriodOverride(getPeriodKeyFromDate(payload.date));
        await load({ silent: true });
        notify("บันทึกการเบิกเงินเรียบร้อยแล้ว", "success");
      } catch (error) {
        notify(
          getErrorMessage(error),
          isDuplicateError(error) ? "warning" : "error",
        );
      } finally {
        setBusy(null);
      }
    },
    [load, notify],
  );

  const handleUpdateAdvance = useCallback(
    async (id: string, payload: AdvancePayload) => {
      setBusy("advance");
      try {
        await api.updateItem("advance", id, { ...payload });
        setModal({ kind: "none" });
        setPeriodOverride(getPeriodKeyFromDate(payload.date));
        await load({ silent: true });
        notify("อัปเดตข้อมูลเรียบร้อยแล้ว", "success");
      } catch (error) {
        notify(
          getErrorMessage(error),
          isDuplicateError(error) ? "warning" : "error",
        );
      } finally {
        setBusy(null);
      }
    },
    [load, notify],
  );

  const handleCreateEmployee = useCallback(
    async (payload: EmployeePayload) => {
      setBusy("employee");
      try {
        await api.createEmployee(payload);
        setModal({ kind: "none" });
        await load({ silent: true });
        notify("เพิ่มพนักงานใหม่เรียบร้อยแล้ว", "success");
      } catch (error) {
        notify(
          getErrorMessage(error),
          isDuplicateError(error) ? "warning" : "error",
        );
      } finally {
        setBusy(null);
      }
    },
    [load, notify],
  );

  const handleUpdateEmployee = useCallback(
    async (id: string, payload: EmployeePayload) => {
      setBusy("employee");
      try {
        await api.updateItem("employee", id, { ...payload });
        setModal({ kind: "none" });
        await load({ silent: true });
        notify("อัปเดตข้อมูลเรียบร้อยแล้ว", "success");
      } catch (error) {
        notify(
          getErrorMessage(error),
          isDuplicateError(error) ? "warning" : "error",
        );
      } finally {
        setBusy(null);
      }
    },
    [load, notify],
  );

  const requestDelete = useCallback(
    (type: ItemType, id: string, title: string, message: string) => {
      setConfirm({ type, id, title, message });
    },
    [],
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!confirm) return;

    setBusy("delete");

    try {
      await api.deleteItem(confirm.type, confirm.id);

      if (
        confirm.type === "employee" &&
        currentView === confirm.id
      ) {
        setCurrentView(ALL_EMPLOYEES);
      }

      setConfirm(null);
      setModal({ kind: "none" });
      await load({ silent: true });
      notify("ลบรายการสำเร็จ", "warning");
    } catch (error) {
      notify(getErrorMessage(error), "error");
      setConfirm(null);
    } finally {
      setBusy(null);
    }
  }, [confirm, currentView, load, notify]);

  const handleExport = useCallback(
    (employee: EmployeeRow) => {
      const employeeLogs = sortByDateAsc(
        filterByPeriod(
          workLogs.filter((log) => log.empId === employee.id),
          selectedPeriod,
        ),
      );

      if (employeeLogs.length === 0) {
        notify(
          "ไม่มีข้อมูลการทำงานในงวดนี้ให้บันทึกเป็นรูป",
          "warning",
        );
        return;
      }

      const employeeAdvances = filterByPeriod(
        advances.filter((advance) => advance.empId === employee.id),
        selectedPeriod,
      );

      setExportTarget({
        employee,
        logs: employeeLogs,
        advances: employeeAdvances,
        periodKey:
          selectedPeriod === ALL_PERIODS ? "all" : selectedPeriod,
        periodLabel,
      });
    },
    [advances, notify, periodLabel, selectedPeriod, workLogs],
  );

  // จับภาพ ExportSheet เป็น .jpg แล้วดาวน์โหลด
  useEffect(() => {
    if (!exportTarget) return;

    let cancelled = false;

    const run = async () => {
      try {
        await document.fonts.ready;

        const node = exportRef.current;
        if (!node) throw new Error("export node not ready");

        const { toJpeg } = await import("html-to-image");
        const dataUrl = await toJpeg(node, {
          quality: 0.95,
          pixelRatio: 2,
          backgroundColor: "#ffffff",
        });

        if (cancelled) return;

        const link = document.createElement("a");
        link.download = `payroll_${sanitizeFileName(
          exportTarget.employee.nickname,
        )}_${exportTarget.periodKey}.jpg`;
        link.href = dataUrl;
        link.click();

        notify("บันทึกรูปภาพเรียบร้อยแล้ว", "success");
      } catch {
        if (!cancelled) {
          notify(
            "สร้างไฟล์รูปภาพไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
            "error",
          );
        }
      } finally {
        if (!cancelled) setExportTarget(null);
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [exportTarget, notify]);

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader
        periods={periods}
        selectedPeriod={selectedPeriod}
        currentPeriodKey={currentPeriodKey}
        onSelectPeriod={setPeriodOverride}
        onAddEmployee={() =>
          setModal({ kind: "employee", item: null })
        }
        onViewEmployees={() =>
          setModal({ kind: "employeeDirectory" })
        }
      />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-4 px-4 py-4 sm:space-y-6 sm:px-6 sm:py-6 lg:px-8">
        <QuickActions
          onAddWork={() => setModal({ kind: "work", item: null })}
          onAddAdvance={() =>
            setModal({ kind: "advance", item: null })
          }
        />

        <EmployeeFilter
          employees={employees}
          value={currentView}
          onChange={setCurrentView}
        />

        {loading && !data ? (
          <div className="space-y-4">
            <div className="h-40 animate-pulse rounded-2xl bg-white shadow-sm sm:rounded-3xl" />
            <div className="h-64 animate-pulse rounded-2xl bg-white shadow-sm sm:rounded-3xl" />
          </div>
        ) : loadError && !data ? (
          <div className="rounded-2xl border-2 border-rose/40 bg-white p-6 text-center shadow-sm sm:rounded-3xl sm:p-8">
            <Icon
              name="alert-circle"
              className="mx-auto h-9 w-9 text-rose"
            />
            <p className="mt-2 text-sm font-bold text-ink-deep sm:text-base">
              {loadError}
            </p>
            <button
              type="button"
              onClick={() => void load()}
              className={`${primaryButtonClass} mt-4`}
            >
              ลองใหม่
            </button>
          </div>
        ) : visibleEmployees.length === 0 ? (
          <div className="rounded-2xl border-2 border-bloom bg-white p-6 text-center text-sm font-bold text-ink-deep shadow-sm sm:rounded-3xl sm:p-8 sm:text-base">
            {employees.length === 0
              ? "ไม่พบข้อมูลพนักงานในระบบ (กรุณากด \"เพิ่มพนักงาน\" เพื่อเริ่มต้น)"
              : selectedPeriod === ALL_PERIODS
                ? "ไม่พบข้อมูลการทำงานหรือเบิกล่วงหน้า"
                : "ไม่พบข้อมูลการทำงานหรือเบิกล่วงหน้าในงวดนี้"}
            {employees.length === 0 ? (
              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  onClick={() =>
                    setModal({ kind: "employee", item: null })
                  }
                  className={primaryButtonClass}
                >
                  <Icon name="user-plus" className="h-4 w-4" />
                  เพิ่มพนักงาน
                </button>
              </div>
            ) : currentView !== ALL_EMPLOYEES ? (
              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  onClick={() => setCurrentView(ALL_EMPLOYEES)}
                  className={primaryButtonClass}
                >
                  แสดงพนักงานทุกคน
                </button>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="space-y-6 sm:space-y-8">
            {visibleEmployees.map((employee) => {
              const employeeLogs = sortByDateAsc(
                filterByPeriod(
                  workLogs.filter(
                    (log) => log.empId === employee.id,
                  ),
                  selectedPeriod,
                ),
              );
              const employeeAdvances = filterByPeriod(
                advances.filter(
                  (advance) => advance.empId === employee.id,
                ),
                selectedPeriod,
              );

              return (
                <EmployeeCard
                  key={employee.id}
                  employee={employee}
                  logs={employeeLogs}
                  advances={employeeAdvances}
                  onEditEmployee={() =>
                    setModal({ kind: "employee", item: employee })
                  }
                  onEditWork={(log) =>
                    setModal({ kind: "work", item: log })
                  }
                  onOpenAdvanceHistory={() =>
                    setModal({
                      kind: "advanceHistory",
                      empId: employee.id,
                    })
                  }
                  onExport={() => handleExport(employee)}
                />
              );
            })}
          </div>
        )}
      </main>

      {modal.kind === "employeeDirectory" && (
        <EmployeeDirectoryModal
          employees={employees}
          onClose={closeModal}
        />
      )}

      {modal.kind === "work" && (
        <WorkLogModal
          employees={employees}
          item={modal.item}
          defaultEmpId={
            currentView !== ALL_EMPLOYEES
              ? currentView
              : undefined
          }
          busy={busy === "work"}
          onClose={closeModal}
          onSubmit={(payload) => {
            if (modal.item) {
              void handleUpdateWork(modal.item.id, payload);
            } else {
              void handleCreateWork(payload);
            }
          }}
          onDelete={() => {
            if (!modal.item) return;
            requestDelete(
              "work",
              modal.item.id,
              "ลบบันทึกงาน / OT",
              `ยืนยันการลบรายการวันที่ ${formatDateTh(
                modal.item.date,
              )}?`,
            );
          }}
        />
      )}

      {modal.kind === "advance" && (
        <AdvanceModal
          employees={employees}
          item={modal.item}
          defaultEmpId={
            currentView !== ALL_EMPLOYEES
              ? currentView
              : undefined
          }
          busy={busy === "advance"}
          onClose={closeModal}
          onSubmit={(payload) => {
            if (modal.item) {
              void handleUpdateAdvance(modal.item.id, payload);
            } else {
              void handleCreateAdvance(payload);
            }
          }}
          onDelete={() => {
            if (!modal.item) return;
            requestDelete(
              "advance",
              modal.item.id,
              "ลบบันทึกการเบิกเงิน",
              `ยืนยันการลบรายการเบิกวันที่ ${formatDateTh(
                modal.item.date,
              )} จำนวน ${formatCurrency(modal.item.amount)}?`,
            );
          }}
        />
      )}

      {modal.kind === "employee" && (
        <EmployeeModal
          item={modal.item}
          busy={busy === "employee"}
          onClose={closeModal}
          onSubmit={(payload) => {
            if (modal.item) {
              void handleUpdateEmployee(modal.item.id, payload);
            } else {
              void handleCreateEmployee(payload);
            }
          }}
          onDelete={() => {
            if (!modal.item) return;
            requestDelete(
              "employee",
              modal.item.id,
              "ลบพนักงาน",
              `ยืนยันการลบพนักงาน "${modal.item.nickname}" ออกจากระบบ? (ถ้ามีประวัติงานหรือเบิกเงินจะลบไม่ได้)`,
            );
          }}
        />
      )}

      {modal.kind === "advanceHistory" && historyEmployee && (
        <AdvanceHistoryModal
          employee={historyEmployee}
          advances={filterByPeriod(
            advances.filter(
              (advance) => advance.empId === historyEmployee.id,
            ),
            selectedPeriod,
          )}
          periodLabel={periodLabel}
          allPeriods={selectedPeriod === ALL_PERIODS}
          onClose={closeModal}
          onEditAdvance={(advance: AdvanceRow) =>
            setModal({ kind: "advance", item: advance })
          }
        />
      )}

      {confirm && (
        <ConfirmDialog
          title={confirm.title}
          message={confirm.message}
          busy={busy === "delete"}
          onCancel={() => setConfirm(null)}
          onConfirm={() => void handleConfirmDelete()}
        />
      )}

      <Toast toast={toast} onDismiss={dismissToast} />

      {exportTarget && (
        <div
          style={{
            position: "fixed",
            left: -10000,
            top: 0,
            zIndex: -1,
            pointerEvents: "none",
          }}
          aria-hidden="true"
        >
          <ExportSheet
            employee={exportTarget.employee}
            logs={exportTarget.logs}
            advances={exportTarget.advances}
            periodLabel={exportTarget.periodLabel}
            generatedAt={formatDateTimeTh()}
            innerRef={exportRef}
          />
        </div>
      )}
    </div>
  );
}
