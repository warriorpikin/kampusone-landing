import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {ArticleActions} from '@/components/article-actions';
import {ArticleRow} from '@/components/article-row';
import {headingsOf,plainText,RichText,VideoFrame,videoOf,videosOf} from '@/components/rich-text';
import {topicsOf} from '@/lib/topics';
import {article,coverOf,ld,longDate,site,topicPath,type Article} from '@/lib/website';
import '../blog.css';
type Props={params:Promise<{slug:string}>};
export const revalidate=60;
/** Each story is built the first time someone opens it and then kept for a minute at a time. */
export const generateStaticParams=async():Promise<{slug:string}[]>=>[];
const summary=(a:Article)=>a.seo_description||a.excerpt||plainText(a.body??'').slice(0,155);
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const a=(await article((await params).slug))?.article;if(!a)return {title:'Story not found',robots:{index:false}};
 const url=site+'/blog/'+a.slug,title=a.seo_title||a.title,description=summary(a),images=a.cover_url?[{url:a.cover_url,alt:a.cover_alt||a.title}]:[{url:'/kampusone-share.jpg',width:1200,height:630,alt:'KampusOne'}];
 return {title:{absolute:title.length>50?title:title+' | KampusOne'},description,alternates:{canonical:url},authors:[{name:a.author_name}],keywords:a.tags?.length?a.tags:undefined,category:a.category,openGraph:{type:'article',url,siteName:'KampusOne',locale:'en_NG',title,description,publishedTime:a.published_at,modifiedTime:a.updated_at??a.published_at,authors:[a.author_name],section:a.category,tags:a.tags,images},twitter:{card:'summary_large_image',title,description,images:images.map(i=>i.url)},...(a.hide_from_search?{robots:{index:false,follow:true}}:{})};
}
export default async function Story({params}:Props){
 const data=await article((await params).slug);if(!data)notFound();
 const a=data.article,url=site+'/blog/'+a.slug,body=a.body??'',lead=a.video_url?videoOf(a.video_url):null,parts=headingsOf(body).filter(h=>h.level===2),pictures=(a.cover_urls?.length?a.cover_urls:a.cover_url?[a.cover_url]:[]).filter(Boolean),more=pictures.slice(lead?0:1);
 const videos=[...(lead?[{title:a.title,video:lead}]:[]),...videosOf(body)],words=plainText(body).split(/\s+/).filter(Boolean).length,topics=topicsOf([a]);
 const structured={'@context':'https://schema.org','@graph':[
  {'@type':'BlogPosting','@id':url+'#story',headline:a.title.slice(0,110),description:summary(a),url,mainEntityOfPage:url,datePublished:a.published_at,dateModified:a.updated_at??a.published_at,inLanguage:'en-NG',wordCount:words,...(a.category?{articleSection:a.category}:{}),...(a.tags?.length?{keywords:a.tags.join(', ')}:{}),image:pictures.length?pictures:[site+'/kampusone-share.jpg'],author:{'@type':a.author_name.toLowerCase().includes('kampusone')?'Organization':'Person',name:a.author_name},publisher:{'@type':'Organization','@id':site+'/#organization',name:'KampusOne',url:site,logo:{'@type':'ImageObject',url:site+'/assets/brand/K1_symbol_terracotta.svg'}},isPartOf:{'@id':site+'/blog#blog'},...(videos.length?{video:videos.map((_,i)=>({'@id':url+'#video-'+(i+1)}))}:{})},
  {'@type':'BreadcrumbList',itemListElement:[['Home',site],['Blog',site+'/blog'],...(a.category?[[a.category,site+topicPath(a.category)]]:[]),[a.title,url]].map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))},
  ...videos.map(({title,video},i)=>({'@type':'VideoObject','@id':url+'#video-'+(i+1),name:title==='Video'?a.title:title,description:summary(a),uploadDate:a.published_at,thumbnailUrl:[video.poster??pictures[0]??site+'/kampusone-share.jpg'],...(video.kind==='file'?{contentUrl:video.src}:{embedUrl:video.src})})),
 ]};
 return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:ld(structured)}}/><article className="b-post"><i className="b-read" aria-hidden="true"/><div className="k-wrap">
  <header className="b-head"><ol className="b-path"><li><Link href="/blog">Blog</Link></li>{a.category?<li><Link href={topicPath(a.category)}>{a.category}</Link></li>:null}</ol><h1>{a.title}</h1>{a.excerpt?<p className="b-dek">{a.excerpt}</p>:null}
   <p className="b-by"><strong>{a.author_name}</strong><time dateTime={a.published_at}>{longDate(a.published_at)}</time>{a.reading_minutes?<span>{a.reading_minutes} min read</span>:null}</p></header>
  {lead?<div className="b-cover"><VideoFrame video={lead} title={a.title}/></div>:<div className="b-cover"><img src={coverOf(a)} alt={a.cover_url?a.cover_alt||a.title:''} fetchPriority="high" decoding="async"/></div>}
  <div className="b-grid">{parts.length>2?<nav className="b-toc" aria-label="In this story"><h2>In this story</h2><ol>{parts.map(h=><li key={h.id}><a href={'#'+h.id}>{h.text.replace(/[*_`]/g,'')}</a></li>)}</ol></nav>:null}
   <div className="rt"><RichText text={body}/>{more.length?<div className={more.length>1?`rt-gallery rt-gallery--${Math.min(more.length,4)}`:undefined}>{more.map((src,i)=><figure key={src}><img src={src} alt={`${a.title}, picture ${i+(lead?1:2)}`} loading="lazy" decoding="async"/></figure>)}</div>:null}</div>
   <footer className="b-end">{topics.length?<ul className="k-topics">{topics.map(t=><li key={t}><Link href={topicPath(t)}>{t}</Link></li>)}</ul>:null}<ArticleActions slug={a.slug} title={a.title} initialLikes={Number(a.likes)||0}/></footer>
  </div></div></article>
 {data.related?.length?<section className="b-more"><div className="k-wrap"><h2>Read next</h2>{data.related.map(r=><ArticleRow key={r.id} article={r}/>)}</div></section>:null}</>;
}
