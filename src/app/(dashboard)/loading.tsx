import styles from "./state.module.css";

export default function Loading() {
  return (
    <div className={styles.loading} role="status" aria-label="Loading">
      <span className={`skeleton ${styles.skTitle}`} />
      <span className={`skeleton ${styles.skText}`} />
      <span className={`skeleton ${styles.skBar}`} />
      {Array.from({ length: 5 }, (_, i) => <span key={i} className={`skeleton ${styles.skRow}`} />)}
    </div>
  );
}
