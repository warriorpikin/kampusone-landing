import type {Metadata} from 'next';
import {site} from '@/lib/website';
import './team.css';
const description='The people who build KampusOne: Gideon, Orobosa and Joshua.';
export const metadata:Metadata={title:'Team',description,alternates:{canonical:site+'/team'},openGraph:{url:site+'/team',title:'The KampusOne team',description,images:['/og.jpg']}};
const people=[['gideon','Gideon','Chief Executive Officer and founder',1200],['orobosa','Orobosa','Chief Marketing Officer and co-founder',1500],['joshua','Joshua','Chief Operating Officer and co-founder',1500]] as const;
export default function Team(){return <><section className="k-open"><div className="k-wrap"><h1>Close to the campus, close to the problem.</h1><p>KampusOne is built by a small team with firsthand student experience.</p></div></section>
 <section className="t-people"><div className="k-wrap">{people.map(([file,name,role,height])=><figure key={file}>
  <img src={`/assets/images/team/${file}-kampusone-team-1200.webp`} srcSet={`/assets/images/team/${file}-kampusone-team-640.webp 640w, /assets/images/team/${file}-kampusone-team-1200.webp 1200w`} sizes="(max-width: 760px) calc(100vw - 44px), 33vw" width="1200" height={height} alt={`${name}, ${role} of KampusOne`} loading="lazy" decoding="async"/><figcaption><strong>{name}</strong>{role}</figcaption></figure>)}</div></section></>;}
