"use client";
import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';
import {usePortalAuth} from './auth-provider';
import {usePath} from './use-path';
import {hasSky} from '@/lib/skies';
const main=[['Blog','/blog'],['Agents','/agents'],['About','/about'],['Help','/documentation']] as const;
const more=[['Home','/'],['Blog','/blog'],['Become an agent','/agents'],['About','/about'],['Team','/team'],['Help','/documentation'],['Contact','/contact']] as const;
export function Header(){
 const {user}=usePortalAuth(),path=usePath(),home=path==='/',over=hasSky(path),[open,setOpen]=useState(false),[moved,setMoved]=useState(false);
 const trigger=useRef<HTMLButtonElement>(null),panel=useRef<HTMLDivElement>(null),bar=useRef<HTMLElement>(null);
 useEffect(()=>{bar.current?.toggleAttribute('data-over',over&&!moved);},[over,moved]);
 const here=(href:string)=>href==='/'?home:path===href||path.startsWith(href+'/');
 useEffect(()=>{const look=()=>{const day=document.querySelector('.day');setMoved(day?day.getBoundingClientRect().bottom<70:window.scrollY>24);};const first=requestAnimationFrame(look);addEventListener('scroll',look,{passive:true});return()=>{cancelAnimationFrame(first);removeEventListener('scroll',look);};},[path]);
 useEffect(()=>{
  if(!open)return;
  const before=document.body.style.overflow,back=trigger.current;document.body.style.overflow='hidden';
  const items=()=>[...panel.current?.querySelectorAll<HTMLElement>('a[href],button')??[]];items()[0]?.focus();
  const keys=(event:KeyboardEvent)=>{
   if(event.key==='Escape'){setOpen(false);return;}
   if(event.key!=='Tab')return;
   const list=items(),first=list[0],end=list.at(-1);
   if(event.shiftKey&&document.activeElement===first){event.preventDefault();end?.focus();}
   else if(!event.shiftKey&&document.activeElement===end){event.preventDefault();first?.focus();}
  };
  document.addEventListener('keydown',keys);
  return()=>{document.body.style.overflow=before;document.removeEventListener('keydown',keys);back?.focus();};
 },[open]);
 const account=user?'/account':'/signin',accountName=user?'My account':'Sign in';
 return <header ref={bar} className="k-header" data-over={over&&!moved?'':undefined}><div className="k-wrap">
  <Link className="k-logo" href="/" aria-label="KampusOne home"><img src="/brand/logo-ink.svg" alt="KampusOne" width="150" height="36"/><img className="k-logo-light" src="/brand/logo-light.svg" alt="" width="150" height="36"/></Link>
  <nav className="k-nav" aria-label="Main">{main.map(([name,href])=><Link key={href} href={href} aria-current={here(href)?'page':undefined}>{name}</Link>)}</nav>
  <div className="k-header-end"><Link className="k-signin" href={account}>{accountName}</Link><Link className="k-button k-button-small" href="/download">Get the app</Link>
   <button ref={trigger} type="button" className="k-menu" aria-expanded={open} aria-controls="site-menu" onClick={()=>setOpen(true)}>Menu</button></div>
 </div>
 {open?<div className="k-sheet" onClick={event=>{if(event.target===event.currentTarget)setOpen(false);}}><div ref={panel} id="site-menu" role="dialog" aria-modal="true" aria-label="Menu">
  <button type="button" className="k-menu" onClick={()=>setOpen(false)}>Close</button>
  <nav aria-label="All pages">{[...more,[accountName,account] as const,['Get the app','/download'] as const].map(([name,href])=><Link key={href} href={href} aria-current={here(href)?'page':undefined} onClick={()=>setOpen(false)}>{name}</Link>)}</nav>
 </div></div>:null}</header>;
}
