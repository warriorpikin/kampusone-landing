'use client';
import Link from 'next/link';
import {useState} from 'react';
import {topicsOf} from '@/lib/topics';
import {topicPath,type Article} from '@/lib/website';
import {ArticleRow} from './article-row';
import s from './blog-layout.module.css';

function Channels(){
 return <div className={s.channels}>
  <a aria-label="KampusOne on X" title="KampusOne on X" href="https://x.com/kampusOne_" target="_blank" rel="noopener noreferrer">
   <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9 2H22l-7.8 8.9L23.3 22h-7.1l-5.6-6.9L4.5 22H1.3l7.9-9L.6 2h7.3l5.1 6.3L18.9 2Zm-1.1 18h1.8L6.9 3.8h-2L17.8 20Z"/></svg>
  </a>
  <a aria-label="KampusOne on LinkedIn" title="KampusOne on LinkedIn" href="https://www.linkedin.com/company/kampus-one/" target="_blank" rel="noopener noreferrer">
   <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="4.6" cy="4.4" r="2.25"/><path d="M2.6 8h4v13.5h-4zM10 8h3.8v1.9Q15 7.6 18 7.6q4.2 0 4.2 5.7v8.2h-4v-7.6q0-2.8-2-2.8-2.2 0-2.2 2.8v7.6h-4z"/></svg>
  </a>
 </div>;
}

export function BlogBrowser({articles,problem='',topic='',topics=topicsOf(articles)}:{
 articles:Article[];problem?:string;topic?:string;topics?:string[];
}){
 const [text,search]=useState('');
 const query=text.toLowerCase().trim();
 const words=query.split(/\s+/);
 const list=query?articles.filter(a=>{
  const source=[a.title,a.excerpt,a.author_name,a.category,...(a.tags??[])].join(' ').toLowerCase();
  return words.every(word=>source.includes(word));
 }):articles;
 const [first,...rest]=list;
 const side=rest.slice(0,3);
 const archive=query?list:rest.slice(side.length);
 const showTopics=topics.length>1;
 return <section className={s.journal}>
  <div className={s.container}>
   <header className={s.mast}>
    <div>
     {topic?<Link className={s.back} href="/blog">KampusOne blog</Link>:null}
     <h1 className={s.title}>{topic||<>KampusOne <em>blog</em></>}</h1>
     {!topic?<p>Stories from campus and the people building KampusOne.</p>:null}
    </div>
    <Channels/>
   </header>
   {articles.length?<div className={s.filters}>
    {showTopics?<nav className={s.topics} aria-label="Story topics">
      <Link href="/blog" aria-current={!topic?'page':undefined}>All stories</Link>
      {topics.map(t=><Link href={topicPath(t)} key={t} aria-current={topic===t?'page':undefined}>{t}</Link>)}
    </nav>:null}
    <label className={s.search}>
     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/></svg>
     <input type="search" aria-label="Search stories" placeholder="Search stories" value={text} onChange={e=>search(e.target.value)} maxLength={120}/>
    </label>
   </div>:null}
   {first&&!query?<div className={s.stage}>
    <ArticleRow article={first} activeTopic={topic} lead priority/>
    {side.length?<section aria-label="Recent posts" className={s.side}>
     <h2>{!topic&&!showTopics&&topics[0]?<Link href={topicPath(topics[0])}>More on <em>{topics[0].toLowerCase()}</em></Link>:<>More to <em>read</em></>}</h2>
     {side.map(a=><ArticleRow key={a.id} article={a} compact/>)}
    </section>:null}
   </div>:null}
   {query||archive.length?<div className={s.results}>
    <h2 aria-live="polite">{query?list.length?list.length===1?'One match':list.length+' matches':'No matching stories':'Earlier stories'}</h2>
    {query?<button type="button" onClick={()=>search('')}>Clear search</button>:null}
   </div>:null}
   {archive.length?<div className={s.collection}>{archive.map(a=><ArticleRow key={a.id} article={a} activeTopic={topic}/>)}</div>:null}
   {!articles.length?<div className={s.empty}>
    <p role={problem?'alert':undefined}>{problem||'Our first story is on its way.'}</p>
    {problem?<button type="button" onClick={()=>window.location.reload()}>Try again</button>:null}
   </div>:null}
  </div>
 </section>;
}
