"use client";

import Image, { type StaticImageData } from "next/image";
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
import logoPink from "@/assets/brand/logo-pink.png";
import logoPinkTeal from "@/assets/brand/logo-pink-teal.png";
import logoWhiteOnTeal from "@/assets/brand/logo-white-on-teal.png";
import logoWhiteOnPink from "@/assets/brand/logo-white-on-pink.png";
import styles from "./page.module.css";
import { Zoomable } from "@/components/data/Zoomable";

const logoFiles: Record<string, StaticImageData> = {
  pink: logoPink,
  "pink-teal": logoPinkTeal,
  "white-teal": logoWhiteOnTeal,
  "white-pink": logoWhiteOnPink,
};

export default function BrandGuidelinesPage() {
  return (
    <div className={styles.page}>

      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Brand Guidelines &amp; Avatar</h1>
          <p className={styles.description}>
            MET Travel &amp; Tours&apos; official brand identity, visual guidelines, and corporate
            avatar for consistent and professional use.
          </p>
        </div>
      </div>

      <section className={styles.section}>
        <h2 className={styles.heading}>Brand Identity</h2>
        <p className={styles.lead}>
          Anchored on Fuchsia Pink, Aqua Teal, and Pure White, paired with secondary Ice Aqua,
          Mint Green, and Blush Pink — MET&apos;s official palette and typefaces for consistent,
          professional brand use.
        </p>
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
          Approved logo variants for different backgrounds. Never recolor, redraw or
          alter the mark — use the supplied files as-is.
        </p>
        <div className={styles.logoGrid}>
          {logoVariants.map((v) => (
            <figure key={v.id} className={styles.logoCard}>
              <Zoomable src={logoFiles[v.id].src} alt={`${v.label} logo`}>
                <Image src={logoFiles[v.id]} alt={`MET Travel & Tours logo — ${v.label}`} className={styles.logoImg} />
              </Zoomable>
              <figcaption className={styles.logoCaption}>
                <span className={styles.logoLabel}>{v.label}</span>
                <span className={styles.logoUsage}>{v.usage}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section id="avatar" className={`${styles.section} ${styles.divided}`}>
        <h2 className={styles.heading}>Corporate Avatar</h2>
        <div className={styles.avatarRow}>
          <div className={styles.avatarFrame}>
            <Zoomable src={metAvatar.src} alt="MET corporate avatar"><Image src={metAvatar} alt="MET corporate avatar" className={styles.avatarImg} priority /></Zoomable>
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

    </div>
  );
}
