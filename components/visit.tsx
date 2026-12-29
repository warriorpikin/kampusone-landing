"use client";
import {useEffect,useRef} from 'react';
import {usePathname} from 'next/navigation';
/** Counts one visit per page, without a cookie and without anything that names the visitor. */
export function Visit(){
 const path=usePathname(),seen=useRef('');
 useEffect(()=>{
  if(!path||seen.current===path||/^\/(?:account|agents\/dashboard|agents\/payouts)/.test(path)||['localhost','127.0.0.1'].includes(location.hostname))return;
  const inside=Boolean(seen.current);seen.current=path;
  const send=()=>{const body=JSON.stringify({path,referrer:inside?location.origin:document.referrer.slice(0,500),campaign:(new URLSearchParams(location.search).get('utm_campaign')??new URLSearchParams(location.search).get('utm_source')??'').slice(0,80),width:Math.min(10000,Math.round(innerWidth))});void fetch('/api/v1/website/visits',{method:'POST',headers:{'Content-Type':'application/json'},body,keepalive:true,credentials:'omit'}).catch(()=>undefined);};
  const timer=setTimeout(send,1200);return()=>clearTimeout(timer);
 },[path]);
 return null;
}
