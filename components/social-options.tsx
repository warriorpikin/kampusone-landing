"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import styles from "./social-options.module.css";

export function googleError(code: string | null) {
  switch (code) {
    case "cancelled": return "Google sign in was cancelled. Try again or continue with email.";
    case "expired": return "This sign in link has expired. Start again in the same browser.";
    case "unavailable": return "Google sign in is unavailable here. Continue with email or try again on kampusone.app.";
    case "failed": return "Google could not finish signing you in. Please try again or use email.";
    default: return "";
  }
}

export function SocialOptions({ target, disabled }: { target: string; disabled: boolean }) {
  const [opening, setOpening] = useState(false);
  useEffect(() => {
    const reset = () => setOpening(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);
  return (
    <form className={styles.social} method="post" action={"/auth-callback?next=" + encodeURIComponent(target)}
      aria-label="Other ways to sign in" onSubmit={() => setOpening(true)}>
      <button type="submit" disabled={disabled || opening}>
        <Image src="/brand/google-g.png" alt="" width={20} height={20} unoptimized />
        {opening ? "Opening Google…" : "Continue with Google"}
      </button>
      <span>or</span>
    </form>
  );
}
