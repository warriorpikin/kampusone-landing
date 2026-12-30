import type {Metadata} from 'next';
import Link from 'next/link';
import {Action} from '@/components/buttons';
import {HelpButton} from '@/components/plans';
import {site} from '@/lib/website';
const description='Ask Kira a question, get support from the KampusOne team or reach us about your campus.';
export const metadata:Metadata={title:'Contact',description,alternates:{canonical:site+'/contact'},openGraph:{url:site+'/contact',title:'Contact KampusOne',description,images:['/kampusone-share.jpg']}};
export default function Contact(){return <>
 <section className="inner-print contact-print" data-night-surface=""><div className="print-wrap">
 <div><span>Contact</span><h1>Talk to us.</h1><p>Find a screen with Kira or speak to someone on the team.</p>
 <div className="go-row"><HelpButton/><Action secondary href="https://wa.me/2348120611249">WhatsApp</Action></div></div>
 <div className="ink-phone" aria-hidden="true"/>
 </div></section>
 <div className="story-notes print-wrap">
  <section><h2>Need help?</h2><div><p>Tell us your school and what happened. For a payment, include the transaction reference. Never share your password or verification code.</p><Action href="mailto:support@kampusone.app?subject=Help%20with%20KampusOne">support@kampusone.app</Action></div></section>
  <section><h2>Bring us to your campus</h2><div><p>Tell us about your school, event or organisation and what you have in mind.</p><Action secondary href="mailto:support@kampusone.app?subject=Working%20with%20KampusOne">Send an email</Action></div></section>
  <section><h2>Follow along</h2><p className="end-social">{[['X','https://x.com/kampusOne_'],['Instagram','https://instagram.com/kampusone_'],['TikTok','https://www.tiktok.com/@kampus.one'],['LinkedIn','https://www.linkedin.com/company/kampus-one/'],['Facebook','https://www.facebook.com/share/1FwEjpWoHu/']].map(([name,href])=><Link key={name} href={href}>{name} ↗</Link>)}</p></section>
 </div></>}
