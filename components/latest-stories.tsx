import Link from 'next/link';
import type {Article} from '@/lib/website';
import {ArticleRow} from './article-row';
import s from './blog-layout.module.css';

export function LatestStories({list}:{list:Article[]}){
 const stories=list.filter(a=>!a.hide_from_search).slice(0,3);
 return <section id="blog" aria-labelledby="journal-title" className={s.latest} data-night-surface="">
  <div className="print-wrap">
   <div className={s.line}>
    <h2 id="journal-title" className={s.title}>Campus <em>stories</em></h2>
    <Link href="/blog" className={s.all}>Visit the blog</Link>
   </div>
   {stories.length?<div className={s.collection}>
    {stories.map(a=><ArticleRow key={a.id} article={a}/>)}
   </div>:null}
  </div>
 </section>;
}
