"use client";

import Image from "next/image";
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
import metAvatar from "@/assets/met-avatar.png";
import styles from "./page.module.css";

export default function BrandGuidelinesPage() {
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
        <a href="#asset-library" className={styles.primaryBtn}>
          Manage brand assets
        </a>
      </div>

      <section className={styles.section}>
        <h2 className={styles.heading}>Brand Identity</h2>
        <p className={styles.lead}>
          Anchored on Fuchsia Pink, Aqua Teal, and Pure White, paired with secondary Ice Aqua,
          Mint Green, and Blush Pink — MET&apos;s official palette and typefaces for consistent,
          professional brand use.
        </p>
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
      </section>

      <section id="colors" className={`${styles.section} ${styles.divided}`}>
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

      <section id="typography" className={`${styles.section} ${styles.divided}`}>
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

      <section id="logos" className={`${styles.section} ${styles.divided}`}>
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

      <section id="avatar" className={`${styles.section} ${styles.divided}`}>
        <h2 className={styles.heading}>Corporate Avatar</h2>
        <div className={styles.avatarRow}>
          <div className={styles.avatarFrame}>
            <Image src={metAvatar} alt="MET corporate avatar" className={styles.avatarImg} priority />
          </div>
          <p className={styles.lead}>
            The MET corporate avatar is the brand character used for profile and workspace
            identity across the dashboard. Use the supplied file as-is, and keep it uncropped,
            unrecolored and on a clean background.
          </p>
        </div>
      </section>

      <section id="identity-items" className={`${styles.section} ${styles.divided}`}>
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

      <section id="asset-library" className={styles.divided}>
        <DocumentLibrary initialModule="Services & Brand" />
      </section>
    </div>
  );
}
