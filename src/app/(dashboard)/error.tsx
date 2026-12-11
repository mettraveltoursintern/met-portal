"use client";
import styles from "./state.module.css";

export default function Error({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <div className={styles.state} role="alert">
      <strong>Something went wrong on this page.</strong>
      Your saved records are not affected.
      <button type="button" className={styles.retry} onClick={() => retry()}>Try again</button>
    </div>
  );
}
