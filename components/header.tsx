"use client";
import Link from 'next/link';
import {useRef,useEffect,useState} from 'react';
import {usePortalAuth} from './auth-provider';
import {usePath} from './use-path';

const links=[['Home','/'],['Pricing','/#pricing'],['Blog','/blog'],['Docs','/docs'],['Download','/download'],['Become an agent','/agents'],['Team','/team'],['About','/about'],['FAQ','/#faq'],['Contact','/contact']];
export function askKira(question=''){
 window.dispatchEvent(new CustomEvent('kampusone:ask',{detail:question}));
}
export function Header(){
 const {user}=usePortalAuth(), path=usePath(), account=user?'/account':'/signin', name=user?'My account':'Sign in';
 const menu=useRef<HTMLDialogElement>(null);
 const bar=useRef<HTMLElement>(null);
 const [sound,setSound]=useState(false);
 const audio=useRef<AudioContext|null>(null);

 useEffect(()=>{
   const header=bar.current;
   let frame=0;
   function measure(){
     frame=0;
     const top=document.elementFromPoint(16,43);
     const dark=top?.closest('[data-night-surface]')||[...document.querySelectorAll('[data-night-surface]')].some(el=>{
      const r=el.getBoundingClientRect();return r.top<49&&r.bottom>49;
     });
     header?.classList.toggle('in-ink',Boolean(dark));
     header?.classList.toggle('floating',window.scrollY>45);
   }
   function schedule(){if(!frame)frame=requestAnimationFrame(measure)}
   measure();addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);
   const ro=new ResizeObserver(schedule);ro.observe(document.body);
   return ()=>{ro.disconnect();cancelAnimationFrame(frame);removeEventListener('scroll',schedule);removeEventListener('resize',schedule)};
 },[path]);

 // A short, opt-in tactile click. No audio files, and no playback on page load.
 useEffect(()=>{
  if(!sound)return;
  const tone=(e:Event)=>{
    if(e.target instanceof Element&&!e.target.closest('a,button,summary,label'))return;
    const c=audio.current;if(!c||c.state!=='running')return;
    const osc=c.createOscillator(), gain=c.createGain(), now=c.currentTime;
    osc.frequency.setValueAtTime(154,now);osc.frequency.exponentialRampToValueAtTime(68,now+.08);
    gain.gain.setValueAtTime(.09,now);gain.gain.exponentialRampToValueAtTime(.0001,now+.11);
    osc.connect(gain);gain.connect(c.destination);osc.start();osc.stop(now+.12);
  };
  document.addEventListener('click',tone);return ()=>document.removeEventListener('click',tone);
 },[sound]);
 useEffect(()=>()=>{void audio.current?.close()},[]);
 function toggle(){
  if(!sound&&window.AudioContext){
    audio.current??=new AudioContext();void audio.current.resume();setSound(true);
  }else setSound(false);
 }
 const soundButton=<button type="button" aria-pressed={sound} aria-label={sound?'Mute button sounds':'Enable button sounds'} title={sound?'Mute sounds':'Enable sounds'} onClick={toggle} className="orb sound-orb"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 8h3l5-4c1-.7 2-.2 2 1v14c0 1-1 1.7-2 1l-5-4H3a2 2 0 0 1-2-2v-4q0-2 2-2"/><path d={sound?'M16 8q3 4 0 8m3-11q5 7 0 14':'M16.5 9.5l5 5m0-5-5 5'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none"/></svg></button>;
 return <header className="top-rail" ref={bar}>
  <div className="rail-inner">
   <Link href="/" className="brand-tab" aria-label="KampusOne home"><img src="/brand/logo-ink.svg" width="154" height="37" alt="KampusOne"/><img src="/brand/logo-light.svg" width="154" height="37" alt=""/></Link>
   <div className="orb-row">
    <button className="orb ask-orb" aria-label="Ask Kira" title="Ask Kira" onClick={()=>askKira()}><svg viewBox="0 0 24 24"><path fill="currentColor" d="M7 2.5h10A5 5 0 0122 7.5v6a5 5 0 01-5 5h-1.2l-3.1 3.1a1 1 0 01-1.4 0l-3.1-3.1H7a5 5 0 01-5-5v-6a5 5 0 015-5"/>{[7.5,12,16.5].map(x=><circle key={x} cx={x} cy={10.5} r="1.22" fill="#bd4d24"/>)}</svg></button>
    {soundButton}
    <Link href={account} className="orb profile-orb" aria-label={name} title={name}><svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="6.2" r="4.5"/><ellipse cx="12" cy="17.3" rx="7" ry="4.8"/></svg></Link>
    <button className="orb dots-orb" aria-haspopup="dialog" aria-label="Open menu" title="Menu" onClick={()=>menu.current?.showModal()}><svg viewBox="0 0 24 24" fill="currentColor">{[6,18].flatMap(x=>[6,18].map(y=><circle cx={x} cy={y} r={2.75} key={x+'-'+y}/>))}</svg></button>
   </div>
  </div>
  <dialog className="rail-menu" aria-label="Site menu" ref={menu} onClick={e=>{if(e.target===e.currentTarget)menu.current?.close()}}>
   <div><div className="menu-title">Menu <button aria-label="Close menu" onClick={()=>menu.current?.close()}>×</button></div>
   <nav aria-label="Main">{[...links,[name,account]].map(([label,href],i)=><Link key={href} href={href} onClick={()=>menu.current?.close()} aria-current={path===href?'page':undefined}><span>{String(i+1).padStart(2,'0')}</span>{label}</Link>)}</nav>
   <div className="mobile-sound">{soundButton}<span>Button sounds {sound?'on':'off'}</span></div></div>
  </dialog>
 </header>
}
