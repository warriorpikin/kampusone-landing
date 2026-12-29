"use client";
import {useEffect,useRef,type ReactNode} from 'react';
/** Starts the drawing inside once it comes into view. Without script, or when somebody prefers calm pages, everything simply stands there, finished. */
export function Show({children,className}:{children:ReactNode;className?:string}){
 const box=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const item=box.current;
  if(!item||matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
  const eye=new IntersectionObserver(entries=>{const seen=entries.at(-1);if(!seen)return;if(seen.isIntersecting){item.dataset.play='on';eye.disconnect();}else item.dataset.play='wait';},{threshold:.3});
  eye.observe(item);return()=>eye.disconnect();
 },[]);
 return <div ref={box} className={className?'show '+className:'show'}>{children}</div>;
}
