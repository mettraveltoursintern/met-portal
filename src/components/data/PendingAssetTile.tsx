import { ImageOff } from "lucide-react";
import styles from "./PendingAssetTile.module.css";

interface PendingAssetTileProps {
  label: string;
  caption?: string;
}

/**
 * Stand-in for a brand/identity asset image that hasn't been supplied
 * yet. The brief explicitly prohibits reproducing or hand-drawing the
 * MET logo or other brand imagery — see master brief 4.1 — so this
 * renders an honest "awaiting the real file" placeholder instead of a
 * generated approximation.
 */
export function PendingAssetTile({ label, caption }: PendingAssetTileProps) {
  return (
    <figure className={styles.tile}>
      <div className={styles.frame} role="img" aria-label={`${label} — awaiting official asset file`}>
        <ImageOff size={22} aria-hidden="true" />
      </div>
      <figcaption>
        <span className={styles.label}>{label}</span>
        <span className={styles.caption}>{caption ?? "Awaiting official file from MET"}</span>
      </figcaption>
    </figure>
  );
}
