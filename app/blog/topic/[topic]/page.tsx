import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {ArticleRow} from '@/components/article-row';
import {topicsOf} from '@/lib/topics';
import {articles,ld,sameTopic,site,topicPath} from '@/lib/website';
import '../../blog.css';
type Props={params:Promise<{topic:string}>};
export const revalidate=60;
async function stories(params:Props['params']){
 const slug=decodeURIComponent((await params).topic).toLowerCase(),all=(await articles()).filter(a=>!a.hide_from_search),topics=topicsOf(all),name=topics.find(t=>sameTopic(t,slug));
 return name?{name,topics,list:all.filter(a=>[a.category,...(a.tags??[])].some(t=>t&&sameTopic(t,slug)))}:null;
}
const title=(name:string)=>name[0]!.toUpperCase()+name.slice(1);
export async function generateMetadata({params}:Props):Promise<Metadata>{const found=await stories(params);if(!found)return {title:'Blog'};const url=site+topicPath(found.name),description=`KampusOne stories about ${found.name.toLowerCase()} for students in Nigerian universities.`;return {title:title(found.name),description,alternates:{canonical:url},openGraph:{type:'website',url,title:title(found.name)+' | KampusOne blog',description,images:['/kampusone-share.jpg']},...(found.list.length<2?{robots:{index:false,follow:true}}:{})};}
export default async function Topic({params}:Props){
 const found=await stories(params);if(!found)notFound();
 return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:ld({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[['Home',site],['Blog',site+'/blog'],[title(found.name),site+topicPath(found.name)]].map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))})}}/>
 <section className="k-open"><div className="k-wrap"><h1>{title(found.name)}</h1><ul className="k-topics"><li><Link href="/blog">All stories</Link></li>{found.topics.slice(0,10).map(t=><li key={t}><Link href={topicPath(t)} aria-current={t===found.name?'page':undefined}>{t}</Link></li>)}</ul></div></section>
 <section className="k-news"><div className="k-wrap">{found.list.map((a,i)=><ArticleRow key={a.id} article={a} lead={i===0}/>)}</div></section></>;
}
