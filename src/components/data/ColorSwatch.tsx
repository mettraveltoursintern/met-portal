"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import type { BrandColor } from "@/lib/brand";
import styles from "./ColorSwatch.module.css";

export function ColorSwatch({ color }: { color: BrandColor }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(color.hex);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API can be unavailable (e.g. insecure context); fail
      // silently rather than throwing in the UI.
    }
  }

  return (
    <button type="button" className={styles.swatch} onClick={handleCopy}>
      <span className={styles.chip} style={{ background: color.hex }} aria-hidden="true" />
      <span className={styles.name}>{color.name}</span>
      <span className={styles.hex}>{color.hex}</span>
      <span className={styles.copyIcon} aria-hidden="true">
        {copied ? <Check size={14} /> : <Copy size={14} />}
      </span>
    </button>
  );
}
