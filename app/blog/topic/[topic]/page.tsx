import {shareCard} from '@/lib/brand';
import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {BlogBrowser} from '@/components/blog-browser';
import {topicsOf} from '@/lib/topics';
import {articles,ld,sameTopic,site,topicPath} from '@/lib/website';
type Props={params:Promise<{topic:string}>};
export const revalidate=60;
async function stories(params:Props['params']){
 const slug=(await params).topic.toLowerCase().trim().replace(/ +/g,'-'),all=(await articles()).filter(a=>!a.hide_from_search),topics=topicsOf(all),name=topics.find(t=>sameTopic(t,slug));
 return name?{name,topics,list:all.filter(a=>[a.category,...(a.tags??[])].some(t=>t&&sameTopic(t,slug)))}:null;
}
const title=(name:string)=>name[0]!.toUpperCase()+name.slice(1);
export async function generateMetadata({params}:Props):Promise<Metadata>{const found=await stories(params);if(!found)return {title:'Blog'};const url=site+topicPath(found.name),description=`KampusOne stories about ${found.name.toLowerCase()} for students everywhere.`;return {title:title(found.name),description,alternates:{canonical:url},openGraph:{type:'website',url,title:title(found.name)+' | KampusOne blog',description,images:[shareCard]},...(found.list.length<2?{robots:{index:false,follow:true}}:{})};}
export default async function Topic({params}:Props){
 const found=await stories(params);if(!found)notFound();
 return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:ld({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[['Home',site],['Blog',site+'/blog'],[title(found.name),site+topicPath(found.name)]].map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))})}}/>
 <BlogBrowser key={found.name} articles={found.list.map(a=>({...a,body:undefined}))} topics={found.topics} topic={found.name}/></>;
}
