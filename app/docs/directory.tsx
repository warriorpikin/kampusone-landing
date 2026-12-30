'use client';

import Link from 'next/link';
import {useRef, useState} from 'react';
import {guides, type Guide} from '@/lib/guides';
import {matches} from '@/lib/guide-search';
import {AskGuide} from './ask-guide';
import s from './docs.module.css';

const groups=[...new Set(guides.map(g=>g.group))];
const index=groups.map(group=>guides.filter(g=>g.group===group));
const key=(i:number)=>'topic-'+(i+1);

const examples=['Timetable','CGPA','Calculator','Contribute'];

const icons=[
  'M3 10l9-7 9 7v11h-7v-7h-4v7H3z',
  'M4 5.5h16v15H4z M8 3v5m8-5v5M4 11h16M8 15h3m3 0h2',
  'M5 3h14v18H5z M9 7h6M9 12h.1m5.9 0h.1M9 16.5h.1m5.9 0h.1',
  'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  'M9 4a3.5 3.5 0 1 0 .1 0zM2 20v-2q.5-4 7-4t7 4v2M16 5a3 3 0 1 1 0 6M18 14q4 1 4 6',
  'M4 8l.1-2.4A2 2 0 0 1 6 4h11v4M4 8h15a1 1 0 0 1 1 1v10H6a2 2 0 0 1-2-2V8zm16 4h-5v3h5',
  'M4 10v10h16V10M3 9l2-5h14l2 5a3 3 0 0 1-6 0a3 3 0 0 1-6 0a3 3 0 0 1-6 0zM9 20v-5h6v5',
  'M3 14v-2a9 9 0 0 1 18 0v5a4 4 0 0 1-4 4h-4M4 12h3v6H4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1zm16 0h-3v6h3'
];
function TopicIcon({index}:{index:number}){
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={icons[index]}/></svg>;
}

function Entry({guide:g,detail=false}:{guide:Guide;detail?:boolean}){
  return <Link href={'/docs/'+g.slug} prefetch={false} className={s.entry} id={g.slug}>
    <span>{g.title}{detail&&<small>{g.route}</small>}</span>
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
        <h1>How can we <span>help?</span></h1>
        <form className={s.search} role="search" onSubmit={e=>{
          e.preventDefault();
          if(!active)ref.current?.focus();
          else document.getElementById('guide-results')?.focus();
        }}>
          <div>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15L21 21"/></svg>
            <input type="search" aria-label="Search Docs" placeholder="Search guides" value={text} maxLength={320} ref={ref} onChange={e=>set(e.target.value)} autoComplete="off"/>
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
          {groups.map((g,i)=><a href={'#'+key(i)} key={g}><TopicIcon index={i}/>{g}</a>)}
        </nav>
        <div>{index.map((list,i)=><section id={key(i)} key={groups[i]} className={s.group}>
          <h2>{groups[i]}</h2>
          {list.map(g=><Entry key={g.slug} guide={g}/>)}
        </section>)}</div>
      </div>}
      <div className={s.end}><h2>Still stuck?</h2><Link href="/contact">Contact support</Link></div>
    </div>
  </div>;
}
