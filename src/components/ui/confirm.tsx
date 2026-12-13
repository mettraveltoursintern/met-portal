"use client";
import { createRoot } from "react-dom/client";
import { CircleAlert, TriangleAlert } from "lucide-react";
import { Modal } from "./Modal";
import styles from "./confirm.module.css";

function show(message: string, alert: boolean): Promise<boolean> {
  return new Promise((resolve) => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const root = createRoot(host);
    const focus = document.activeElement as HTMLElement | null;
    let done = false;
    const finish = (value: boolean) => {
      if (done) return;
      done = true;
      root.unmount();
      host.remove();
      focus?.focus?.();
      resolve(value);
    };
    const verb = /^(delete|remove|discard)\b/i.exec(message)?.[1];
    const title = alert ? "Notice" : verb ? `${verb[0].toUpperCase()}${verb.slice(1).toLowerCase()}?` : "Please confirm";
    root.render(
      <Modal
        title={title}
        size="sm"
        variant="confirm"
        icon={verb ? <TriangleAlert size={20} aria-hidden="true" /> : <CircleAlert size={20} aria-hidden="true" />}
        onClose={() => finish(false)}
        footer={
          <>
            {!alert && <button type="button" className={styles.cancel} onClick={() => finish(false)}>Cancel</button>}
            <button type="button" autoFocus className={verb ? styles.danger : styles.ok} onClick={() => finish(true)}>
              {alert ? "OK" : verb ? title.replace("?", "") : "Continue"}
            </button>
          </>
        }
      >
        <p className={styles.message}>{message}</p>
      </Modal>,
    );
  });
}

/** In-app replacements for window.confirm / window.alert. */
export const confirmDialog = (message: string) => show(message, false);
export const alertDialog = (message: string) => show(message, true);
