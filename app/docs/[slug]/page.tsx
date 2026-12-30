import type {Metadata} from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {guides} from '@/lib/guides';
import {site} from '@/lib/website';
import {Arrow} from '@/components/buttons';
import {AskGuide} from '../ask-guide';
import s from '../docs.module.css';

type Props={params:Promise<{slug:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return guides.map(({slug})=>({slug}))}
async function resolve({params}:Props){
  const {slug}=await params;
  return guides.find(g=>g.slug===slug)??notFound();
}
const actions:Record<string,[string,string]>={
  download:['Get the app','/download'],account:['Create account','/signup'],
  'sign-in':['Sign in','/signin'],password:['Sign in','/signin'],agents:['Apply as an agent','/agents'],
  subscription:['Explore plans','/pricing'],support:['Contact us','/contact'],
  'account-deletion':['Deletion information','/account-deletion']
};
export async function generateMetadata(props:Props):Promise<Metadata>{
  const g=await resolve(props);
  const url=site+'/docs/'+g.slug,title=g.title+' | Docs',description=g.intro;
  return {title,description,alternates:{canonical:url},openGraph:{
    type:'article',url,title:g.title+' | KampusOne Docs',description,
    images:[{url:'/kampusone-share.jpg',width:1200,height:630,alt:'KampusOne'},...(g.image?[{url:g.image,width:g.imageWidth,height:g.imageHeight,alt:g.alt}]:[])],
  }};
}
export default async function Article(props:Props){
  const g=await resolve(props);
  const group=[...new Set(guides.map(x=>x.group))].indexOf(g.group)+1;
  const url=site+'/docs/'+g.slug;
  const data={'@context':'https://schema.org','@graph':[
    {'@type':'HowTo',name:g.title,description:g.intro,url,
      ...(g.image?{image:{'@type':'ImageObject',contentUrl:site+g.image,caption:g.alt,width:g.imageWidth,height:g.imageHeight}}:{}),
      step:g.steps.map((text,i)=>({'@type':'HowToStep',position:i+1,text,url:url+'#step-'+(i+1)}))},
    {'@type':'BreadcrumbList',itemListElement:[
      {'@type':'ListItem',position:1,name:'Docs',item:site+'/docs'},
      {'@type':'ListItem',position:2,name:g.title,item:url}]}
  ]};
  const [action,href]=actions[g.slug]??['Open KampusOne','https://mobile.kampusone.app'];
  const related=guides.filter(other=>other.group===g.group&&other.slug!==g.slug).slice(0,3);
  return <div className={s.docs}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,'\\u003c')}}/>
    <article className={s.sheet}>
      <nav aria-label="Breadcrumb" className={s.crumb}>
        <Link href="/docs"><Arrow back/>Docs</Link><span>/</span><Link href={'/docs#topic-'+group}>{g.group}</Link>
      </nav>
      <div className={s.heading}>
        <h1>{g.title}</h1>
        <p>{g.intro}</p>
      </div>
      <div className={s.article}>
        <div>
          <div className={s.path}>{g.route.split(' / ').map((part,i)=><span key={i}>{part}</span>)}</div>
          {g.image&&<a className={s.jump} href="#example-screen">See the screen ↓</a>}
          <ol>{g.steps.map((step,i)=><li key={step} id={'step-'+(i+1)}>{step}</li>)}</ol>
          <p className={s.tip}>{g.tip}</p>
          <div className={s.actions}><Link href={href}>{action} <Arrow/></Link><AskGuide/></div>
        </div>
        {g.image&&<figure id="example-screen" className={s.screen}>
          <a href={g.image} target="_blank" rel="noreferrer" title="Open full screenshot">
            <Image src={g.image} alt={g.alt??g.title} width={g.imageWidth} height={g.imageHeight} loading="eager" unoptimized/>
          </a>
          <figcaption>{g.slug==='agents'?'Website':'App'} screen with example data. <a href={g.image} target="_blank" rel="noreferrer">Enlarge ↗</a></figcaption>
        </figure>}
      </div>
      <section className={s.related}><h2>Related guides</h2>
        {related.map(r=><Link className={s.entry} key={r.slug} href={'/docs/'+r.slug}>{r.title}<span aria-hidden="true">↗</span></Link>)}
      </section>
    </article>
  </div>;
}
