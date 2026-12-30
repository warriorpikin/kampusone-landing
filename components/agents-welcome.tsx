"use client";
import { useEffect, useState } from "react";
import { Action, Arrow } from "./buttons";
import { Delivery, Lesson, Shop } from "./day/moments";
import { Phone } from "./day/phone";
import { Show } from "./show";
import styles from "./agents-welcome.module.css";

const roles = [
  { id: "sell", title: "Sell", time: "12:31", screen: <Shop />, text: "Open a campus shop. Add photos and prices, track orders and arrange pickup or delivery." },
  { id: "teach", title: "Teach", time: "16:20", screen: <Lesson />, text: "Turn a hard topic into a tutorial. Share notes, publish videos and take bookings from students." },
  { id: "deliver", title: "Deliver", time: "12:44", screen: <Delivery />, text: "Pick up an order at a campus shop. Follow the route to the student and confirm the handover." },
];
const steps = [
  ["Sign in.", "Use the same email or Google account you use in the app. New here? Create your account first."],
  ["Choose a role.", "Confirm your campus, tell us what you do and add the documents for your role."],
  ["Submit for review.", "Check your application status here. Once approved, open your dashboard to get started."],
];

export function AgentsWelcome() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const role = roles[index];
  useEffect(() => {
    function selectHash() {
      const next = roles.findIndex(item => window.location.hash === "#" + item.id);
      if (next !== -1) { setPlaying(false); setIndex(next); }
    }
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    function preference() { if (media.matches) setPlaying(false); }
    queueMicrotask(() => { selectHash(); preference(); });
    window.addEventListener("hashchange", selectHash);
    media.addEventListener("change", preference);
    return () => {
      window.removeEventListener("hashchange", selectHash);
      media.removeEventListener("change", preference);
    };
  }, []);
  useEffect(() => {
    if (!playing) return;
    const interval = setInterval(() => {
      if (!document.hidden) setIndex(i => (i + 1) % roles.length);
    }, 7200);
    return () => clearInterval(interval);
  }, [playing]);
  const enter = (path: string) => path + "?next=%2Fagents";

  return <div className={styles.wrap}>
    <section className={styles.hero} aria-label="KampusOne agents">
      <div className={styles.intro}>
        <p className={styles.label}>KampusOne agents</p>
        <h1>Work with<br /><span>your campus.</span></h1>
        <div className={styles.tabs} aria-label="Explore agent roles" role="group">
          {roles.map((item, i) => (
            <button key={item.id} type="button" aria-pressed={i === index}
              onClick={() => { setPlaying(false); setIndex(i); }}>
              {item.title}
            </button>
          ))}
        </div>
        <p className={styles.detail} aria-live={playing ? "off" : "polite"}>{role.text}</p>
        <div className="go-row">
          <Action href={enter("/signin")}>Sign in to apply</Action>
          <Action href={enter("/signup")} secondary>Create account</Action>
        </div>
      </div>
      <div className={styles.demo} data-role={role.id}>
        <div className={styles.track} aria-hidden="true"></div>
        <Show key={role.id} className={styles.device}>
          <Phone time={role.time} dark={index === 1}>{role.screen}</Phone>
        </Show>
        <div className={styles.controls}>
          <span>0{index + 1} / 03</span>
          <button type="button" aria-label={playing ? "Pause role previews" : "Play role previews"} onClick={() => setPlaying(!playing)}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d={playing ? "M5 3h3v14H5zm7 0h3v14h-3z" : "M6 3v14l11-7z"} />
            </svg>
          </button>
          <button type="button" aria-label="Next role" onClick={() => { setPlaying(false); setIndex((index+1)%roles.length); }}><Arrow /></button>
        </div>
      </div>
    </section>
    <section data-night-surface="" className={styles.start}>
      <div>
        <h2>How to apply.</h2>
        <ol>{steps.map(([title, text], i) => <li key={title}>
          <span>0{i + 1}</span><h3>{title}</h3><p>{text}</p>
        </li>)}</ol>
        <div className="go-row"><Action href={enter("/signin")}>Get started</Action><Action href="/contact" secondary>Ask a question</Action></div>
      </div>
    </section>
  </div>;
}
