'use client';

import Link from 'next/link';
import {useRef, useState} from 'react';
import {guides, type Guide} from '@/lib/guides';
import {matches} from '@/lib/guide-search';
import {Arrow} from '@/components/buttons';
import {AskGuide} from './ask-guide';
import s from './docs.module.css';

const groups=[...new Set(guides.map(g=>g.group))];
const index=groups.map(group=>guides.filter(g=>g.group===group));
const key=(i:number)=>'topic-'+(i+1);
const number=(i:number)=>String(i+1).padStart(2,'0');
const examples=['Timetable','CGPA','Calculator','Contribute'];

function Entry({guide:g,detail=false}:{guide:Guide;detail?:boolean}){
  return <Link href={'/docs/'+g.slug} prefetch={false} className={s.entry} id={g.slug}>
    <span>{g.title}{detail&&<small>{g.route}</small>}</span>
    <span aria-hidden="true">↗</span>
  </Link>;
}

export function GuideDirectory(){
  const [text,set]=useState('');
  const ref=useRef<HTMLInputElement>(null);
  const active=text.trim().length>0;
  const results=active?matches(text):[];
  function reset(){
    set('');
    ref.current?.focus();
  }
  return <div className={s.docs}>
    <section className={s.head}>
      <div className={s.sheet}>
        <p>KampusOne Docs</p>
        <h1>How can we help?</h1>
        <form className={s.search} role="search" onSubmit={e=>{
          e.preventDefault();
          if(!active)ref.current?.focus();
          else document.getElementById('guide-results')?.focus();
        }}>
          <div>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15L21 21"/></svg>
            <input type="search" aria-label="Search Docs" placeholder="Search guides or ask a question" value={text} maxLength={320} ref={ref} onChange={e=>set(e.target.value)} autoComplete="off"/>
            {active&&<button type="button" aria-label="Clear search" onClick={reset}>×</button>}
          </div>
          <AskGuide question={text}/>
        </form>
        <div className={s.samples}>
          {examples.map(t=><button key={t} onClick={()=>{set(t);ref.current?.focus()}}>{t}</button>)}
        </div>
      </div>
    </section>
    <div className={s.sheet}>
      {active?<section className={s.results} id="guide-results" tabIndex={-1}>
        <div className={s.headline}><h2 aria-live="polite">{results.length?results.length+' matching guide'+(results.length===1?'':'s'):'No close matches'}</h2>
          <button onClick={reset}>All guides</button>
        </div>
        {results.length?results.map(r=><Entry guide={r.guide} key={r.guide.slug} detail/>):
          <p>Try a screen name like “CGPA” or “Timetable”. For a question about your own account, <Link href="/contact">contact support</Link>.</p>}
      </section>:<div className={s.columns}>
        <nav className={s.nav} aria-label="Docs topics">
          <p>{guides.length} guides</p>
          {groups.map((g,i)=><a href={'#'+key(i)} key={g}>{g}</a>)}
        </nav>
        <div>{index.map((list,i)=><section id={key(i)} key={groups[i]} className={s.group}>
          <h2><small>{number(i)}</small>{groups[i]}</h2>
          {list.map(g=><Entry key={g.slug} guide={g}/>)}
        </section>)}</div>
      </div>}
      <div className={s.end}><h2>Still stuck?</h2><Link href="/contact">Contact support <Arrow/></Link></div>
    </div>
  </div>;
}
