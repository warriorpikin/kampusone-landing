import Link from 'next/link';
import {longDate,type Article} from '@/lib/website';
/** One story in a list. The first one is shown large, with its picture. */
export function ArticleRow({article:a,lead=false}:{article:Article;lead?:boolean}){
 return <article className={['k-story',lead?'k-story-lead':'',a.cover_url?'':'k-story-plain'].filter(Boolean).join(' ')}><Link href={'/blog/'+a.slug}>
  {a.cover_url?<span className="k-story-cover"><img src={a.cover_url} alt={a.cover_alt||''} loading={lead?'eager':'lazy'} decoding="async"/>{a.has_video?<i>Video</i>:null}</span>:null}
  <span className="k-story-text"><strong>{a.title}</strong>{a.excerpt?<span>{a.excerpt}</span>:null}<small>{[a.category,longDate(a.published_at),a.reading_minutes?a.reading_minutes+' min read':''].filter(Boolean).join(', ')}</small></span>
 </Link></article>;
}
