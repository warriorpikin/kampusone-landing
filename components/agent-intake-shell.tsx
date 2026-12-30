"use client";

import { useEffect, type ReactNode } from "react";
import styles from "./agent-intake.module.css";

export function AgentIntakeShell({
  children,
  approved,
}: {
  children: ReactNode;
  approved: boolean;
}) {
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("kampusone:agent-approved", { detail: approved }),
    );
  }, [approved]);
  return (
    <section className={styles.root} aria-label="Agent application">
      {children}
    </section>
  );
}
