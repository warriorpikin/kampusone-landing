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
