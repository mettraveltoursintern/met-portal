"use client";
import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { legacyLeave } from "@/lib/demo/hr";
import { useFocusRecord } from "@/lib/focus";
import { StatusBadge } from "./StatusBadge";
import details from "./RecordDetails.module.css";

export function LeaveFocus() {
  const [id, setId] = useState<string | null>(null);
  useFocusRecord((x) => legacyLeave.some((l) => l.id === x), setId);
  const leave = legacyLeave.find((l) => l.id === id);
  if (!leave) return null;
  return (
    <Modal title={`${leave.employee} · ${leave.type} leave`} subtitle={leave.department} size="sm" onClose={() => setId(null)}
      footer={<button type="button" data-dismiss="" className={details.btn} onClick={() => setId(null)}>Close</button>}>
      <dl className={details.grid}>
        <div className={details.item}><dt>Employee</dt><dd>{leave.employee}</dd></div>
        <div className={details.item}><dt>Department</dt><dd>{leave.department}</dd></div>
        <div className={details.item}><dt>Leave type</dt><dd>{leave.type}</dd></div>
        <div className={details.item}><dt>Days</dt><dd>{leave.days}</dd></div>
        <div className={details.item}><dt>From</dt><dd>{leave.startDate}</dd></div>
        <div className={details.item}><dt>To</dt><dd>{leave.endDate}</dd></div>
        <div className={details.item}><dt>Status</dt><dd><StatusBadge status={leave.status} /></dd></div>
      </dl>
    </Modal>
  );
}
