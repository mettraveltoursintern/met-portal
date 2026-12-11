import { Children, Fragment, isValidElement, type ReactElement, type ReactNode } from "react";
import styles from "./OperationalDraft.module.css";

const plain = (node: ReactNode): string =>
  typeof node === "string" || typeof node === "number" ? String(node)
  : Array.isArray(node) ? node.map(plain).join("")
  : isValidElement(node) ? plain((node.props as { children?: ReactNode }).children) : "";

/**
 * Keeps every table row compact: the main value is limited to two lines and
 * each secondary line to one. The full text is in the row's popup (and on hover).
 */
export function TableCell({ children }: { children: ReactNode }) {
  const parts = isValidElement(children) && children.type === Fragment
    ? Children.toArray((children as ReactElement<{ children?: ReactNode }>).props.children)
    : Children.toArray(children);
  const firstSecondary = parts.findIndex((p) => isValidElement(p) && (p.type === "small" || p.type === "details"));
  const main = firstSecondary < 0 ? parts : parts.slice(0, firstSecondary);
  const rest = firstSecondary < 0 ? [] : parts.slice(firstSecondary);
  const full = plain(parts);
  return (
    <div className={styles.cell} title={full.length > 48 ? parts.map(plain).filter(Boolean).join(" · ") : undefined}>
      {main.length > 0 && <span className={styles.cellMain}>{main}</span>}
      {rest}
    </div>
  );
}
