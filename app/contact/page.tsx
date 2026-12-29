import type {Metadata} from 'next';
import {Rider} from '@/components/day/campus';
import {Support} from '@/components/day/moments';
import {Phone} from '@/components/day/phone';
import {Scene} from '@/components/scene';
import {Show} from '@/components/show';
import {site} from '@/lib/website';
import '../download/download.css';
const description='Talk to KampusOne by email or WhatsApp, or follow us.';
export const metadata:Metadata={title:'Contact',description,alternates:{canonical:site+'/contact'},openGraph:{url:site+'/contact',title:'Contact KampusOne',description,images:['/og.jpg']}};
const mail=(subject:string,body:string)=>`mailto:support@kampusone.app?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
export default function Contact(){return <><Scene place="shops" hour="noon" crossing={<Rider/>} beside={<Show><Phone time="13:04"><Support/></Phone></Show>}><h1>Talk to us</h1><p>Tell us your school and what you need.</p><div className="k-actions"><a className="k-button" href="https://wa.me/2348120611249" target="_blank" rel="noopener">Chat on WhatsApp</a><a className="k-button k-button-quiet" href={mail('Help with KampusOne','My school:\nWhat happened:\nMy username:\n')}>Send an email</a></div></Scene>
 <section className="g-list g-first"><div className="k-wrap">
  <article><h2>Need help?</h2><div><p>Orders, payments, your account or a wrong place on the map. For a payment, send the reference too. Never send a password or a code.</p><div className="k-actions"><a className="k-button k-button-outline" href={mail('Help with KampusOne','My school:\nWhat happened:\nMy username:\n')}>support@kampusone.app</a></div></div></article>
  <article><h2>Your school or brand</h2><div><p>Bring KampusOne to your campus, advertise, or list an event.</p><div className="k-actions"><a className="k-button k-button-outline" href={mail('Working with KampusOne','School or company:\nWhat I have in mind:\n')}>Write to us</a></div></div></article>
  <article><h2>Follow along</h2><div><p>{[['X','https://x.com/kampusOne_'],['Instagram','https://instagram.com/kampusone_'],['TikTok','https://www.tiktok.com/@kampus.one'],['LinkedIn','https://www.linkedin.com/company/kampus-one/'],['Facebook','https://www.facebook.com/share/1FwEjpWoHu/']].map(([name,href])=><a className="k-link c-social" key={name} href={href} target="_blank" rel="noopener">{name}</a>)}</p></div></article>
 </div></section></>;}
