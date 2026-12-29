import type {Metadata} from 'next';
import Link from 'next/link';
import {ArticleRow} from '@/components/article-row';
import {Scene} from '@/components/scene';
import {topicsOf} from '@/lib/topics';
import {articles,ld,site,topicPath,type Article} from '@/lib/website';
import './blog.css';
const description='Study tips, campus stories and what is new in KampusOne, written for students in Nigerian universities.';
export const revalidate=60;
export const metadata:Metadata={title:'Blog',description,alternates:{canonical:site+'/blog',types:{'application/rss+xml':[{url:'/blog/feed.xml',title:'KampusOne blog'}]}},openGraph:{type:'website',url:site+'/blog',title:'KampusOne blog',description,images:['/og.jpg']}};
export default async function Blog(){
 let list:Article[]=[],problem='';
 try{list=(await articles()).filter(a=>!a.hide_from_search);}catch(e){problem=e instanceof Error?e.message:'The stories could not load.';}
 const topics=topicsOf(list).slice(0,10);
 return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:ld({'@context':'https://schema.org','@type':'Blog','@id':site+'/blog#blog',name:'KampusOne blog',description,url:site+'/blog',inLanguage:'en-NG',publisher:{'@id':site+'/#organization','@type':'Organization',name:'KampusOne',url:site},blogPost:list.slice(0,20).map(a=>({'@type':'BlogPosting',headline:a.title,url:site+'/blog/'+a.slug,datePublished:a.published_at,...(a.cover_url?{image:a.cover_url}:{})}))})}}/>
 <Scene place="centre" hour="gold"><h1>Stories for students</h1><p>Study tips, campus life and what is new in the app.</p></Scene>
 <section className="k-news b-list"><div className="k-wrap">{topics.length?<ul className="k-topics">{topics.map(t=><li key={t}><Link href={topicPath(t)}>{t}</Link></li>)}</ul>:null}{list.map((a,i)=><ArticleRow key={a.id} article={a} lead={i===0}/>)}{list.length?null:<p className="b-none" role={problem?'alert':undefined}>{problem||'The first story is being written. Come back soon.'}</p>}</div></section></>;
}
