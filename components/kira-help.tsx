'use client';

import {useEffect, useRef, useState} from 'react';
import {usePathname} from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import type {Guide} from '@/lib/guides';
import css from './kira-help.module.css';

type Turn={question:string; results:Guide[]; failure?:boolean};
const examples=['How do I import a timetable?', 'Where is the calculator?', 'How much is Kira?', 'How do I become a vendor?'];

export function KiraHelp(){
  const panel=useRef<HTMLDialogElement>(null);
  const input=useRef<HTMLInputElement>(null);
  const latest=useRef<HTMLDivElement>(null);
  const history=useRef<Turn[]>([]);
  const busy=useRef(false);
  const pathname=usePathname();
  const [turns,update]=useState<Turn[]>([]);
  const [pending,wait]=useState(false);
  const [value,write]=useState('');
  const [expanded,zoom]=useState<Guide>();

  async function ask(text:string){
    const question=text.trim().slice(0,320);
    if(!question||busy.current)return;
    busy.current=true;
    wait(true);
    write('');
    let turn: Turn;
    try{
      const {suggest}=await import('@/lib/guide-search');
      const previous=history.current.at(-1)?.results[0];
      turn={question,results:suggest(question,previous)};
    }catch{
      turn={question,results:[],failure:true};
    }
    history.current=[...history.current.slice(-9),turn];
    update(history.current);
    busy.current=false;
    wait(false);
  }

  useEffect(()=>{
    const dialog=panel.current;
    const open=(event:Event)=>{
      if(!dialog)return;
      if(!dialog.open)dialog.showModal();
      zoom(undefined);
      input.current?.focus({preventScroll:true});
      const text=(event as CustomEvent<unknown>).detail;
      if(typeof text==='string'&&text.trim())void ask(text);
    };
    window.addEventListener('kampusone:ask',open);
    return ()=>{
      window.removeEventListener('kampusone:ask',open);
      dialog?.close();
    };
  },[pathname]);
  useEffect(()=>{
    if(!panel.current?.open)return;
    latest.current?.scrollIntoView({block:'start',behavior:'instant'});
    input.current?.focus({preventScroll:true});
  },[turns]);
  function clear(){
    history.current=[];
    update([]);
    write('');
    input.current?.focus();
  }
  return <dialog ref={panel} className={css.panel} aria-label="Kira support"
    onClick={e=>{if(e.target===e.currentTarget)panel.current?.close()}}
    onCancel={e=>{if(expanded){e.preventDefault();zoom(undefined)}}}>
    <div className={css.body}>
      <div className={css.top} inert={!!expanded}>
        <div><b>Kira</b><span>KampusOne support</span></div>
        {turns.length>0&&<button type="button" onClick={clear} disabled={pending}>Clear</button>}
        <button type="button" className={css.close} aria-label="Close Kira" onClick={()=>panel.current?.close()}>×</button>
      </div>
      <div className={css.log} inert={!!expanded} role="log" aria-label="Conversation with Kira" aria-live="polite">
        {turns.length===0&&!pending&&<div className={css.welcome}>
          <span>Ask about KampusOne</span>
          <h2>What would you like to do?</h2>
          <p>I can find a guide, show you the steps and bring up the screen you need.</p>
          {examples.map(t=><button key={t} onClick={()=>ask(t)}>{t}<span aria-hidden="true">↗</span></button>)}
        </div>}
        {turns.map(({question,results,failure},index)=>{
          const [answer,...related]=results;
          return <div key={index+question} ref={index===turns.length-1?latest:undefined} className={css.turn}>
            <p className={css.question}>{question}</p>
            {answer?<div>
              <strong>{answer.title}</strong>
              <p>{answer.intro}</p>
              <div className={css.route}>{answer.route}</div>
              {answer.image&&<button className={css.preview} onClick={()=>zoom(answer)} aria-label={'Enlarge '+answer.title+' screenshot'}>
                <Image src={answer.image} alt={answer.alt??answer.title} unoptimized width={answer.imageWidth} height={answer.imageHeight}/>
                <span>View screen ↗</span>
              </button>}
              <ol>{answer.steps.map(step=><li key={step}>{step}</li>)}</ol>
              <Link href={'/docs/'+answer.slug} onClick={()=>panel.current?.close()}>Open the full guide ↗</Link>
              {related.length>0&&<div className={css.more}>Related guides
                {related.map(g=><button key={g.slug} onClick={()=>ask(g.title)}>{g.title} ↗</button>)}</div>}
            </div>:<div><p>{failure?'I couldn’t load the guides. Check your connection and try again.':
              /^(hi|hello|hey)\b/i.test(question)?'Hi! I’m Kira. Ask me about a KampusOne feature, like adding a class or finding your CGPA.':
              /^thank(s| you)/i.test(question)?'You’re welcome. What else can I help you find in KampusOne?':
              'I couldn’t match that to a KampusOne guide. Try naming the screen or task. For help with a specific account or payment, contact support.'}</p>
              <Link href="/docs" onClick={()=>panel.current?.close()}>Browse Docs ↗</Link>{' · '}
              <Link href="/contact" onClick={()=>panel.current?.close()}>Contact support ↗</Link>
            </div>}
          </div>
        })}
        {pending&&<p role="status">Finding the closest guide…</p>}
      </div>
      <form className={css.form} inert={!!expanded} onSubmit={e=>{e.preventDefault();void ask(value)}}>
        <div><input ref={input} maxLength={320} aria-label="Ask Kira about KampusOne" autoComplete="off" placeholder="Ask about KampusOne…" value={value} onChange={e=>write(e.target.value)}/>
          <button aria-label="Send question" disabled={pending||!value.trim()}>↑</button>
        </div>
        <small>Uses public Docs only. Leave out passwords and codes.</small>
      </form>
      {expanded?.image&&<button autoFocus className={css.expanded} aria-label="Return to conversation" onClick={()=>{zoom(undefined);input.current?.focus()}}>
        <Image src={expanded.image} alt={expanded.alt??expanded.title} width={expanded.imageWidth} height={expanded.imageHeight} unoptimized/>
        <span>Back to chat ×</span>
      </button>}
    </div>
  </dialog>;
}
