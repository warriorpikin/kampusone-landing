import Link from 'next/link';
import {coverOf,longDate,type Article} from '@/lib/website';
/** One story in a list. The first one is shown large, with its picture. */
export function ArticleRow({article:a,lead=false}:{article:Article;lead?:boolean}){
 return <article className={lead?'k-story k-story-lead':'k-story'}><Link href={'/blog/'+a.slug}>
  <span className="k-story-cover"><img src={coverOf(a)} alt={a.cover_url?a.cover_alt||'':''} loading={lead?'eager':'lazy'} decoding="async"/>{a.has_video?<i>Video</i>:null}</span>
  <span className="k-story-text"><strong>{a.title}</strong>{a.excerpt?<span>{a.excerpt}</span>:null}<small>{[a.category,longDate(a.published_at),a.reading_minutes?a.reading_minutes+' min read':''].filter(Boolean).join(', ')}</small></span>
 </Link></article>;
}
