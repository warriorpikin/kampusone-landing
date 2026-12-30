'use client';
import {useRef,useState} from 'react';
import styles from './blog-layout.module.css';

type Props={src:string;alt:string;fallback:string;priority?:boolean;zoom?:boolean};
export function ArticleVisual({src,alt,fallback,priority=false,zoom=false}:Props){
 const [failed,fail]=useState<string>();
 const panel=useRef<HTMLDialogElement>(null);
 const image=<img src={failed===src?fallback:src} alt={alt} loading={priority?'eager':'lazy'}
    decoding="async" fetchPriority={priority?'high':'auto'} onError={()=>fail(src)}/>;
 if(!zoom)return image;
 return <>
  <button type="button" className={styles.expand} aria-label="View full image" onClick={()=>panel.current?.showModal()}>
   {image}
   <span aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/></svg></span>
  </button>
  <dialog className={styles.zoom} ref={panel} aria-label={alt||'Full image'} onClick={e=>{if(e.currentTarget===e.target)panel.current?.close()}}>
   {image}
   <button type="button" aria-label="Close full image" onClick={()=>panel.current?.close()}><svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M5 5l14 14M19 5 5 19"/></svg></button>
  </dialog>
 </>;
}
