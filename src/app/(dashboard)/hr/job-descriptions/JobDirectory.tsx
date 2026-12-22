"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { BriefcaseBusiness, Building2, CalendarDays, Check, ChevronRight, FileText, GraduationCap, ListChecks, Network, Paperclip, Pencil, Sparkles, UserRound, Users } from "lucide-react";
import { StatusBadge } from "@/components/data/StatusBadge";
import { SourceLink, type DemoRow } from "@/components/data/DemoRegister";
import { lines } from "@/components/data/DetailsToggle";
import { useOrgPositions, type OrgPosition } from "@/components/data/OrgChart";
import { logRecordView } from "@/lib/activity-log";
import { formatDate } from "@/lib/ui-format";
import styles from "./JobDirectory.module.css";

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
/** Two-letter monogram, e.g. "Sourcing & Events" -> "SE". */
const initials = (text = "") => text.replace(/&/g, " ").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "—";
/** A steady brand tint per department, so the same department always reads the same colour. */
const TINTS = ["ice", "mint", "blush", "plain"] as const;
const tintOf = (text = "") => TINTS[[...text].reduce((n, c) => n + c.charCodeAt(0), 0) % TINTS.length];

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

  /** Placeholder for a section that has not been written, with a shortcut to the edit form. */
  const missing = (text: string) => (
    <div className={styles.none}>
      <span>{text}</span>
      <button type="button" className={styles.addBtn} onClick={() => edit(selected)}><Pencil size={13} aria-hidden="true" />Add in Edit</button>
    </div>
  );

  return (
    <div className={styles.directory}>
      {/* ---- Listings ---- */}
      <div className={styles.listPane}>
        <p className={styles.count}><span>Roles</span><b>{rows.length}</b></p>
        <ul className={styles.list} aria-label="Job descriptions">
          {rows.map((r) => {
            const s = seatOf(r), m = s ? org.managerOf(s) : undefined, on = r.id === selected?.id;
            return (
              <li key={r.id}>
                <button type="button" className={styles.listing} data-on={on || undefined} aria-current={on ? "true" : undefined} onClick={() => choose(r)}>
                  <span className={styles.mono} data-tint={tintOf(r.department)} aria-hidden="true">{initials(r.department)}</span>
                  <span className={styles.listBody}>
                    <span className={styles.listTop}>
                      <span className={styles.listTitle}>{r.title}</span>
                      <StatusBadge status={r.status} />
                    </span>
                    <span className={styles.listMeta}>{r.department}<i aria-hidden="true">·</i>{r.employment}</span>
                    <span className={styles.listFoot}>
                      <span className={styles.listReports}><UserRound size={12} aria-hidden="true" />{m ? `Reports to ${m.position}` : "Not on the org chart"}</span>
                      {r.version ? <span className={styles.ver}>{r.version}</span> : <span className={styles.verNone}>No version</span>}
                    </span>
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
            <span className={styles.headMono} data-tint={tintOf(selected.department)} aria-hidden="true">{initials(selected.department)}</span>
            <div className={styles.headText}>
              <p className={styles.eyebrow}>{selected.department}</p>
              <h2 id="job-detail-title" className={styles.title}>{selected.title}</h2>
              <p className={styles.headMeta}>
                <StatusBadge status={selected.status} />
                {selected.version ? <span className={styles.ver}>{selected.version}</span> : <span className={styles.verNone}>No version</span>}
                {selected.updated && <span className={styles.updated}><CalendarDays size={13} aria-hidden="true" />Updated {formatDate(selected.updated)}</span>}
              </p>
            </div>
            <button type="button" className={styles.editBtn} onClick={() => edit(selected)}><Pencil size={15} aria-hidden="true" />Edit</button>
          </header>

          <dl className={styles.facts}>
            <Fact icon={<Building2 size={16} />} label="Department" value={selected.department || "—"} />
            <Fact icon={<BriefcaseBusiness size={16} />} label="Employment type" value={selected.employment || "—"} />
            <Fact icon={<UserRound size={16} />} label="Reports to" value={manager ? manager.position : "—"} />
            <Fact icon={<Users size={16} />} label="Direct reports" value={seat ? String(reports.length) : "—"} />
          </dl>

          <Section icon={<FileText size={16} />} title="Role overview">
            {selected.summary ? <p className={styles.prose}>{selected.summary}</p> : missing("No summary yet.")}
          </Section>

          <Section icon={<ListChecks size={16} />} title="Key responsibilities" tally={responsibilities.length}>
            {responsibilities.length ? (
              <ol className={styles.numbered}>{responsibilities.map((v, i) => <li key={i}><span className={styles.num} aria-hidden="true">{i + 1}</span><span>{v}</span></li>)}</ol>
            ) : missing("Responsibilities are not written yet.")}
          </Section>

          <Section icon={<GraduationCap size={16} />} title="Qualifications" tally={qualifications.length}>
            {qualifications.length ? (
              <ul className={styles.checks}>{qualifications.map((v, i) => <li key={i}><span className={styles.tick} aria-hidden="true"><Check size={12} strokeWidth={3} /></span><span>{v}</span></li>)}</ul>
            ) : missing("Qualifications are not written yet.")}
          </Section>

          <Section icon={<Sparkles size={16} />} title="Skills" tally={skills.length}>
            {skills.length ? <ul className={styles.tags}>{skills.map((v, i) => <li key={i}>{v}</li>)}</ul> : missing("No skills listed yet.")}
          </Section>

          <Section icon={<Network size={16} />} title="Reporting structure">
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
                <div className={styles.tree}>
                  <p className={styles.treeLabel}>Reports to</p>
                  {manager ? <Person name={holder(manager)} role={manager.position} vacant={org.isVacant(manager)} /> : <p className={styles.treeTop}>Top of the chart</p>}
                  <span className={styles.link} aria-hidden="true" />
                  <p className={styles.treeLabel}>This role</p>
                  <Person name={holder(seat)} role={seat.position} vacant={org.isVacant(seat)} self />
                  <span className={styles.link} aria-hidden="true" />
                  <p className={styles.treeLabel}>Direct reports{reports.length > 0 && <span className={styles.tally}>{reports.length}</span>}</p>
                  {reports.length ? (
                    <ul className={styles.reports}>{reports.map((p) => <li key={p.id}><Person name={holder(p)} role={p.position} vacant={org.isVacant(p)} /></li>)}</ul>
                  ) : <p className={styles.treeTop}>No direct reports</p>}
                </div>
              </div>
            ) : (
              <div className={styles.none}><span>This role is not on the <Link href="/corporate/org-chart">Organizational Chart</Link> yet, so its reporting line is not available.</span></div>
            )}
          </Section>

          <footer className={styles.foot}>
            <span className={styles.footLabel}><Paperclip size={14} aria-hidden="true" />Original document</span>
            <span className={styles.doc}>{selected.sourceName && <span>{selected.sourceName}</span>}<SourceLink value={selected.source} /></span>
          </footer>
        </article>
      )}
    </div>
  );
}

function Fact({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className={styles.fact}>
      <dt><span className={styles.factIcon} aria-hidden="true">{icon}</span>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function Section({ icon, title, tally, children }: { icon: ReactNode; title: string; tally?: number; children: ReactNode }) {
  return (
    <section className={styles.section}>
      <h3><span className={styles.secIcon} aria-hidden="true">{icon}</span>{title}{tally ? <span className={styles.tally}>{tally}</span> : null}</h3>
      <div className={styles.secBody}>{children}</div>
    </section>
  );
}

function Person({ name, role, vacant, self }: { name: string; role: string; vacant?: boolean; self?: boolean }) {
  return (
    <div className={styles.person} data-self={self || undefined} data-vacant={vacant || undefined}>
      <span className={styles.avatar} aria-hidden="true">{vacant ? "?" : initials(name)}</span>
      <span className={styles.personText}><strong>{name}</strong><span>{role}</span></span>
    </div>
  );
}
