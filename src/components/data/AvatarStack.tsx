import styles from "./AvatarStack.module.css";

const tints = ["tintPink", "tintTeal", "tintMint", "tintIce"] as const;

interface AvatarStackProps {
  /** Initials or short labels for each person — not real photos. */
  people: string[];
  max?: number;
}

/**
 * Overlapping avatar-initials stack for showing a small team/group at
 * a glance (e.g. an exhibition's assigned staff), with a "+N" overflow
 * badge beyond `max`. Uses MET's tint palette, not photos.
 */
export function AvatarStack({ people, max = 3 }: AvatarStackProps) {
  const visible = people.slice(0, max);
  const overflow = people.length - visible.length;

  return (
    <div className={styles.stack}>
      {visible.map((person, i) => (
        <span
          key={person + i}
          className={`${styles.avatar} ${styles[tints[i % tints.length]]}`}
          title={person}
        >
          {person}
        </span>
      ))}
      {overflow > 0 && <span className={`${styles.avatar} ${styles.overflow}`}>+{overflow}</span>}
    </div>
  );
}
