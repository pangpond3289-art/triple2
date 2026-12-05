"use client";

import type { CSSProperties, Ref } from "react";

import { round2, summarizeEmployee } from "@/lib/payroll-calc";
import {
  formatCurrency,
  formatDateTh,
} from "@/lib/payroll-format";
import type {
  AdvanceRow,
  EmployeeRow,
  WorkLogRow,
} from "@/lib/payroll-types";

type Props = {
  employee: EmployeeRow;
  logs: WorkLogRow[];
  advances: AdvanceRow[];
  periodLabel: string;
  generatedAt: string;
  innerRef?: Ref<HTMLDivElement>;
};

const COLORS = {
  bloom: "#ffd1d5",
  bloomDeep: "#f7c1c6",
  lemon: "#faffc7",
  cream: "#fcfbfa",
  ink: "#38282e",
  inkDeep: "#4a232c",
  rose: "#e0687d",
  roseDeep: "#8f3244",
  roseDark: "#a32239",
  line: "#f7c1c6",
  muted: "#70424c",
};

const th: CSSProperties = {
  border: `1px solid ${COLORS.line}`,
  padding: "8px 6px",
  textAlign: "center",
  fontWeight: 700,
  whiteSpace: "nowrap",
};

const td: CSSProperties = {
  border: `1px solid ${COLORS.line}`,
  padding: "8px 6px",
  textAlign: "center",
  verticalAlign: "middle",
};

