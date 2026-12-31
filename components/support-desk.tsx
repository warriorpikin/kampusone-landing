'use client';

import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';
import type {Guide} from '@/lib/guides';
import {portalApi} from '@/lib/api';
import {usePortalAuth} from './auth-provider';
import s from './support-desk.module.css';

type Ticket={id:string;subject:string;status:string;body:string;reply?:string;messages?:{id:string;authorName:string;body:string;author:string}[]};
const root='/v1/account/support';
const category=(text:string)=>/suspens|suspend|bann?ed|removed|appeal|take.?down/i.test(text)?'APPEAL':/charge|payment|payout|withdraw|refund/i.test(text)?'PAYMENT':/order|delivery/i.test(text)?'ORDER':'ACCOUNT';
const unsafe=(text:string)=>/\b(password is|password:|otp|one.time (pass|code)|verification code is|my nin|secret key|api key)\b|\d{11,}/i.test(text);

export function SupportDesk({question,guide,close}:{question:string;guide?:Guide;close:()=>void}){
 const {user}=usePortalAuth();
 return <SupportSession key={user?.id??'guest'} signedIn={Boolean(user)} question={question} guide={guide} close={close}/>;
}

function SupportSession({signedIn,question,guide,close}:{signedIn:boolean;question:string;guide?:Guide;close:()=>void}){
 const kind=category(question);
 const [view,show]=useState<'start'|'new'|'tickets'|'thread'>('start');
 const [body,edit]=useState(unsafe(question)?'':question);
 const [tickets,list]=useState<Ticket[]>([]),[ticket,select]=useState<Ticket>(),[reply,write]=useState('');
 const [busy,wait]=useState(false),[failure,fail]=useState(''),[notice,notify]=useState('');
 const [extra,answer]=useState(''),[asked,setAsked]=useState(false);
 const id=useRef(''),aiId=useRef(''),lock=useRef(false);
 const anchor=useRef<HTMLDivElement>(null);
 const subject=kind==='APPEAL'?'Account or content appeal':unsafe(question)||question.trim().length<3?'Website support':question.trim().slice(0,120);
 const follow=()=>requestAnimationFrame(()=>anchor.current?.scrollIntoView({block:'nearest'}));
 const attempt=async(action:()=>Promise<void>)=>{
   if(lock.current)return;
   lock.current=true;wait(true);fail('');notify('');
   try{await action()}catch(e){fail(e instanceof Error?e.message:'Please check your connection and try again.')}
   finally{wait(false);lock.current=false;follow()}
 };
 const refresh=async()=>{const res=await portalApi<{requests:Ticket[]}>(root,{cache:'no-store'});list(res.requests);show('tickets')};
 const read=async(key:string)=>{
  const {request}=await portalApi<{request:Ticket}>(root+'/'+key,{cache:'no-store'});
  select(request);show('thread');
 };
 useEffect(()=>{
  if(!ticket||view!=='thread')return;
  let active=true;
  const timer=setInterval(()=>{
   if(document.hidden||lock.current)return;
   void portalApi<{request:Ticket}>(root+'/'+ticket.id,{cache:'no-store'}).then(data=>{if(active&&!lock.current)select(data.request)}).catch(()=>{});
  },30000);
  return ()=>{active=false;clearInterval(timer)};
 },[ticket,view]);
 async function send(){
   const text=(view==='thread'?reply:body).trim();
   if(unsafe(text)){fail('Remove passwords, codes and private numbers before sending.');return}
   const clientRequestId=id.current ||= crypto.randomUUID();
   if(view==='thread'&&ticket){
    const sent=await portalApi<{messageId:string}>(root+'/'+ticket.id+'/messages',{method:'POST',body:JSON.stringify({body:text,clientRequestId})});
    if(!sent.messageId)throw new Error('Could not confirm your reply. Please retry.');
    id.current='';write('');notify('Your reply was sent.');
    await read(ticket.id).catch(()=>notify('Reply sent. Refresh the conversation to see it.'));
   }else{
    const created=await portalApi<{id:string;status:string}>(root,{method:'POST',body:JSON.stringify({subject,category:kind,body:text,clientRequestId})});
    if(!created?.id)throw new Error('I could not confirm your ticket. Please retry.');
    id.current='';notify('Sent to KampusOne Support.');
    select({...created,subject,body:text});show('thread');
    await read(created.id).catch(()=>notify('Ticket sent. Open My tickets for updates.'));
   }
 }
 async function explain(){
   const idempotencyKey=aiId.current ||= crypto.randomUUID();
   const context=guide?[guide.title,guide.route,...guide.steps,guide.tip].join('\n'):'Use Help and support in the app or support@kampusone.app if a human needs to assist.';
   const prompt='Explain the following KampusOne help question in a short, practical answer using the supplied official guide. Explain which screen to open. Do not perform actions, assume account status, request a password, or claim a ticket has been created. If the guide does not answer the question, ask one clarifying question or recommend the support button.\nGuide:\n'+context+'\nQuestion:\n'+question;
   const result=await portalApi<{text?:string}>('/v1/ai',{method:'POST',body:JSON.stringify({idempotencyKey,prompt,mode:'explanation',consent:true}),signal:AbortSignal.timeout(55000)});
   if(!result.text)throw new Error('Kira could not answer. You can still ask a person.');
   answer(result.text);setAsked(true);
 }
 const back=()=>{fail('');notify('');show('start');id.current='';write('')};
 return <div className={s.desk} ref={anchor}>
  {extra&&<p className={s.result}>{extra}</p>}
  {view==='start'&&<>
   {signedIn&&question&&!asked&&!unsafe(question)&&<><button type="button" disabled={busy} onClick={()=>void attempt(explain)}>Explain with Kira AI</button><small>Uses one Kira request and saves it in your account.</small></>}
   {signedIn?<div className={s.actions}>
    <button type="button" disabled={busy} onClick={()=>{show('new');follow()}}>{kind==='APPEAL'?'Appeal to support':'Talk to a person'}</button>
    <button type="button" disabled={busy} onClick={()=>void attempt(refresh)}>My tickets</button>
   </div>:<div className={s.actions}>
    <Link href="/signin" onClick={close}>Sign in for support</Link>
    <a href={'mailto:support@kampusone.app?subject='+encodeURIComponent(kind==='APPEAL'?'Account appeal':'Help with KampusOne')}>Email a person</a>
   </div>}
  </>}
  {view!=='start'&&<button type="button" disabled={busy} onClick={back}>Back to Kira</button>}
  {view==='tickets'&&<>
   {tickets.length===0&&<p>You have no support requests.</p>}
   {tickets.map(item=><button type="button" className={s.ticket} key={item.id} disabled={busy} onClick={()=>{select(item);show('thread');follow()}}>{item.subject}<small>{item.status.toLowerCase().replaceAll('_',' ')}</small></button>)}
  </>}
  {view==='thread'&&ticket&&<>
    <b>{ticket.subject}</b>
    <small>Ticket {ticket.id.slice(0,8)} · {ticket.status.toLowerCase().replaceAll('_',' ')}</small>
    <div className={s.messages}>{ticket.messages?.length?ticket.messages.map(m=><p key={m.id}><b>{m.authorName}</b>{m.body}</p>):<><p>{ticket.body}</p>{ticket.reply&&<p>{ticket.reply}</p>}</>}</div>
    <button type="button" disabled={busy} onClick={()=>void attempt(()=>read(ticket.id))}>Check replies</button>
  </>}
  {(view==='new'||(view==='thread'&&ticket?.status!=='RESOLVED'))&&<form onSubmit={event=>{event.preventDefault();void attempt(send)}}>
   <label>{view==='thread'?'Reply to support':kind==='APPEAL'?'Which account or post was affected? Include its username or ID and what happened.':'What should the support team know?'}
    <textarea value={view==='thread'?reply:body} rows={4} maxLength={4000} required minLength={view==='thread'?1:5} disabled={busy}
     onChange={e=>{id.current='';(view==='thread'?write:edit)(e.target.value)}}/>
   </label>
   <small>Only this message goes to the team. Omit passwords, bank details, NIN and verification codes.</small>
   <button disabled={busy} type="submit">{view==='thread'?'Send reply':'Send ticket'}</button>
  </form>}
  {busy&&<small role="status">Working…</small>}
  {notice&&<small role="status">{notice}</small>}
  {failure&&<p role="alert">{failure}</p>}
 </div>
}
