'use client';
import {useState} from 'react';
import {Action} from './buttons';
import {askKira} from './header';

const plans=[
 {name:'Standard',amount:500,summary:'A personal plan for everyday study.',features:['Everything in Free','More imports, flashcards and audio lessons','Personal study space']},
 {name:'Free',amount:0,summary:'Start with the campus essentials.',features:['Timetable, alarms and maps','Two audio overviews every three days','Starter Kira access']},
 {name:'Pro',amount:12000,summary:'For longer, more detailed revision.',features:['Everything in Standard','Larger sources, deeper quizzes and podcasts','Longer study sessions']}
];
const naira=(n:number)=>'₦'+n.toLocaleString('en-NG');
export function Plans({standalone=false}:{standalone?:boolean}){
 const Title=standalone?'h1':'h2';
 const [index,choose]=useState(0);
 const plan=plans[index];
 return <section className="plan-sheet" id="pricing" aria-labelledby="plans-title"><div className="print-wrap">
  <p className="eyepoint">KampusOne pricing</p>
  <Title className="section-say" id="plans-title">Compare plans. <span>Start free.</span></Title>
  <div className="sheet-grid"><div className="plan-stack" role="radiogroup" aria-label="Kira plans">
   {plans.map((p,i)=><label key={p.name} className={'plan-option shade-'+i}>
     <input type="radio" name="kira-plan" value={p.name} checked={i===index} onChange={()=>choose(i)}/>
     <span className="plan-color ink-dots"><strong>{p.name}</strong><span>{p.summary}</span>
     <span className="plan-stamp">{i===0?'Proposed price':i===1?'Included':'Check price in app'}</span>
     <span className="plan-number">{naira(p.amount)}<small>{p.amount?' /month':''}</small></span>
     </span>
     <span className="plan-benefits">{p.features.map(b=><span key={b}>{b}</span>)}<i aria-hidden="true"/></span>
   </label>)}
  </div>
  <aside className="plan-review">
    <div aria-live="polite">
     <span>Your selection</span>
     <div className={'shade-'+index}><div className="plan-color ink-dots"><strong>{plan.name}</strong><span>{plan.summary}</span></div></div>
     <p>{index===0?'The proposed Standard price is ₦500 a month or ₦5,400 a year for one student. Your campus must activate this price before you can use it.':index===1?'Use the campus tools and get started with Kira at no charge.':'Review the current price and payment details in the app before subscribing.'}</p>
     <p>The proposed limits for creators, events and contributions are not active. Your current limits still apply.</p>
     <div className="review-total">{naira(plan.amount)} <small>{index===1?'to get started':index===0?'per month, proposed':'per month'}</small></div>
    </div>
    {index===1?<Action href="/download">Get started</Action>:<button type="button" disabled className="plan-inactive">Web checkout unavailable</button>}
    <button type="button" className="quiet-ask" onClick={()=>askKira('How much is Kira?')}>Ask Kira about plans</button>
  </aside></div>
 </div></section>
}
export function HelpButton(){return <button className="go-link" onClick={()=>askKira()}><span>Ask Kira</span></button>}
