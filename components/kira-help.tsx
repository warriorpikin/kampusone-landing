'use client';

import {useEffect, useRef, useState} from 'react';
import {usePathname} from 'next/navigation';
import Link from 'next/link';
import {SupportDesk} from './support-desk';
import {usePortalAuth} from './auth-provider';
import {PhonePreview} from './phone-preview';
import type {Guide} from '@/lib/guides';
import {KiraMark} from './kira-mark';
import css from './kira-help.module.css';

type Turn={question:string; results:Guide[]; failure?:boolean};
const examples=[
  ['How do I import a timetable?', 'M4 5.5h16v15H4z M8 3v5m8-5v5M4 11h16M8 15h3m3 0h2'],
  ['Where is the calculator?', 'M5 3h14v18H5z M9 7h6M9 12h.1m5.9 0h.1M9 16.5h.1m5.9 0h.1'],
  ['How much is Kira?', 'M4 8l.1-2.4A2 2 0 0 1 6 4h11v4M4 8h15a1 1 0 0 1 1 1v10H6a2 2 0 0 1-2-2V8zm16 4h-5v3h5'],
  ['How can I earn on KampusOne?', 'M4 10v10h16V10M3 9l2-5h14l2 5a3 3 0 0 1-6 0a3 3 0 0 1-6 0a3 3 0 0 1-6 0zM9 20v-5h6v5']
] as const;
function LineIcon({d}:{d:string}){
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" stroke="currentColor"
    strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d}/></svg>;
}

function Reply({turn,onClose,ask,preview,last}:{
  last:boolean; turn:Turn; onClose:()=>void; ask:(text:string)=>void; preview:(guide:Guide)=>void;
}){
  const {question,results,failure}=turn;
  const [answer,...related]=results;
  return <div className={css.response}>
    <div className={css.sender}><KiraMark/>Kira</div>
    {answer?<>
      <div className={css.bubble}>
        <strong>{answer.title}</strong>
        <p>{answer.intro}</p>
        {answer.image?<button className={css.preview} onClick={()=>preview(answer)} aria-label={'Enlarge '+answer.title+' screenshot'}>
          <PhonePreview slug={answer.image.split('/').pop()!.split('.')[0]!} alt={answer.alt??answer.title}/>
          <span>{answer.route}<span><LineIcon d="M3 9V5a2 2 0 0 1 2-2h4m6 0h4a2 2 0 0 1 2 2v4m0 6v4a2 2 0 0 1-2 2h-4m-6 0H5a2 2 0 0 1-2-2v-4"/>View screen</span></span>
        </button>:<p>{answer.route}</p>}
        <ol>{answer.steps.map(step=><li key={step}>{step}</li>)}</ol>
        {answer.slug==='agents'&&<Link className={css.link} href="/agents" onClick={onClose}>Open agent registration</Link>}
        <Link className={css.link} href={'/docs/'+answer.slug} onClick={onClose}>Open the full guide</Link>
      </div>
      {related.length>0&&<div className={css.more}>Related guides
        {related.map(g=><button key={g.slug} onClick={()=>ask(g.title)}>{g.title}</button>)}</div>}
    </>:<div className={css.bubble}>
      <p>{failure?'I couldn’t load the guides. Check your connection and try again.':
        /^(hi|hello|hey)\b/i.test(question)?'Hi! I’m Kira. Ask me about a KampusOne feature, like adding a class or finding your CGPA.':
        /^thank(s| you)/i.test(question)?'You’re welcome. What else can I help you find in KampusOne?':
        'I couldn’t match that to a KampusOne guide. Try naming the screen or task. Our support team can help with a specific account or payment.'}</p>
      <div className={css.links}>
        <Link className={css.link} href="/docs" onClick={onClose}>Browse Docs</Link>
        <Link className={css.link} href="/contact" onClick={onClose}>Contact support</Link>
      </div>
    </div>}
    {last&&<SupportDesk question={question} guide={answer} close={onClose}/>}
  </div>;
}

