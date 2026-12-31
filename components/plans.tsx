'use client';
import {useState} from 'react';
import {Action} from './buttons';
import {askKira} from './header';

const plans=[
 {name:'Standard',amount:500,summary:'A personal plan for everyday study.',features:['Everything in Free','More imports, flashcards and audio lessons','10 contributions and 6 events at once','25 products or 12 teaching materials a week after verification']},
 {name:'Free',amount:0,summary:'Start with the campus essentials.',features:['Timetable, alarms and maps','Two audio overviews every three days','5 contributions and 3 events at once','10 products or 6 teaching materials a week after verification']},
 {name:'Pro',amount:12000,summary:'For longer, more detailed revision.',features:['Everything in Standard','Larger sources, deeper quizzes and podcasts','20 contributions and 12 events at once','50 products or 24 teaching materials a week after verification']}
];
const naira=(n:number)=>'₦'+n.toLocaleString('en-NG');
export function Plans({standalone=false}:{standalone?:boolean}){
 const Title=standalone?'h1':'h2';
 const [index,choose]=useState(0);
 const plan=plans[index];
 return <section className="plan-sheet" id="pricing" aria-labelledby="plans-title"><div className="print-wrap">
  <p className="eyepoint">KampusOne pricing</p>
  <Title className="section-say" id="plans-title">Choose your plan. <span>Start free.</span></Title>
  <div className="sheet-grid"><div className="plan-stack" role="radiogroup" aria-label="Kira plans">
   {plans.map((p,i)=><label key={p.name} className={'plan-option shade-'+i}>
     <input type="radio" name="kira-plan" value={p.name} checked={i===index} onChange={()=>choose(i)}/>
     <span className="plan-color ink-dots"><strong>{p.name}</strong><span>{p.summary}</span>
     <span className="plan-stamp">{i===0?'Save 10% yearly':i===1?'Included':''}</span>
     <span className="plan-number">{naira(p.amount)}<small>{p.amount?' /month':''}</small></span>
     </span>
     <span className="plan-benefits">{p.features.map(b=><span key={b}>{b}</span>)}<i aria-hidden="true"/></span>
   </label>)}
  </div>
  <aside className="plan-review">
    <div aria-live="polite">
     <span>Your selection</span>
     <div className={'shade-'+index}><div className="plan-color ink-dots"><strong>{plan.name}</strong><span>{plan.summary}</span></div></div>
     <p>{index===0?'Pay ₦500 each month or ₦5,400 for a year and save ₦600. This plan is for one account.':index===1?'Use the campus tools and get started with Kira at no charge.':'Review the current price and payment details in the app before subscribing.'}</p>
     <p>Before verification, you can publish up to five products and five teaching materials.</p>
     <div className="review-total">{naira(plan.amount)} <small>{index===1?'to get started':'per month'}</small></div>
    </div>
    <Action href={index===1?'/download':'https://mobile.kampusone.app/ai-subscription'}>{index===1?'Get started':'Open in KampusOne'}</Action>
    <button type="button" className="quiet-ask" onClick={()=>askKira('How much is Kira?')}>Ask Kira about plans</button>
  </aside></div>
 </div></section>
}
export function HelpButton(){return <button className="go-link" onClick={()=>askKira()}><span>Ask Kira</span></button>}
