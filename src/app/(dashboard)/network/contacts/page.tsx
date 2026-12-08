"use client";

import { useMemo, useState } from "react";
import { Phone, Mail, MapPin, LayoutGrid, Link as LinkIcon, List, X } from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { PendingAssetTile } from "@/components/data/PendingAssetTile";
import { headquarters } from "@/lib/brand";
import { hqContacts, type HqContact } from "@/lib/fixtures/hq-contacts";
import styles from "./page.module.css";

type ViewMode = "table" | "tile";

function ContactCard({ contact, onClose }: { contact: HqContact; onClose: () => void }) {
  return (
    <>
      <button type="button" className={styles.panelClose} onClick={onClose} aria-label="Close panel">
        <X size={16} aria-hidden="true" />
      </button>

      <div className={styles.panelHead}>
        <span className={styles.panelAvatar} aria-hidden="true">
          {contact.name.charAt(0)}
        </span>
        <div className={styles.panelName}>{contact.name}</div>
        <div className={styles.panelPosition}>{contact.position}</div>
        <div className={styles.panelBadgeRow}>
          <Badge>{contact.department}</Badge>
          <Badge tone={contact.status === "active" ? "success" : "attention"}>
            {contact.status === "active" ? "Active" : "On Leave"}
          </Badge>
        </div>
      </div>

      <div className={styles.panelSection}>
        <span className={styles.panelSectionTitle}>Contact</span>
        <div className={styles.panelContacts}>
          <a href={`tel:${contact.phone.replace(/\s/g, "")}`}>
            <Phone size={13} aria-hidden="true" /> {contact.phone}
          </a>
          <a href={`mailto:${contact.email}`}>
            <Mail size={13} aria-hidden="true" /> {contact.email}
          </a>
        </div>
      </div>
    </>
  );
}

export default function ClarkHqContactsPage() {
  const [view, setView] = useState<ViewMode>("table");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q === "") return hqContacts;
    return hqContacts.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.position.toLowerCase().includes(q) ||
        c.department.toLowerCase().includes(q),
    );
  }, [query]);

  const selectedContact = hqContacts.find((c) => c.id === selectedId) ?? null;

  return (
    <div className={styles.page}>
      <Breadcrumb />

      <div>
        <h1 className={styles.title}>Clark HQ &amp; Contacts</h1>
        <p className={styles.description}>
          Headquarters information, contact details, and key personnel of MET Travel &amp; Tours
          in Clark.
        </p>
      </div>

      <div className={styles.hqCard}>
        <PendingAssetTile label="HQ building photo" caption="Awaiting approved photo from MET" />

        <div className={styles.hqInfo}>
          <div className={styles.hqHeaderRow}>
            <Badge>Headquarters</Badge>
          </div>
          <p className={styles.hqAddress}>
            <MapPin size={15} aria-hidden="true" />
            {headquarters.address}
          </p>

          <div className={styles.quickActions}>
            <a className={styles.actionBtn} href={`tel:${headquarters.phones[0].replace(/\s/g, "")}`}>
              <Phone size={14} aria-hidden="true" />
              Call HQ
            </a>
            <a className={styles.actionBtn} href={`mailto:${headquarters.emails[0]}`}>
              <Mail size={14} aria-hidden="true" />
              Email HQ
            </a>
            <a
              className={styles.actionBtn}
              href={headquarters.facebookUrl}
              target="_blank"
              rel="noreferrer"
            >
              <LinkIcon size={14} aria-hidden="true" />
              Facebook
            </a>
          </div>

          <dl className={styles.detailsGrid}>
            <div>
              <dt>Phone</dt>
              <dd>{headquarters.phones.join(" / ")}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{headquarters.emails.join(" / ")}</dd>
            </div>
            <div>
              <dt>Region</dt>
              <dd>{headquarters.region}</dd>
            </div>
            <div>
              <dt>Office Type</dt>
              <dd>Headquarters</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Contact Directory</h2>
          <div className={styles.sectionHeaderControls}>
            <SearchInput value={query} onChange={setQuery} placeholder="Search contacts…" />
            <div className={styles.viewToggle} role="group" aria-label="Switch view">
              <button
                type="button"
                className={`${styles.viewBtn} ${view === "table" ? styles.viewBtnActive : ""}`}
                onClick={() => setView("table")}
                aria-label="Table view"
                aria-pressed={view === "table"}
              >
                <List size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                className={`${styles.viewBtn} ${view === "tile" ? styles.viewBtnActive : ""}`}
                onClick={() => setView("tile")}
                aria-label="Tile view"
                aria-pressed={view === "tile"}
              >
                <LayoutGrid size={15} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div className={styles.content}>
          <div className={styles.main}>
            {view === "table" ? (
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Position</th>
                      <th>Department</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((contact) => {
                      const isSelected = selectedId === contact.id;
                      return (
                        <tr
                          key={contact.id}
                          className={`${styles.row} ${isSelected ? styles.rowSelected : ""}`}
                        >
                          <td>
                            <button
                              type="button"
                              className={styles.nameCell}
                              onClick={() => setSelectedId(isSelected ? null : contact.id)}
                              aria-pressed={isSelected}
                            >
                              <span className={styles.avatar} aria-hidden="true">
                                {contact.name.charAt(0)}
                              </span>
                              {contact.name}
                            </button>
                          </td>
                          <td className={styles.muted}>{contact.position}</td>
                          <td>
                            <Badge>{contact.department}</Badge>
                          </td>
                          <td>
                            <Badge tone={contact.status === "active" ? "success" : "attention"}>
                              {contact.status === "active" ? "Active" : "On Leave"}
                            </Badge>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                {filtered.length === 0 && (
                  <p className={styles.empty}>No contacts match your search.</p>
                )}
              </div>
            ) : (
              <div className={styles.cardGrid}>
                {filtered.map((contact) => {
                  const isSelected = selectedId === contact.id;
                  return (
                    <article
                      key={contact.id}
                      className={`${styles.card} ${isSelected ? styles.cardSelected : ""}`}
                    >
                      <span className={styles.cardAvatar} aria-hidden="true">
                        {contact.name.charAt(0)}
                      </span>
                      <button
                        type="button"
                        className={styles.cardName}
                        onClick={() => setSelectedId(isSelected ? null : contact.id)}
                        aria-pressed={isSelected}
                      >
                        {contact.name}
                      </button>
                      <div className={styles.cardPosition}>{contact.position}</div>
                      <div className={styles.cardBadgeRow}>
                        <Badge>{contact.department}</Badge>
                        <Badge tone={contact.status === "active" ? "success" : "attention"}>
                          {contact.status === "active" ? "Active" : "On Leave"}
                        </Badge>
                      </div>
                    </article>
                  );
                })}
                {filtered.length === 0 && (
                  <p className={styles.empty}>No contacts match your search.</p>
                )}
              </div>
            )}
          </div>

          {selectedContact && (
            <aside className={styles.panel}>
              <ContactCard contact={selectedContact} onClose={() => setSelectedId(null)} />
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
