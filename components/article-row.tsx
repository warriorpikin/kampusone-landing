import Link from 'next/link';
import {longDate,type Article} from '@/lib/website';
import {storyCover} from './article-cover';
import {ArticleVisual} from './article-visual';
import s from './blog-layout.module.css';

export function Byline({article:a}:{article:Article}){
 const author=a.author_name.trim();
 const id=a.author_photo;
 const photo=id ? (['gideon','orobosa','joshua'].includes(id)
   ? '/assets/images/team/'+id+'-kampusone-team-640.webp'
   : '/api/v1/website/team/photo/'+encodeURIComponent(id))
   : /^(igiehon gideon aisosa|gideon igiehon aisosa)$/i.test(author)?'/assets/images/team/gideon-kampusone-team-640.webp':null;
 const team=!photo&&/kampusone/i.test(author);
 return <span className={s.byline}>
  {photo||team?<img loading="lazy" className={team?s.icon:s.portrait} width="34" height="34" alt="" src={photo||'/assets/brand/K1_symbol_white.svg'}/>:null}
  <span>{author?<strong>{author===author.toUpperCase()?author.toLowerCase().replace(/\b[a-z]/g,c=>c.toUpperCase()):author}</strong>:null}
   <span className={s.when}><time dateTime={a.published_at}>{longDate(a.published_at)}</time>{a.reading_minutes?<span>{a.reading_minutes} min read</span>:null}</span>
  </span>
 </span>;
}

type Props={article:Article;lead?:boolean;compact?:boolean;priority?:boolean;activeTopic?:string};
export function ArticleRow({article:a,lead=false,compact=false,priority=false,activeTopic}:Props){
 const cover=storyCover(a);
 const Heading=lead?'h2':'h3';
 return <article className={[s.item,lead?s.lead:compact?s.brief:s.card].join(' ')}>
  <Link href={'/blog/'+a.slug} aria-label={a.title}>
   <span className={s.photo}>
    <ArticleVisual {...cover} fallback={'/blog/cover/'+a.slug} priority={priority}/>
    {a.has_video?<span className={s.video}>Video</span>:null}
   </span>
   <div className={s.copy}>
    {!compact&&a.category&&a.category.toLowerCase()!==activeTopic?.toLowerCase()?<span className={s.category}>{a.category}</span>:null}
    <Heading>{a.title}</Heading>
    {a.excerpt&&!lead?<p>{a.excerpt}</p>:null}
    <Byline article={a}/>
   </div>
  </Link>
 </article>;
}
