import type {Metadata} from 'next';
import Link from 'next/link';
import {Scene} from '@/components/scene';
import {site} from '@/lib/website';
import './team.css';
const description='The people who build KampusOne: Gideon, Orobosa and Joshua.';
export const metadata:Metadata={title:'Team',description,alternates:{canonical:site+'/team'},openGraph:{url:site+'/team',title:'The KampusOne team',description,images:['/og.jpg']}};
const people=[['gideon','Gideon','Chief Executive Officer and founder',1200],['orobosa','Orobosa','Chief Marketing Officer and co-founder',1500],['joshua','Joshua','Chief Operating Officer and co-founder',1500]] as const;
export default function Team(){return <><Scene place="theatre" hour="noon"><h1>Close to the campus, close to the problem.</h1><p>KampusOne is built by a small team with firsthand student experience.</p></Scene>
 <section className="t-people"><div className="k-wrap">{people.map(([file,name,role,height])=><figure key={file}>
  <span><img src={`/assets/images/team/${file}-kampusone-team-1200.webp`} srcSet={`/assets/images/team/${file}-kampusone-team-640.webp 640w, /assets/images/team/${file}-kampusone-team-1200.webp 1200w`} sizes="(max-width: 760px) calc(100vw - 44px), 33vw" width="1200" height={height} alt={`${name}, ${role} of KampusOne`} loading="lazy" decoding="async"/></span><figcaption><strong>{name}</strong>{role}</figcaption></figure>)}</div></section>
 <section className="t-end"><div className="k-wrap"><h2>What is hard about your campus?</h2><p>Tell us. That is where the next feature comes from.</p><div className="k-actions"><Link className="k-button" href="/contact">Talk to us</Link><Link className="k-button k-button-outline" href="/about">Why we build it</Link></div></div></section></>;}
