import type {Metadata} from 'next';
import {site} from '@/lib/website';
import {guides} from '@/lib/guides';
import {GuideDirectory} from './directory';

const title='Docs and student guides';
const description='Find KampusOne answers with Kira. See how to import a timetable, calculate CGPA, find a lecture hall, order food, use Contribute and get support.';
export const metadata:Metadata={
  title, description, alternates:{canonical:site+'/docs'},
  openGraph:{title:'KampusOne Docs',description,url:site+'/docs',images:['/kampusone-share.jpg']},
};

export default function Docs(){
  const data={
    '@context':'https://schema.org','@type':'CollectionPage',
    name:'KampusOne Docs', description, url:site+'/docs',
    mainEntity:{'@type':'ItemList',numberOfItems:guides.length,
      itemListElement:guides.map((g,i)=>({'@type':'ListItem',position:i+1,name:g.title,url:site+'/docs/'+g.slug}))}
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,'\\u003c')}}/>
    <GuideDirectory/>
  </>;
}
