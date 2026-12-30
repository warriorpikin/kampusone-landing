"use client";
import Link from "next/link";
import { useState } from "react";
import { usePortalAuth } from "@/components/auth-provider";
import { AccountFrame, Arrow } from "@/components/account-frame";
import styles from "@/components/account.module.css";

export default function Account() {
  const { user, status, restoreError, retryRestore, signOut } = usePortalAuth();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function leave() {
    setBusy(true);
    setError("");
    try { await signOut(); }
    catch { setError("Sign out could not finish. Check your connection and try again."); }
    finally { setBusy(false); }
  }
  return <AccountFrame>
    <h1>{user ? "You’re signed in." : "Your account."}</h1>
    {restoreError ? <>
      <p role="alert" className={styles.message}>{restoreError}</p>
      <div className={styles.links}><button className={styles.primary} onClick={() => void retryRestore()}>Try again <Arrow /></button></div>
    </> : status === "loading" ? <p role="status">Checking your account…</p> : user ? <>
      <p className={styles.email}>{user.email}</p>
      <p className={styles.message}>Open the app to choose your university and finish your student profile.</p>
      <div className={styles.links}>
        <Link href="/download" className={styles.primary}>Get the app <Arrow /></Link>
        <Link href="/agents">Agent workspace</Link>
        <Link href="/docs">Read the Docs</Link>
        <button disabled={busy} className={styles.quiet} onClick={() => void leave()}>{busy ? "Signing out…" : "Sign out"}</button>
      </div>
      {error && <p role="alert" className={styles.message}>{error}</p>}
    </> : <div className={styles.links}>
      <Link className={styles.primary} href="/signin">Sign in <Arrow /></Link>
      <Link href="/signup">Create an account</Link>
    </div>}
  </AccountFrame>;
}
