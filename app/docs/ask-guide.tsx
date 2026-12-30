'use client';

import {KiraMark} from '@/components/kira-mark';
import s from './docs.module.css';

export function AskGuide({question=''}:{question?:string}){
  function ask(){
    window.dispatchEvent(new CustomEvent('kampusone:ask',{detail:question}));
  }
  return <button className={s.ask} type="button" onClick={ask}><KiraMark/>Ask Kira</button>;
}
