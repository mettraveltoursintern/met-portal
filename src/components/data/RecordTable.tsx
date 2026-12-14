"use client";
import { useState, type ReactNode } from "react";
import { Modal } from "@/components/ui/Modal";
import styles from "./OperationalDraft.module.css";
import details from "./RecordDetails.module.css";
import { StatusBadge } from "./StatusBadge";
import { TableCell } from "./TableCell";
import { useFocusRecord } from "@/lib/focus";
import {logRecordView} from "@/lib/activity-log";
import {usePathname} from "next/navigation";
import {navGroups} from "@/lib/nav/registry";

export interface RecordColumn<T> { label: string; render: (row: T) => ReactNode; main?: boolean; align?: "right" }
export interface DetailItem { label: string; value: ReactNode; wide?: boolean }
export interface DetailSection { heading: string; items: DetailItem[] }

/**
 * Shared record table: a few essential columns, whole row opens a details
 * popup with the complete record. `actions` render in the last column and in
 * the popup footer so existing row actions keep working.
 */
export function RecordTable<T extends { id: string }>({
  rows,
  columns,
  title,
  subtitle,
  sections,
  actions,
  empty = "No matching records.",
}: {
  rows: T[];
  columns: RecordColumn<T>[];
  title: (row: T) => string;
  subtitle?: (row: T) => string | undefined;
  sections: (row: T) => DetailSection[];
  actions?: (row: T, where: "row" | "modal") => ReactNode;
  empty?: string;
}) {
  const [open, setOpen] = useState<T | null>(null);
  const path=usePathname();const module=navGroups.flatMap(g=>g.links).find(l=>l.href===path)?.label||path;
  function show(r:T){logRecordView(module,r.id);setOpen(r);}
  useFocusRecord((id) => rows.some((x) => x.id === id), (id) => show(rows.find((x) => x.id === id)!));
  const current = open ? rows.find((r) => r.id === open.id) ?? open : null;
  const onRow = (r: T, e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("a,button,input,select,textarea,summary,details")) return;
    show(r);
  };
  return (
    <>
      <div className={`${styles.tableWrap} ${styles.recordWrap}`}>
        <table className={styles.recordTable}>
          <thead>
            <tr>
              {columns.map((c, i) => <th key={c.label} className={i === 0 ? styles.colMain : undefined} style={c.align ? { textAlign: c.align } : undefined}>{c.label}</th>)}
              {actions && <th className={styles.colActions}><span className={styles.srOnly}>Actions</span></th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className={styles.clickRow} onClick={(e) => onRow(r, e)}>
                {columns.map((c, i) => (
                  <td key={c.label} className={i === 0 ? styles.colMain : undefined} style={c.align ? { textAlign: c.align } : undefined}>
                    {i === 0 ? <button type="button" className={styles.linkCell} onClick={() => show(r)}><TableCell>{c.render(r)}</TableCell></button> : <TableCell>{c.render(r)}</TableCell>}
                  </td>
                ))}
                {actions && <td className={styles.colActions}><div className={styles.actions}>{actions(r, "row")}</div></td>}
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className={styles.empty}>{empty}</p>}
      </div>
      {current && (
        <Modal
          title={title(current)}
          subtitle={subtitle?.(current)}
          size="lg"
          onClose={() => setOpen(null)}
          footer={
            <>
              <button type="button" data-dismiss="" className={details.btn} onClick={() => setOpen(null)}>Close</button>
              {actions && <span className={details.modalActions}>{actions(current, "modal")}</span>}
            </>
          }
        >
          <div className={details.sections}>
            {sections(current).map((s) => (
              <section key={s.heading} className={details.section}>
                <h3 className={details.heading}>{s.heading}</h3>
                <dl className={details.grid}>
                  {s.items.map((it) => (
                    <div key={it.label} className={`${details.item} ${it.wide ? details.wide : ""}`}>
                      <dt>{it.label}</dt>
                      <dd>{it.label === "Status" && typeof it.value === "string" ? <StatusBadge status={it.value} /> : it.value ?? "—"}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>
        </Modal>
      )}
    </>
  );
}
