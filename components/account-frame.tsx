import type { ReactNode } from "react";
import styles from "./account.module.css";

export function AccountFrame({ children }: { children: ReactNode }) {
  return (
    <section className={styles.canvas}>
      <div className={styles.frame}>
        <div className={styles.scene} aria-hidden="true">
          <span>Already ready<br />for school.</span>
        </div>
        <div className={styles.panel}>{children}</div>
      </div>
    </section>
  );
}

export function Arrow() {
  return (
    <span className={styles.arrow} aria-hidden="true">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 12h16m-7-7 7 7-7 7" />
      </svg>
    </span>
  );
}
