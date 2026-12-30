'use client';
import Link from 'next/link';
import {useState} from 'react';
import {topicsOf} from '@/lib/topics';
import {topicPath,type Article} from '@/lib/website';
import {ArticleRow} from './article-row';
import {HelpButton} from './plans';

export function BlogBrowser({articles,problem}:{articles:Article[],problem:string}){
 const [text,search]=useState(''),[topic,setTopic]=useState('');
 const topics=topicsOf(articles);
 const list=articles.filter(a=>{
  const tags=[a.category,...(a.tags??[])].filter(Boolean).map(s=>s!.toLowerCase());
  if(topic&&!tags.includes(topic.toLowerCase()))return false;
  const words=[a.title,a.excerpt,a.author_name,...tags].join(' ').toLowerCase();
  return text.toLowerCase().trim().split(/\s+/).every(word=>words.includes(word));
 });
 return <section className="blog-print" data-night-surface="">
  <div className="print-wrap">
   <header><p>Blog</p><h1>Campus stories.<br/><span>From KampusOne.</span></h1>
    <p>Study tips, student life and what’s new in the app.</p>
   </header>
   <div className="story-search">
    <label><span>Search stories</span><input type="search" value={text} placeholder="Search stories" maxLength={120} onChange={e=>search(e.target.value)}/></label>
    {topics.length?<label><span>Topics</span><select value={topic} onChange={e=>setTopic(e.target.value)}><option value="">All topics ({articles.length})</option>{topics.map(t=><option key={t}>{t}</option>)}</select></label>:null}
    {topic?<Link href={topicPath(topic)}>Read all in {topic} ↗</Link>:null}
   </div>
   <div className="story-stack">
    <p aria-live="polite">{text||topic?list.length+' '+(list.length===1?'story':'stories'):'Latest stories'}</p>
    {list.map(a=><ArticleRow key={a.id} article={a}/>)}
    {!list.length?<p role={problem?'alert':undefined}>{problem||(!articles.length?'The first story is being written.':'No matches. Try another topic.')} {articles.length?<button onClick={()=>{search('');setTopic('')}}>Clear filters</button>:null}</p>:null}
   </div>
   <aside><p>Need a hand<br/><span>with the app?</span></p><HelpButton/><Link href="/docs">Explore Docs ↗</Link></aside>
  </div></section>
}