export default function ExportSheet({
  employee,
  logs,
  advances,
  periodLabel,
  generatedAt,
  innerRef,
}: Props) {
  const summary = summarizeEmployee(logs, advances);

  return (
    <div
      ref={innerRef}
      style={{
        width: 900,
        boxSizing: "border-box",
        padding: 32,
        backgroundColor: "#ffffff",
        color: COLORS.ink,
        fontFamily: "'Kanit', sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          borderBottom: `3px solid ${COLORS.bloom}`,
          paddingBottom: 16,
          marginBottom: 20,
        }}
      >
        <div>
          <div
            style={{
              fontSize: 26,
              fontWeight: 800,
              color: COLORS.inkDeep,
              lineHeight: 1.2,
            }}
          >
            ตารางบันทึกค่าแรง
          </div>
          <div
            style={{
              fontSize: 16,
              fontWeight: 700,
              color: COLORS.roseDeep,
              marginTop: 6,
            }}
          >
            {employee.nickname}
            {employee.fullName ? ` (${employee.fullName})` : ""}
          </div>
          <div
            style={{
              fontSize: 13,
              color: COLORS.muted,
              marginTop: 2,
            }}
          >
            {employee.position ? `ตำแหน่ง: ${employee.position}` : ""}
            {employee.idCard
              ? `  |  เลขเอกสาร: ${employee.idCard}`
              : ""}
          </div>
        </div>

        <div style={{ textAlign: "right" }}>
          <div
            style={{
              display: "inline-block",
              backgroundColor: COLORS.lemon,
              border: "2px solid #e2e88a",
              borderRadius: 12,
              padding: "8px 14px",
              fontSize: 14,
              fontWeight: 700,
              color: COLORS.inkDeep,
            }}
          >
            {periodLabel}
          </div>
          <div
            style={{
              fontSize: 11,
              color: COLORS.muted,
              marginTop: 8,
            }}
          >
            พิมพ์เมื่อ {generatedAt}
          </div>
        </div>
      </div>

      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          fontSize: 13,
        }}
      >
        <thead>
          <tr style={{ backgroundColor: COLORS.bloom }}>
            <th style={{ ...th, width: 110 }}>วันที่</th>
            <th style={th}>สถานที่ทำงาน</th>
            <th style={{ ...th, width: 90 }}>เต็มวัน</th>
            <th style={{ ...th, width: 90 }}>ครึ่งวัน</th>
            <th style={{ ...th, width: 90 }}>ค่า OT</th>
            <th style={{ ...th, width: 110 }}>รวมเป็นเงิน</th>
            <th style={th}>หมายเหตุ</th>
          </tr>
        </thead>

        <tbody>
          {logs.map((log) => {
            const dayTotal = round2(
              log.normalAmount + log.otAmount,
            );
            const isHalf = log.workType === "half";
            const isNone = log.workType === "none";

            return (
              <tr key={log.id} style={{ backgroundColor: "#ffffff" }}>
                <td style={{ ...td, fontWeight: 700 }}>
                  {formatDateTh(log.date)}
                </td>
                <td style={{ ...td, color: COLORS.roseDeep }}>
                  {log.site || "-"}
                </td>
                <td style={td}>
                  {!isHalf && !isNone
                    ? formatCurrency(log.normalAmount)
                    : "-"}
                </td>
                <td style={td}>
                  {isHalf ? formatCurrency(log.normalAmount) : "-"}
                </td>
                <td style={{ ...td, color: "#786402" }}>
                  {log.otAmount > 0
                    ? formatCurrency(log.otAmount)
                    : "-"}
                </td>
                <td style={{ ...td, fontWeight: 800 }}>
                  {formatCurrency(dayTotal)}
                </td>
                <td style={{ ...td, color: COLORS.muted }}>
                  {log.note || "-"}
                </td>
              </tr>
            );
          })}
        </tbody>

        <tfoot>
          <tr
            style={{
              backgroundColor: COLORS.cream,
              fontWeight: 800,
            }}
          >
            <td colSpan={2} style={td}>
              รวมเป็นเงิน
            </td>
            <td style={td}>{formatCurrency(summary.normalFullSum)}</td>
            <td style={td}>{formatCurrency(summary.normalHalfSum)}</td>
            <td style={td}>{formatCurrency(summary.otSum)}</td>
            <td
              style={{
                ...td,
                backgroundColor: COLORS.bloom,
                fontSize: 14,
              }}
            >
              {formatCurrency(summary.workTotal)}
            </td>
            <td style={td} />
          </tr>
        </tfoot>
      </table>

      <div style={{ display: "flex", gap: 14, marginTop: 20 }}>
        <div
          style={{
            flex: 1,
            border: `2px solid ${COLORS.bloom}`,
            borderRadius: 14,
            padding: 14,
            backgroundColor: "#ffffff",
          }}
        >
          <div
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: COLORS.roseDeep,
            }}
          >
            รายได้รวม
          </div>
          <div style={{ fontSize: 20, fontWeight: 800 }}>
            {formatCurrency(summary.workTotal)}
          </div>
        </div>

        <div
          style={{
            flex: 1,
            border: `2px solid ${COLORS.bloom}`,
            borderRadius: 14,
            padding: 14,
            backgroundColor: "#ffffff",
          }}
        >
          <div
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: COLORS.roseDeep,
            }}
          >
            เบิกล่วงหน้า
          </div>
          <div
            style={{
              fontSize: 20,
              fontWeight: 800,
              color: COLORS.roseDark,
            }}
          >
            {formatCurrency(summary.totalAdvance)}
          </div>
        </div>

        <div
          style={{
            flex: 1,
            border: `2px solid ${COLORS.lemon}`,
            borderRadius: 14,
            padding: 14,
            backgroundColor: COLORS.lemon,
          }}
        >
          <div
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: "#574803",
            }}
          >
            สุทธิต้องจ่ายจริง
          </div>
          <div style={{ fontSize: 22, fontWeight: 900 }}>
            {formatCurrency(summary.remainingPay)}
          </div>
        </div>
      </div>

      <div
        style={{
          marginTop: 18,
          fontSize: 10,
          color: "#9a7b84",
          textAlign: "center",
        }}
      >
        ระบบบันทึกค่าแรงพนักงาน
      </div>
    </div>
  );
}
