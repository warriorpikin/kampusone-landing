"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AgentPoster, RoleIcon, roles } from "./agent-illustrations";
import styles from "./agents-welcome.module.css";

export function AgentsWelcome() {
  const [index, setIndex] = useState(0);
  const role = roles[index];
  const gesture = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    function selectHash() {
      const next = roles.findIndex(
        (item) => window.location.hash === "#" + item.hash,
      );
      if (next !== -1) setIndex(next);
    }
    queueMicrotask(selectHash);
    window.addEventListener("hashchange", selectHash);
    return () => window.removeEventListener("hashchange", selectHash);
  }, []);

  function rememberRole() {
    // Keep only the choice across login. An existing application always wins.
    try {
      sessionStorage.setItem("kampusone:role", role.type);
    } catch {
      /* Browser storage may be disabled. */
    }
  }
  function swipe(x: number, y: number) {
    const start = gesture.current;
    gesture.current = null;
    if (
      !start ||
      Math.abs(x - start.x) < Math.max(36, Math.abs(y - start.y) * 1.6)
    )
      return;
    setIndex((i) => (i + (x < start.x ? 1 : -1) + roles.length) % roles.length);
  }
  return (
    <div className={styles.wrap}>
      <section className={styles.hero} aria-label="KampusOne agents">
        <div className={styles.intro}>
          <div
            className={styles.tabs}
            role="group"
            aria-label="Choose how to work on campus"
          >
            {roles.map((item, i) => (
              <button
                key={item.type}
                type="button"
                aria-pressed={i === index}
                onClick={() => setIndex(i)}
              >
                <RoleIcon role={item} />
                {item.title}
              </button>
            ))}
          </div>
          <div
            aria-live="polite"
            aria-atomic="true"
            className={styles.copy}
            key={role.type}
          >
            <h1>
              {role.heading} <em>{role.accent}</em>
            </h1>
            <p>{role.text}</p>
          </div>
          <div className={styles.links}>
            <Link
              className={styles.apply}
              href="/signin?next=%2Fagents"
              onClick={rememberRole}
            >
              Apply as a {role.name.toLowerCase()}
            </Link>
            <Link
              className={styles.signup}
              href="/signup?next=%2Fagents"
              onClick={rememberRole}
            >
              Create account
            </Link>
          </div>
        </div>
        <div
          className={styles.showcase}
          aria-label="Swipe to explore agent roles"
          role="group"
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return;
            gesture.current = { x: e.clientX, y: e.clientY };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerUp={(e) => {
            if (e.isPrimary) swipe(e.clientX, e.clientY);
          }}
          onPointerCancel={() => {
            gesture.current = null;
          }}
        >
          <AgentPoster role={role} />
        </div>
      </section>
      <section className={styles.start}>
        <h2>
          Before you <em>apply</em>
        </h2>
        <div>
          <h3>Where to start</h3>
          <p>
            We’re building KampusOne for students at universities, polytechnics
            and colleges worldwide. Agent applications start at participating
            campuses in Nigeria.
          </p>
        </div>
        <div>
          <h3>What to bring</h3>
          <p>
            Have your student ID or valid government ID and Nigerian National Identification Number (NIN)
            ready. You’ll also{" "}
            {role.type === "RIDER"
              ? "add evidence for your bike and delivery work."
              : role.type === "TUTOR"
                ? "tell us about your subjects and teaching experience."
                : "describe your shop and where you sell."}
          </p>
        </div>
        <div>
          <h3>After you submit</h3>
          <p>
            Check your application here while the team reviews it. Once
            approved, open your dashboard to get started.
          </p>
          <Link href="/docs/agents">Read the agent guide</Link>
        </div>
      </section>
    </div>
  );
}
