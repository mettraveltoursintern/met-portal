import { ImageOff } from "lucide-react";
import styles from "./PendingAssetTile.module.css";

interface PendingAssetTileProps {
  label: string;
  caption?: string;
  /** CSS aspect-ratio for the frame, e.g. "4 / 3" (default) or "2 / 1" for a wider, landscape placeholder. */
  aspectRatio?: string;
  /** Hide the visible label and caption (the label is still used as the accessible name). */
  hideCaption?: boolean;
}

/**
 * Stand-in for a brand/identity asset image that hasn't been supplied
 * yet. The brief explicitly prohibits reproducing or hand-drawing the
 * MET logo or other brand imagery — see master brief 4.1 — so this
 * renders an honest "awaiting the real file" placeholder instead of a
 * generated approximation.
 */
export function PendingAssetTile({ label, caption, aspectRatio, hideCaption }: PendingAssetTileProps) {
  return (
    <figure className={styles.tile}>
      <div
        className={styles.frame}
        style={aspectRatio ? { aspectRatio } : undefined}
        role="img"
        aria-label={`${label} — awaiting official asset file`}
      >
        <ImageOff size={22} aria-hidden="true" />
      </div>
      {!hideCaption && (
      <figcaption>
        <span className={styles.label}>{label}</span>
        <span className={styles.caption}>{caption ?? "Awaiting official file from MET"}</span>
      </figcaption>
      )}
    </figure>
  );
}
