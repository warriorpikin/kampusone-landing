"use client";
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {usePortalAuth} from './auth-provider';
import {portalApi} from '@/lib/api';
const Heart=()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M12 20S3.500 14.800 3.500 8.900A4.700 4.700 0 0 1 12 6.200a4.700 4.700 0 0 1 8.500 2.700C20.500 14.800 12 20 12 20Z"/></svg>;
const Share=()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="5" cy="12" r="3"/><circle cx="18.5" cy="5" r="3"/><circle cx="18.5" cy="19" r="3"/><path d="m8 10.6 7.7-4.1M8 13.4l7.7 4.1"/></svg>;
export function ArticleActions({slug,title,initialLikes}:{slug:string;title:string;initialLikes:number}){
 const {user}=usePortalAuth(),[liked,setLiked]=useState(false),[likes,setLikes]=useState(initialLikes),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 useEffect(()=>{if(!user)return;let active=true;void portalApi<{liked:boolean}>('/v1/website/articles/'+slug+'/like').then(r=>{if(active)setLiked(r.liked);}).catch(()=>undefined);return()=>{active=false;};},[slug,user]);
 async function like(){setBusy(true);setNotice('');try{const r=await portalApi<{liked:boolean;likes:number}>('/v1/website/articles/'+slug+'/like',{method:'PUT',body:JSON.stringify({liked:!liked})});setLiked(r.liked);setLikes(r.likes);}catch(e){setNotice(e instanceof Error?e.message:'Your like was not saved. Try again.');}finally{setBusy(false);}}
 async function share(){try{if(navigator.share)await navigator.share({title,url:location.origin+location.pathname});else{await navigator.clipboard.writeText(location.origin+location.pathname);setNotice('Link copied.');}}catch(e){if(!(e instanceof DOMException&&e.name==='AbortError'))setNotice('Copy the address from the top of your browser to share this story.');}}
 const count=likes?likes.toLocaleString('en-NG')+(likes===1?' like':' likes'):'Like';
 return <>{user?<button type="button" className="b-act" aria-pressed={liked} disabled={busy} onClick={()=>void like()}><Heart/>{count}</button>:<Link className="b-act" href="/signin"><Heart/>{likes?count:'Sign in to like'}</Link>}<button type="button" className="b-act" onClick={()=>void share()}><Share/>Share</button>{notice?<span role="status">{notice}</span>:null}</>;
}
