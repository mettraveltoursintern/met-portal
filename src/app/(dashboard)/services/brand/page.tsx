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
        <button type="button" className={styles.primaryBtn} onClick={() => setTab("Asset Library")}>
          Manage brand assets
        </button>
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

      {tab === "Asset Library" && <DocumentLibrary initialModule="Services & Brand" />}

      {tab === "Overview" && (
        <section className={styles.section}>
          <div className={styles.card}>
            <p className={styles.sectionLabel}>Brand Identity</p>
            <p className={styles.body}>
              Anchored on Fuchsia Pink, Aqua Teal, and Pure White, paired with secondary Ice Aqua,
              Mint Green, and Blush Pink — MET&apos;s official palette and typefaces for
              consistent, professional brand use.
            </p>
          </div>

          <div className={styles.statRow}>
            <div className={styles.stat}>
              <span className={styles.statValue}>{mainColors.length + secondaryColors.length}</span>
              <span className={styles.statLabel}>Brand Colors</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statValue}>{brandTypefaces.length}</span>
              <span className={styles.statLabel}>Typefaces</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statValue}>{logoVariants.length}</span>
              <span className={styles.statLabel}>Logo Variants</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statValue}>{identityItems.length}</span>
              <span className={styles.statLabel}>Identity Items</span>
            </div>
          </div>

          <p className={styles.groupLabel}>Main Colors</p>
          <div className={styles.overviewColors}>
            {mainColors.map((c) => (
              <span key={c.hex} className={styles.overviewSwatch}>
                <span
                  className={styles.overviewDot}
                  style={{ background: c.hex }}
                  aria-hidden="true"
                />
                {c.name} <span className={styles.overviewHex}>{c.hex}</span>
              </span>
            ))}
          </div>

          <p className={styles.groupLabel}>Supporting Colors</p>
          <div className={styles.overviewColors}>
            {secondaryColors.map((c) => (
              <span key={c.hex} className={styles.overviewSwatch}>
                <span
                  className={styles.overviewDot}
                  style={{ background: c.hex }}
                  aria-hidden="true"
                />
                {c.name} <span className={styles.overviewHex}>{c.hex}</span>
              </span>
            ))}
          </div>

          <p className={styles.groupLabel}>Primary Typeface</p>
          <p className={`${styles.typeSample} ${styles.fontPlayfair}`}>
            {brandTypefaces[0].name}
          </p>
          <p className={styles.body}>{brandTypefaces[0].usage}</p>
        </section>
      )}

      {tab === "Colors" && (
        <section className={styles.section}>
          <h2 className={styles.heading}>Color Palette</h2>

          <p className={styles.groupLabel}>Main Colors</p>
          <p className={styles.sectionHint}>Primary brand colors used across all materials.</p>
          <div className={styles.swatchGrid}>
            {mainColors.map((c) => (
              <ColorSwatch key={c.hex} color={c} />
            ))}
          </div>

          <p className={styles.groupLabel}>Supporting Colors</p>
          <p className={styles.sectionHint}>Secondary palette for accents and layouts only.</p>
          <div className={styles.swatchGrid}>
            {secondaryColors.map((c) => (
              <ColorSwatch key={c.hex} color={c} />
            ))}
          </div>
        </section>
      )}

      {tab === "Typography" && (
        <section className={styles.section}>
          <h2 className={styles.heading}>Typography</h2>

          <div className={styles.banner}>
            <TriangleAlert size={16} aria-hidden="true" />
            Not the dashboard font: this app provisionally uses Inter for the UI. These are
            MET&apos;s official brand typefaces for print/brand materials. The PDF&apos;s separate
            web-typography page inconsistently references Ubuntu/Raleway while showing Playfair
            Display/Lovelace Text samples — flagged for MET to clarify, not resolved here.
          </div>

          <div className={styles.typeList}>
            {brandTypefaces.map((t) => (
              <div key={t.name} className={styles.typeRow}>
                <p className={styles.typeMeta}>{t.role}</p>
                <p
                  className={`${styles.typeSample} ${
                    t.name === "Playfair Display"
                      ? styles.fontPlayfair
                      : t.name === "Cinzel"
                        ? styles.fontCinzel
                        : ""
                  }`}
                >
                  {t.name}
                </p>
                <p className={styles.body}>{t.usage}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === "Logos" && (
        <section className={styles.section}>
          <h2 className={styles.heading}>Logo Guidelines</h2>
          <p className={styles.lead}>
            Approved logo variants for different backgrounds. Never reproduce, recolor, or
            recreate the mark — use the official files once supplied.
          </p>
          <div className={styles.logoGrid}>
            {logoVariants.map((v) => (
              <PendingAssetTile key={v.id} label={`${v.label} logo`} caption={v.usage} />
            ))}
          </div>
        </section>
      )}

      {tab === "Identity Items" && (
        <section className={styles.section}>
          <h2 className={styles.heading}>Identity Items</h2>
          <p className={styles.lead}>
            Standard corporate identity materials. Pending official photography/artwork from MET.
          </p>
          <div className={styles.tileGrid}>
            {identityItems.map((item) => (
              <PendingAssetTile key={item.id} label={item.label} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
