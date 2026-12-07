"use client";

import { useState } from "react";
import { TriangleAlert } from "lucide-react";
import { DocumentLibrary } from "@/components/data/DocumentLibrary";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { ColorSwatch } from "@/components/data/ColorSwatch";
import { PendingAssetTile } from "@/components/data/PendingAssetTile";
import {
  mainColors,
  secondaryColors,
  brandTypefaces,
  logoVariants,
  identityItems,
} from "@/lib/brand";
import styles from "./page.module.css";

const tabs = ["Overview", "Colors", "Typography", "Logos", "Identity Items", "Asset Library"] as const;
type Tab = (typeof tabs)[number];

export default function BrandGuidelinesPage() {
  const [tab, setTab] = useState<Tab>("Overview");

  return (
    <div className={styles.page}>
      <Breadcrumb />

      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Brand Guidelines &amp; Avatar</h1>
          <p className={styles.description}>
            MET Travel &amp; Tours&apos; official brand identity, visual guidelines, and corporate
            avatar for consistent and professional use.
          </p>
        </div>
        <button type="button" className={styles.primaryBtn} onClick={()=>setTab("Asset Library")}>Manage brand assets</button>
      </div>

      <div className={styles.tabs} role="tablist">
        {tabs.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            className={`${styles.tab} ${tab === t ? styles.isActive : ""}`}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Asset Library" && <DocumentLibrary initialModule="Services & Brand"/>}

      {tab === "Overview" && (
        <div className={styles.section}>
          <div className={styles.card}>
            <p className={styles.sectionLabel}>Brand Identity</p>
            <p className={styles.body}>
              A full-service travel agency and consultancy that delivers personalized travel,
              visa, and aviation-related solutions with professionalism, reliability, and global
              reach.
            </p>
          </div>

          <div className={styles.overviewGrid}>
            <div className={styles.card}>
              <p className={styles.sectionLabel}>Main Colors</p>
              <div className={styles.swatchRowCompact}>
                {mainColors.map((c) => (
                  <span
                    key={c.hex}
                    className={styles.miniSwatch}
                    style={{ background: c.hex }}
                    title={`${c.name} ${c.hex}`}
                  />
                ))}
              </div>
            </div>
            <div className={styles.card}>
              <p className={styles.sectionLabel}>Typography</p>
              <p className={styles.body}>
                Primary: {brandTypefaces[0].name}. See the Typography tab for the web-vs-print
                discrepancy flagged in the brand PDF.
              </p>
            </div>
          </div>

          <div className={styles.banner}>
            <TriangleAlert size={16} aria-hidden="true" />
            Logo files, the corporate avatar, and identity-item imagery have not been supplied yet
            — this page shows real brand colors and typography names from the MET Brand
            Guidelines PDF, with labeled placeholders everywhere an actual asset file is needed.
          </div>
        </div>
      )}

      {tab === "Colors" && (
        <div className={styles.section}>
          <div>
            <p className={styles.sectionLabel}>Main Colors</p>
            <p className={styles.sectionHint}>Primary brand colors used across all materials.</p>
            <div className={styles.swatchGrid}>
              {mainColors.map((c) => (
                <ColorSwatch key={c.hex} color={c} />
              ))}
            </div>
          </div>
          <div>
            <p className={styles.sectionLabel}>Supporting Colors</p>
            <p className={styles.sectionHint}>Secondary palette for accents and layouts only.</p>
            <div className={styles.swatchGrid}>
              {secondaryColors.map((c) => (
                <ColorSwatch key={c.hex} color={c} />
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "Typography" && (
        <div className={styles.section}>
          <div className={styles.banner}>
            <TriangleAlert size={16} aria-hidden="true" />
            Not the dashboard font: this app provisionally uses Inter for the UI. These are
            MET&apos;s official brand typefaces for print/brand materials. The PDF&apos;s separate
            web-typography page inconsistently references Ubuntu/Raleway while showing Playfair
            Display/Lovelace Text samples — flagged for MET to clarify, not resolved here.
          </div>
          <div className={styles.typeList}>
            {brandTypefaces.map((t) => (
              <div key={t.name} className={styles.card}>
                <p className={styles.sectionLabel}>
                  {t.role} — {t.name}
                </p>
                <p className={styles.body}>{t.usage}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "Logos" && (
        <div className={styles.section}>
          <p className={styles.sectionHint}>
            Approved logo variants for different backgrounds. Never reproduce, recolor, or
            recreate the mark — use the official files once supplied.
          </p>
          <div className={styles.tileGrid}>
            {logoVariants.map((v) => (
              <PendingAssetTile key={v.id} label={`${v.label} logo`} caption={v.usage} />
            ))}
          </div>
        </div>
      )}

      {tab === "Identity Items" && (
        <div className={styles.section}>
          <p className={styles.sectionHint}>
            Standard corporate identity materials. Pending official photography/artwork from MET.
          </p>
          <div className={styles.tileGrid}>
            {identityItems.map((item) => (
              <PendingAssetTile key={item.id} label={item.label} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