export function KiraHelp(){
  const {user}=usePortalAuth();
  return <HelpSession key={user?.id??'guest'}/>;
}
function HelpSession(){
  const panel=useRef<HTMLDialogElement>(null);
  const input=useRef<HTMLTextAreaElement>(null);
  const conversation=useRef<HTMLDivElement>(null);
  const latest=useRef<HTMLDivElement>(null);
  const history=useRef<Turn[]>([]);
  const busy=useRef(false);
  const pathname=usePathname();
  const [turns,update]=useState<Turn[]>([]);
  const [pending,wait]=useState('');
  const [value,write]=useState('');
  const [expanded,zoom]=useState<Guide>();

  async function ask(text:string){
    const question=text.trim().slice(0,320);
    if(!question||busy.current)return;
    busy.current=true;
    wait(question);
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
    wait('');
  }

  useEffect(()=>{
    const dialog=panel.current;
    const viewport=window.visualViewport;
    // Mobile browsers can pan their visual viewport as well as shrink it for
    // the keyboard. Let pinch zoom work normally without reflowing the chat.
    let frame=0;
    const fit=()=>{
      if(!dialog?.open||!viewport||viewport.scale!==1||!viewport.height)return;
      const top=Math.max(0,viewport.offsetTop);
      dialog.style.setProperty('--chat-height',viewport.height+'px');
      dialog.style.setProperty('--chat-top',top+'px');
      dialog.style.setProperty('--chat-bottom',Math.max(0,window.innerHeight-viewport.height-top)+'px');
    };
    const scheduleFit=()=>{
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(fit);
    };
    const open=(event:Event)=>{
      if(!dialog)return;
      if(!dialog.open)dialog.showModal();
      zoom(undefined);
      fit();
      if(matchMedia('(pointer: fine)').matches)input.current?.focus({preventScroll:true});
      const text=(event as CustomEvent<unknown>).detail;
      if(typeof text==='string'&&text.trim())void ask(text);
    };
    viewport?.addEventListener('resize',scheduleFit);
    viewport?.addEventListener('scroll',scheduleFit);
    window.addEventListener('resize',scheduleFit);
    window.addEventListener('kampusone:ask',open);
    return ()=>{
      cancelAnimationFrame(frame);
      viewport?.removeEventListener('resize',scheduleFit);
      viewport?.removeEventListener('scroll',scheduleFit);
      window.removeEventListener('resize',scheduleFit);
      window.removeEventListener('kampusone:ask',open);
      dialog?.close();
    };
  },[pathname]);

  useEffect(()=>{
    if(!panel.current?.open)return;
    // Only scroll the transcript. scrollIntoView also pans the document
    // while the on-screen keyboard is settling on some mobile browsers.
    const log=conversation.current,turn=latest.current;
    if(log&&turn){
      const start=turn.getBoundingClientRect().top-log.getBoundingClientRect().top;
      const questionHeight=turn.firstElementChild?.clientHeight??0;
      const skip=pending ? 0 : Math.max(0,questionHeight-log.clientHeight*.3);
      log.scrollTop+=start+skip-12;
    }else if(log)log.scrollTop=0;
    if(!pending&&matchMedia('(pointer: fine)').matches)input.current?.focus({preventScroll:true});
  },[turns,pending]);
  useEffect(()=>{
    const field=input.current;
    if(!field)return;
    field.style.height='auto';
    if(value){
      field.style.height=field.scrollHeight+'px';
      if(field.selectionStart===value.length)field.scrollTop=field.scrollHeight;
    }
  },[value]);

  const close=()=>panel.current?.close();
  function clear(){
    history.current=[];
    update([]);
    write('');
  }
  return <dialog ref={panel} className={css.panel} aria-label="Kira support"
    onClick={e=>{if(e.target===e.currentTarget)close()}}
    onCancel={e=>{if(expanded){e.preventDefault();zoom(undefined)}}}>
    <div className={css.body}>
      <div className={css.top} inert={!!expanded}>
        <svg aria-hidden="true" className={css.flow} viewBox="0 0 480 180" preserveAspectRatio="none">
          {Array.from({length:20},(_,i)=><path key={i} d={`M-20 ${86+i*4} C160 ${180-i*5} 260 ${-94+i*11} 510 ${40+i*4}`}/>)}
        </svg>
        <div className={css.brand}><KiraMark/></div>
        <div className={css.name}><b>Kira</b><span>KampusOne support</span></div>
        {turns.length>0&&<button type="button" aria-label="Clear" title="Clear conversation" onClick={clear} disabled={!!pending}>
          <LineIcon d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>
        </button>}
        <button type="button" className={css.close} aria-label="Close Kira" onClick={close}>
          <LineIcon d="M6 6l12 12M6 18L18 6"/>
        </button>
      </div>
      <div ref={conversation} className={css.log} inert={!!expanded} role="log" aria-label="Conversation with Kira" aria-live="polite">
        <div className={css.welcome}>
          <div className={css.bubble}>
            <span>Hi there!</span>
            <p>What would you like to do?</p>
            <p>I can walk you through KampusOne with steps and screenshots.</p>
          </div>
          {turns.length===0&&!pending&&<div className={css.prompts}>
            {examples.map(([t,icon])=><button key={t} onClick={()=>ask(t)}><LineIcon d={icon}/>{t}</button>)}
          </div>}
          {turns.length===0&&!pending&&<SupportDesk question="" close={close}/>}
        </div>
        {turns.map((turn,index)=><div key={index+turn.question} ref={!pending&&index===turns.length-1?latest:undefined} className={css.turn}>
          <p className={css.question}>{turn.question}</p>
          <Reply last={index===turns.length-1} turn={turn} ask={ask} onClose={close} preview={zoom}/>
        </div>)}
        {pending&&<div ref={latest} className={css.turn}>
          <p className={css.question}>{pending}</p>
          <p className={css.finding} role="status">Finding a guide…</p>
        </div>}
      </div>
      <form className={css.form} inert={!!expanded} onSubmit={e=>{e.preventDefault();void ask(value)}}>
        <div>
          <textarea ref={input} rows={1} maxLength={320} aria-label="Ask Kira about KampusOne" aria-describedby="kira-warning" enterKeyHint="send" autoComplete="off" placeholder="Message Kira…"
            value={value} onChange={e=>write(e.target.value)} onKeyDown={e=>{
              if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){
                e.preventDefault();void ask(value);
              }
            }}/>
          <button aria-label="Send question" disabled={!!pending||!value.trim()}>Send</button>
        </div>
        <small id="kira-warning">Keep passwords and codes private.</small>
      </form>
      {expanded?.image&&<button autoFocus className={css.expanded} aria-label="Return to conversation" onClick={()=>zoom(undefined)}>
        <PhonePreview slug={expanded.image.split('/').pop()!.split('.')[0]!} alt={expanded.alt??expanded.title}/>
        <span>Back to chat</span>
      </button>}
    </div>
  </dialog>;
}
