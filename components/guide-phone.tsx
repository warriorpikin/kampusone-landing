'use client';
import {useRef} from 'react';
import {PhonePreview} from './phone-preview';
import s from './guide-phone.module.css';
export function GuidePhone({image,alt}:{image:string;alt:string}){
 const dialog=useRef<HTMLDialogElement>(null);
 const slug=image.split('/').pop()!.split('.')[0]!;
 return <>
  <button type="button" className={s.open} onClick={()=>dialog.current?.showModal()} aria-label="Enlarge screen example">
   <PhonePreview slug={slug} alt={alt} eager/>
  </button>
  <figcaption>{slug==='agents'?'Website':'App'} screen with example data. <button className={s.link} type="button" onClick={()=>dialog.current?.showModal()}>Enlarge</button></figcaption>
  <dialog className={s.dialog} ref={dialog} aria-label={alt} onClick={()=>dialog.current?.close()}>
   <PhonePreview slug={slug} alt={alt}/>
   <button type="button">Close</button>
  </dialog>
 </>
}
