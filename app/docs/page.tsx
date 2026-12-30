import {shareCard} from '@/lib/brand';
import {studentAudience} from '@/lib/brand';
import type {Metadata} from 'next';
import {site} from '@/lib/website';
import {guides} from '@/lib/guides';
import {GuideDirectory} from './directory';

const title='Docs and student guides';
const description='Find your institution, set up your timetable, calculate your CGPA and study with Kira. Explore step-by-step guides to KampusOne and campus services.';
export const metadata:Metadata={
  title, description, alternates:{canonical:site+'/docs'},
  openGraph:{title:'KampusOne Docs',description,url:site+'/docs',images:[shareCard]},
};

export default function Docs(){
  const data={
    '@context':'https://schema.org','@type':'CollectionPage',
    name:'KampusOne Docs', description, audience:studentAudience, url:site+'/docs',
    mainEntity:{'@type':'ItemList',numberOfItems:guides.length,
      itemListElement:guides.map((g,i)=>({'@type':'ListItem',position:i+1,name:g.title,url:site+'/docs/'+g.slug}))}
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,'\\u003c')}}/>
    <GuideDirectory/>
  </>;
}
