import type {Metadata} from 'next';
import {BlogBrowser} from '@/components/blog-browser';
import {articles,ld,site,type Article} from '@/lib/website';
import './blog.css';
const description='Study tips, campus stories and what is new in KampusOne, written for students in Nigerian universities.';
export const revalidate=60;
export const metadata:Metadata={title:'Blog',description,alternates:{canonical:site+'/blog',types:{'application/rss+xml':[{url:'/blog/feed.xml',title:'KampusOne blog'}]}},openGraph:{type:'website',url:site+'/blog',title:'KampusOne blog',description,images:['/kampusone-share.jpg']}};
export default async function Blog(){
 let list:Article[]=[],problem='';
 try{list=(await articles()).filter(a=>!a.hide_from_search);}catch(e){problem=e instanceof Error?e.message:'The stories could not load.';}

 return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:ld({'@context':'https://schema.org','@type':'Blog','@id':site+'/blog#blog',name:'KampusOne blog',description,url:site+'/blog',inLanguage:'en-NG',publisher:{'@id':site+'/#organization','@type':'Organization',name:'KampusOne',url:site},blogPost:list.slice(0,20).map(a=>({'@type':'BlogPosting',headline:a.title,url:site+'/blog/'+a.slug,datePublished:a.published_at,...(a.cover_url?{image:a.cover_url}:{})}))})}}/>
 <BlogBrowser articles={list.map(a=>({...a,body:undefined}))} problem={problem}/></>;
}
