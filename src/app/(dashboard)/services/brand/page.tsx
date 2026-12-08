"use client";

import { useState } from "react";
import {
  Award,
  Download,
  Image as ImageIcon,
  LayoutGrid,
  Layers,
  Palette,
  TriangleAlert,
  Type,
} from "lucide-react";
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
import { companyBrandFixture } from "@/lib/fixtures/company-brand";
import styles from "./page.module.css";

const paletteSummary = companyBrandFixture.resourceCards.find(
  (card) => card.variant === "palette",
);

const tints = ["tintPink", "tintTeal", "tintMint", "tintIce"] as const;

const tabs = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "logo-guidelines", label: "Logo Guidelines", icon: ImageIcon },
  { id: "color-palette", label: "Color Palette", icon: Palette },
  { id: "typography", label: "Typography", icon: Type },
  { id: "visual-elements", label: "Visual Elements", icon: Award },
  { id: "brand-applications", label: "Brand Applications", icon: Layers },
] as const;

type Tab = (typeof tabs)[number]["id"];

export default function BrandGuidelinesPage() {
  const [tab, setTab] = useState<Tab>("overview");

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
        <button type="button" className={styles.primaryBtn} title="Not implemented yet">
          <Download size={15} aria-hidden="true" />
          Download Brand Kit
        </button>
      </div>

      <div className={styles.tabs} role="tablist">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={`${styles.tab} ${tab === t.id ? styles.isActive : ""}`}
              onClick={() => setTab(t.id)}
            >
              <Icon size={15} aria-hidden="true" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === "overview" && (
        <section className={styles.section}>
          <h2 className={styles.heading}>MET Travel &amp; Tours</h2>
          <p className={styles.lead}>
            A full-service travel agency and consultancy that delivers personalized travel, visa,
            and aviation-related solutions with professionalism, reliability, and global reach.
          </p>

          {paletteSummary && (
            <p className={styles.body}>
              <strong>{paletteSummary.title}:</strong> {paletteSummary.description}
            </p>
          )}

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

      {tab === "logo-guidelines" && (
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

      {tab === "color-palette" && (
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

      {tab === "typography" && (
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

      {tab === "visual-elements" && (
        <section className={styles.section}>
          <h2 className={styles.heading}>Visual Elements</h2>
          <p className={styles.lead}>
            No official iconography or photography style has been supplied yet. Where the app
            needs a stand-in for a person&apos;s photo — a staff avatar, a contact entry — it uses
            plain initials on a brand-tint background, never a generated or stock photo. This is
            an interim UI convention, not an approved MET brand asset.
          </p>
          <div className={styles.avatarRow}>
            {["MT", "ED", "AR"].map((initials, i) => (
              <span
                key={initials}
                className={`${styles.avatarSample} ${styles[tints[i % tints.length]]}`}
                aria-hidden="true"
              >
                {initials}
              </span>
            ))}
          </div>
          <div className={styles.banner}>
            <TriangleAlert size={16} aria-hidden="true" />
            The corporate avatar itself — the mark referenced in this page&apos;s title — has not
            been supplied by MET. A generic avatar placeholder is used elsewhere in this app and is
            labeled as such, not presented as an approved asset.
          </div>
        </section>
      )}

      {tab === "brand-applications" && (
        <section className={styles.section}>
          <h2 className={styles.heading}>Brand Applications</h2>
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
