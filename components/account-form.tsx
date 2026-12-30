"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { usePortalAuth } from "./auth-provider";
import { webAuth, PortalApiError } from "@/lib/api";
import { Arrow } from "./account-frame";
import { googleError, SocialOptions } from "./social-options";
import styles from "./account.module.css";

type Stage = "form" | "verify" | "request" | "email-code" | "forgot" | "reset";

export function AccountForm({ mode }: { mode: "signin" | "signup" }) {
  const router = useRouter();
  const params = useSearchParams();
  const requested = params.get("next");
  const target = requested && ["/agents", "/agents/dashboard", "/agents/payouts"].includes(requested) ? requested : "/account";
  const agent = target !== "/account";
  const signup = mode === "signup";
  const { start } = usePortalAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [code, setCode] = useState("");
  const [stage, setStage] = useState<Stage>("form");
  const [busy, setBusy] = useState(false);
  const [reveal, setReveal] = useState(false);
  const providerMessage = googleError(params.get("google"));
  const [error, setError] = useState(providerMessage);
  const [notice, setNotice] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const lastStage = useRef(stage);
  useEffect(() => {
    if (lastStage.current === stage) return;
    lastStage.current = stage;
    heading.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [stage]);
  const confirming = ["verify", "email-code", "reset"].includes(stage);
  const address = email.trim().toLowerCase();
  const title = {
    form: signup ? "Create an account." : "Welcome back.",
    request: "Use an email code.",
    verify: "Check your inbox.",
    "email-code": "Check your inbox.",
    forgot: "Forgot your password?",
    reset: "Set a new password.",
  }[stage];
  const lead = {
    form: agent ? "Use your KampusOne account to continue to the agent portal."
      : signup ? "Use the same account on the web and in the app." : "Sign in with the account you use in the app.",
    request: "Get a six digit sign in code at your account email.",
    verify: "Enter the six digit code we sent to verify your email.",
    "email-code": "Enter the six digit code we sent to sign you in.",
    forgot: "Enter your account email to request a reset code.",
    reset: "If there’s an account for this email, a six digit reset code is on its way.",
  }[stage];

  function change(next: Stage) {
    setStage(next);
    setPassword("");
    setCode("");
    setReveal(false);
    setNotice("");
    setError("");
  }

  async function run(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try { await action(); }
    catch (caught) {
      setError(caught instanceof PortalApiError ? caught.message : "Something interrupted that request. Please try again.");
    } finally { setBusy(false); }
  }

  async function resend() {
    if (stage === "reset") await webAuth.forgotPassword(address);
    else if (stage === "verify") await webAuth.resend(address);
    else await webAuth.requestEmailCode(address);
    setCode("");
    setNotice("We requested another code. Check your inbox and spam folder.");
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void run(async () => {
      if (stage === "forgot") {
        await webAuth.forgotPassword(address);
        change("reset");
      } else if (stage === "reset") {
        await webAuth.resetPassword(address, code, password);
        change("form");
        setNotice("Password updated. Sign in with your new password.");
      } else if (stage === "request") {
        await webAuth.requestEmailCode(address);
        change("email-code");
      } else if (stage === "verify" || stage === "email-code") {
        start(stage === "verify" ? await webAuth.verify(address, code) : await webAuth.verifyEmailCode(address, code));
        router.replace(target);
      } else if (signup) {
        const result = await webAuth.register({ email: address, password, firstName, lastName });
        if (result.status === "already_registered") {
          setError("This email already has an account. Sign in with it instead.");
          return;
        }
        change("verify");
      } else {
        try {
          start(await webAuth.login(address, password));
          router.replace(target);
        } catch (caught) {
          if (!(caught instanceof PortalApiError && caught.details?.verificationRequired)) throw caught;
          change("verify");
          await webAuth.resend(address);
        }
      }
    });
  }

  return <>
    <h1 ref={heading} tabIndex={-1}>{title}</h1>
    <p>{lead}</p>
    {error && error === providerMessage && <p className={styles.message} role="alert">{error}</p>}
    {stage === "form" && <SocialOptions target={target} disabled={busy} />}
    <form className={styles.form} onSubmit={submit} aria-busy={busy}>
      {stage === "form" && signup && (
        <div className={styles.name}>
          <label>First name<input value={firstName} onChange={e => setFirstName(e.target.value)} autoComplete="given-name" required pattern=".*\S.*" maxLength={60} /></label>
          <label>Last name<input value={lastName} onChange={e => setLastName(e.target.value)} autoComplete="family-name" required pattern=".*\S.*" maxLength={60} /></label>
        </div>
      )}
      <label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" required maxLength={254} readOnly={confirming || busy} /></label>
      {confirming && <label>Verification code
        <input value={code} onChange={e => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} required pattern="[0-9]{6}" inputMode="numeric" autoComplete="one-time-code" maxLength={6} className={styles.code} placeholder="000000" />
      </label>}
      {(stage === "form" || stage === "reset") && <label>{stage === "reset" ? "New password" : "Password"}
        <span className={styles.input}>
          <input type={reveal ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} required
            minLength={signup || stage === "reset" ? 10 : 1} maxLength={128} autoComplete={signup || stage === "reset" ? "new-password" : "current-password"}
            placeholder={signup || stage === "reset" ? "At least 10 characters" : "Your password"} />
          <button className={styles.quiet} type="button" aria-label={reveal ? "Hide password" : "Show password"} onClick={() => setReveal(!reveal)}>{reveal ? "Hide" : "Show"}</button>
        </span>
      </label>}
      {stage === "form" && signup && <label className={styles.consent}>
        <input type="checkbox" required />
        <span>I agree to the <Link href="/terms">terms and conditions</Link> and acknowledge the <Link href="/privacy">privacy policy</Link>.</span>
      </label>}
      {notice && <p className={styles.message} role="status">{notice}</p>}
      {error && error !== providerMessage && <p className={styles.message} role="alert">{error}</p>}
      <button disabled={busy} className={styles.primary}>
        {busy ? "Please wait…" : ({
          form: signup ? "Create account" : "Sign in", request: "Send code", "email-code": "Verify and sign in",
          verify: "Verify email", forgot: "Send reset code", reset: "Save new password",
        })[stage]}
        <Arrow />
      </button>
      {stage === "form" && !signup && <div className={styles.tools}>
        <button type="button" className={styles.quiet} disabled={busy} onClick={() => change("request")}>Sign in with an email code</button>
        <button type="button" className={styles.quiet} disabled={busy} onClick={() => change("forgot")}>Forgot password?</button>
      </div>}
      {stage !== "form" && <div className={styles.tools}>
        <button type="button" className={styles.quiet} disabled={busy} onClick={() => change("form")}>{signup ? "Back to sign up" : "Back to sign in"}</button>
        {confirming && <button type="button" className={styles.quiet} disabled={busy} onClick={() => void run(resend)}>Resend code</button>}
      </div>}
    </form>
    <p className={styles.switch}>{signup ? "Already have an account?" : "New to KampusOne?"}{" "}
      <Link href={(signup ? "/signin" : "/signup") + (agent ? "?next=" + encodeURIComponent(target) : "")}>{signup ? "Sign in" : "Create an account"}</Link>
    </p>
  </>;
}
