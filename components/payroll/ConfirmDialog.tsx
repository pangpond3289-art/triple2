"use client";

import { Icon } from "@/components/payroll/icons";
import {
  dangerButtonClass,
  ghostButtonClass,
  Spinner,
} from "@/components/payroll/ui";

import Modal from "./modals/Modal";

type Props = {
  title: string;
  message: string;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function ConfirmDialog({
  title,
  message,
  busy,
  onCancel,
  onConfirm,
}: Props) {
  return (
    <Modal
      title={title}
      icon={<Icon name="trash" className="h-5 w-5 text-rose" />}
      accent="white"
      maxWidth="max-w-md"
      onClose={busy ? () => undefined : onCancel}
      footer={
        <div className="flex justify-end gap-2 border-t border-bloom/40 pt-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className={ghostButtonClass}
          >
            ยกเลิก
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={dangerButtonClass}
          >
            {busy && <Spinner />}
            ยืนยันการลบ
          </button>
        </div>
      }
    >
      <p className="text-sm leading-relaxed text-ink-deep">{message}</p>
    </Modal>
  );
}
