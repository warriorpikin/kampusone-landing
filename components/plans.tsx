'use client';
import {useState} from 'react';
import {Action,Arrow} from './buttons';
import {askKira} from './header';

const plans=[
 {name:'Squad',amount:500,summary:'Get started with ₦500 per student.',features:['Four separate accounts','Flashcards and audio lessons','Standard study tools with lower limits'],pending:true},
 {name:'Free',amount:0,summary:'Start with the campus essentials.',features:['Timetable, alarms and maps','Kira chat and practice quizzes','Two audio overviews every three days']},
 {name:'Standard',amount:5500,summary:'For regular study sessions with Kira.',features:['Everything in Free','More document imports and study sessions','Flashcards and audio from your notes']},
 {name:'Pro',amount:12000,summary:'For longer, more detailed revision.',features:['Everything in Standard','Larger sources and longer chats','Detailed quizzes and two voice podcasts']},
 {name:'Premium',amount:19000,summary:'More space for research across courses.',features:['Everything in Pro','Higher audio and video limits','Research across notebooks'],pending:true}
];
const naira=(n:number)=>'₦'+n.toLocaleString('en-NG');
export function Plans({standalone=false}:{standalone?:boolean}){
 const Title=standalone?'h1':'h2';
 const [index,choose]=useState(0);
 const plan=plans[index];
 return <section className="plan-sheet" id="pricing" aria-labelledby="plans-title"><div className="print-wrap">
  <p className="eyepoint">Kira pricing</p>
  <Title className="section-say" id="plans-title">Choose your plan. <span>Start free.</span></Title>
  <div className="sheet-grid"><div className="plan-stack" role="radiogroup" aria-label="Kira plans">
   {plans.map((p,i)=><label key={p.name} className={'plan-option shade-'+i}>
     <input type="radio" name="kira-plan" value={p.name} checked={i===index} onChange={()=>choose(i)}/>
     <span className="plan-color ink-dots"><strong>{p.name}</strong><span>{p.summary}</span>
     <span className="plan-stamp">{i===0?'75% off per student':p.pending?'Coming soon':i===1?'Included':''}</span>
     <span className="plan-number">{i===0?<s>₦2,000</s>:null} {naira(p.amount)}<small>{i===0?' /student':p.amount?' /month':''}</small></span>
     </span>
     <span className="plan-benefits">{p.features.map(b=><span key={b}>{b}</span>)}{p.pending?<em>Checkout coming soon</em>:null}<i aria-hidden="true"/></span>
   </label>)}
  </div>
  <aside className="plan-review">
    <div aria-live="polite">
     <span>Your selection</span>
     <div className={'shade-'+index}><div className="plan-color ink-dots"><strong>Kira {plan.name}</strong><span>{plan.summary}</span></div></div>
     <p>{index===0?'When Squad opens, you and three friends can each start at ₦500 a month. That’s 75% off the regular ₦2,000 per student.':plan.pending?'This plan is coming soon. You can start with Free today.':index===1?'Use the campus tools and get started with Kira at no charge.':'Review the current price and payment details in the app before subscribing.'}</p>
     <div className="review-total">{naira(plan.amount)} <small>{index===0?'per student each month':index===1?'to get started':'per month'}</small></div>
    </div>
    <Action href={index===1||plan.pending?'/download':'https://mobile.kampusone.app/ai-subscription'}>{plan.pending?'Get the free app':index===1?'Get started':'Open in KampusOne'}</Action>
    <button type="button" className="quiet-ask" onClick={()=>askKira('How much is Kira?')}>Ask Kira about plans ↗</button>
  </aside></div>
 </div></section>
}
export function HelpButton(){return <button className="go-link" onClick={()=>askKira()}><span><Arrow/></span><span>Ask Kira</span></button>}
