"use client";
import { usePathname } from "next/navigation";
import { Fragment, type ReactNode } from "react";
import { usePortalAuth } from "./auth-provider";
import { AccountFrame, Arrow } from "./account-frame";
import { Action } from "./buttons";
import styles from "./account.module.css";

export function AccessGate({ children, welcome }: { surface: "agents"; children: ReactNode; welcome?: ReactNode }) {
  const { status, user, restoreError, retryRestore } = usePortalAuth();
  const next = encodeURIComponent(usePathname());
  if (restoreError) return <AccountFrame>
    <h1>Check your account.</h1>
    <p role="alert">{restoreError}</p>
    <div className={styles.links}><button className={styles.primary} onClick={() => void retryRestore()}>Try again <Arrow /></button></div>
  </AccountFrame>;
  // Render the information page on the server, including before session restore.
  if (welcome && status !== "authenticated") return welcome;
  if (status === "loading") return <AccountFrame><p role="status">Checking your KampusOne account…</p></AccountFrame>;
  if (status === "authenticated") return <Fragment key={JSON.stringify([user?.id, user?.universityId, user?.roles, user?.operatorRoles])}>{children}</Fragment>;
  return <AccountFrame>
    <h1>Your workspace.</h1>
    <p>Use your agent account to manage your shop, tutorials or deliveries.</p>
    <div className={styles.links}>
      <Action href={"/signin?next=" + next}>Sign in</Action>
      <Action href={"/signup?next=" + next} secondary>Create an account</Action>
    </div>
  </AccountFrame>;
}
