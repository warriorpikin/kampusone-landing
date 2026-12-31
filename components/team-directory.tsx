"use client";
import { useEffect, useRef, useState } from "react";
import type { Person } from "@/lib/team";
import styles from "./team.module.css";


function Portrait({ person, eager }: { person: Person; eager: boolean }) {
  const [failed, setFailed] = useState(false);
  const { name, photo } = person;
  const original = photo && ["gideon", "orobosa", "joshua"].includes(photo);
  if (!photo || failed) return <span className={styles.initials} aria-hidden="true">{name.split(/\s+/).slice(0, 2).map(word => word[0]).join("")}</span>;
  const source = "/assets/images/team/" + photo + "-kampusone-team-";
  return <img
    alt={name + ", " + person.role + " at KampusOne"}
    src={original ? source + "1200.webp" : "/api/v1/website/team/photo/" + encodeURIComponent(photo)}
    srcSet={original ? source + "640.webp 640w, " + source + "1200.webp 1200w" : undefined}
    sizes={original ? "(max-width: 720px) 90vw, (max-width: 1440px) 35vw, 495px" : undefined}
    fetchPriority={eager ? "high" : "auto"} width={960} height={1200} loading={eager ? "eager" : "lazy"} decoding="async" onError={() => setFailed(true)}
  />;
}

export function TeamDirectory({ people, page }: { people: Person[]; page: boolean }) {
  const [selected, setSelected] = useState(() => Math.max(0, people.findIndex(person => person.id === "gideon")));
  const start = useRef<[number, number] | null>(null);
  const hide=useRef<number|undefined>(undefined);
  const reveal=()=>{
    stage.current?.setAttribute("data-touch","yes");
    clearTimeout(hide.current);
    hide.current=window.setTimeout(()=>stage.current?.removeAttribute("data-touch"),2400);
  };
  useEffect(()=>()=>clearTimeout(hide.current),[]);
  const stage = useRef<HTMLDivElement>(null);
  const active = Math.min(selected, people.length - 1);
  const offset = (step: number) => (active + step + people.length) % people.length;
  const move = (step: number) => setSelected(offset(step));
  const current = people[active];
  // Render a small fan in roster order, even when there are many published members.
  const stack = Array.from({ length: Math.min(people.length, 4) }, (_, depth) => people[offset(depth)]);
  const choose = (index: number) => {
    setSelected(index);
    if (stage.current && stage.current.getBoundingClientRect().bottom < 145) {
      stage.current.scrollIntoView({ block: "start" });
    }
  };
  return <div className={styles.directory}>
    <div className={styles.stage} ref={stage} onPointerDown={reveal}>
      <div className={styles.portraits}
        onTouchStart={event => {
          const point = event.touches[0];
          start.current = event.touches.length === 1 ? [point.clientX, point.clientY] : null;
        }}
        onTouchCancel={() => { start.current = null; }}
        onTouchEnd={event => {
          if (!start.current) return;
          const point = event.changedTouches[0], dx = point.clientX - start.current[0], dy = point.clientY - start.current[1];
          if (Math.abs(dx) > 42 && Math.abs(dx) > 1.5 * Math.abs(dy)) move(dx < 0 ? 1 : -1);
          start.current = null;
        }}
      >
        {stack.map((person, depth) => (
          <div key={person.id + person.photo} className={styles.frame} data-depth={depth} aria-hidden={depth !== 0}>
            <Portrait person={person} eager={page && depth === 0} />
          </div>
        ))}
      </div>
      {people.length > 1 && <div className={styles.controls} role="group" aria-label="Team portraits">
        <button type="button" onClick={() => move(-1)} aria-label="Previous team member">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg>
        </button>

        <button type="button" onClick={() => move(1)} aria-label="Next team member">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>
        </button>
      </div>}
      <span className={styles.sr} aria-live="polite" aria-atomic="true">{current.name}, {current.role}.</span>
    </div>
    <ol aria-label="Team members" className={styles.roster} onKeyDown={e=>{
     const delta=e.key==='ArrowRight'||e.key==='ArrowDown'?1:e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:0;
     if(!delta)return;
     e.preventDefault();
     const list=Array.from(e.currentTarget.querySelectorAll('button'));
     const target=(list.indexOf(e.target as HTMLButtonElement)+delta+list.length)%list.length;
     list[target]?.focus({preventScroll:true});choose(target);
    }}>
      {people.map((person, i) => <li key={person.id}>
        <button type="button" onClick={() => choose(i)} aria-pressed={i === active} className={styles.profile}>
          <span className={styles.details}>
            <span className={styles.name}>{person.name}</span>
            <span className={styles.role}>{person.role}</span>
            {person.bio && <span className={styles.about} aria-hidden={i !== active}><span>{person.bio}</span></span>}
          </span>
        </button>
      </li>)}
    </ol>
  </div>;
}
