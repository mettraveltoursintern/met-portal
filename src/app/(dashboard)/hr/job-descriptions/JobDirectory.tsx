"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronRight, Pencil } from "lucide-react";
import { StatusBadge } from "@/components/data/StatusBadge";
import { SourceLink, type DemoRow } from "@/components/data/DemoRegister";
import { lines } from "@/components/data/DetailsToggle";
import { useOrgPositions, type OrgPosition } from "@/components/data/OrgChart";
import { logRecordView } from "@/lib/activity-log";
import { formatDate } from "@/lib/ui-format";
import styles from "./JobDirectory.module.css";

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
const plural = (n: number, word: string, many = word + "s") => `${n} ${n === 1 ? word : many}`;

/**
 * Job directory: compact listings on the left, the selected role in full on the right.
 * Rows arrive already searched, filtered and sorted by the register's toolbar; editing uses the register's form.
 */
export function JobDirectory({ rows, edit }: { rows: DemoRow[]; edit: (row: DemoRow) => void }) {
  const org = useOrgPositions();
  const [picked, setPicked] = useState<string | null>(null);
  const detailRef = useRef<HTMLElement>(null);
  const selected = rows.find((r) => r.id === picked) ?? rows[0];

  // The chart position with the same title, if the role is on the Organizational Chart.
  const seatOf = (job: DemoRow) => org.people.find((p) => same(p.position, job.title));
  const holder = (p: OrgPosition) => (org.isVacant(p) ? "Vacant" : p.name);

  useEffect(() => { if (selected) logRecordView("Job Descriptions", selected.id); }, [selected?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  function choose(row: DemoRow) {
    setPicked(row.id);
    // On narrow screens the detail sits under the list; bring it into view.
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 1000px)").matches) requestAnimationFrame(() => detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  if (!rows.length) return <p className={styles.empty}>No job descriptions match the current search and filters.</p>;

  const seat = selected ? seatOf(selected) : undefined;
  const manager = seat ? org.managerOf(seat) : undefined;
  const reports = seat ? org.reportsOf(seat.id) : [];
  const chain = seat ? org.chainOf(seat) : [];
  const responsibilities = lines(selected?.responsibilities), qualifications = lines(selected?.qualifications), skills = lines(selected?.skills);

  return (
    <div className={styles.directory}>
      {/* ---- Listings ---- */}
      <div className={styles.listPane}>
        <p className={styles.count}>{plural(rows.length, "role")}</p>
        <ul className={styles.list} aria-label="Job descriptions">
          {rows.map((r) => {
            const s = seatOf(r), m = s ? org.managerOf(s) : undefined, on = r.id === selected?.id;
            return (
              <li key={r.id}>
                <button type="button" className={styles.listing} data-on={on || undefined} aria-current={on ? "true" : undefined} onClick={() => choose(r)}>
                  <span className={styles.listTop}>
                    <span className={styles.listTitle}>{r.title}</span>
                    <StatusBadge status={r.status} />
                  </span>
                  <span className={styles.listMeta}>{r.department}<i aria-hidden="true">·</i>{r.employment}</span>
                  <span className={styles.listFoot}>
                    <span>{m ? `Reports to ${m.position}` : "Not on the org chart"}</span>
                    <span>{r.version || "No version"}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* ---- Detail ---- */}
      {selected && (
        <article className={styles.detail} ref={detailRef} aria-labelledby="job-detail-title">
          <header className={styles.head}>
            <div className={styles.headText}>
              <p className={styles.eyebrow}>{selected.department}</p>
              <h2 id="job-detail-title" className={styles.title}>{selected.title}</h2>
              <p className={styles.headMeta}>
                <StatusBadge status={selected.status} />
                <span>{selected.version || "No version"}</span>
                {selected.updated && <span>Updated {formatDate(selected.updated)}</span>}
              </p>
            </div>
            <button type="button" className={styles.editBtn} onClick={() => edit(selected)}><Pencil size={15} aria-hidden="true" />Edit</button>
          </header>

          <dl className={styles.facts}>
            <div><dt>Department</dt><dd>{selected.department || "—"}</dd></div>
            <div><dt>Employment type</dt><dd>{selected.employment || "—"}</dd></div>
            <div><dt>Reports to</dt><dd>{manager ? manager.position : "—"}</dd></div>
            <div><dt>Direct reports</dt><dd>{seat ? reports.length : "—"}</dd></div>
          </dl>

          <section className={styles.section}>
            <h3>Role overview</h3>
            {selected.summary ? <p className={styles.prose}>{selected.summary}</p> : <p className={styles.none}>No summary yet.</p>}
          </section>

          <section className={styles.section}>
            <h3>Key responsibilities{responsibilities.length > 0 && <span className={styles.tally}>{responsibilities.length}</span>}</h3>
            {responsibilities.length ? <ul className={styles.bullets}>{responsibilities.map((v, i) => <li key={i}>{v}</li>)}</ul> : <p className={styles.none}>Not written yet.</p>}
          </section>

          <section className={styles.section}>
            <h3>Qualifications{qualifications.length > 0 && <span className={styles.tally}>{qualifications.length}</span>}</h3>
            {qualifications.length ? <ul className={styles.bullets}>{qualifications.map((v, i) => <li key={i}>{v}</li>)}</ul> : <p className={styles.none}>Not written yet.</p>}
          </section>

          <section className={styles.section}>
            <h3>Skills</h3>
            {skills.length ? <ul className={styles.tags}>{skills.map((v, i) => <li key={i}>{v}</li>)}</ul> : <p className={styles.none}>Not listed yet. Add skills from Edit.</p>}
          </section>

          <section className={styles.section}>
            <h3>Reporting structure</h3>
            {seat ? (
              <div className={styles.reporting}>
                <ol className={styles.chain} aria-label="Reporting line">
                  {chain.map((p, i) => (
                    <li key={p.id} data-self={i === chain.length - 1 || undefined}>
                      {i > 0 && <ChevronRight size={13} aria-hidden="true" />}
                      <span>{p.position}</span>
                    </li>
                  ))}
                </ol>
                <dl className={styles.people}>
                  <div><dt>Reports to</dt><dd>{manager ? <><strong>{holder(manager)}</strong><span>{manager.position}</span></> : <span>Top of the chart</span>}</dd></div>
                  <div><dt>Held by</dt><dd><strong>{holder(seat)}</strong><span>{seat.department}</span></dd></div>
                  <div><dt>Direct reports</dt><dd>{reports.length ? <ul className={styles.reports}>{reports.map((p) => <li key={p.id}><strong>{p.position}</strong><span>{holder(p)}</span></li>)}</ul> : <span>None</span>}</dd></div>
                </dl>
              </div>
            ) : (
              <p className={styles.none}>This role is not on the <Link href="/corporate/org-chart">Organizational Chart</Link> yet, so its reporting line is not available.</p>
            )}
          </section>

          <footer className={styles.foot}>
            <span>Original document</span>
            <span className={styles.doc}>{selected.sourceName && <span>{selected.sourceName}</span>}<SourceLink value={selected.source} /></span>
          </footer>
        </article>
      )}
    </div>
  );
}
