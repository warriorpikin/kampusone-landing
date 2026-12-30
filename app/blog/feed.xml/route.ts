import {blogDescription} from '@/lib/brand';
import {sharePhoto} from '@/components/article-cover';
import {articles,site} from '@/lib/website';
export const revalidate=300;
const safe=(text:string)=>text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[c]!);
/** For readers, search engines and anything that follows a feed. */
export async function GET(){
 const list=(await articles().catch(()=>[])).filter(a=>!a.hide_from_search).slice(0,50),day=(value:string)=>new Date(value).toUTCString();
 const items=list.map(a=>`<item><title>${safe(a.title)}</title><link>${site}/blog/${a.slug}</link><guid isPermaLink="true">${site}/blog/${a.slug}</guid><pubDate>${day(a.published_at)}</pubDate><dc:creator>${safe(a.author_name)}</dc:creator><description>${safe(a.excerpt)}</description>${[a.category,...(a.tags??[])].filter(Boolean).map(t=>`<category>${safe(t!)}</category>`).join('')}<media:content url="${safe(sharePhoto(a).url)}" medium="image"/></item>`).join('');
 return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:media="http://search.yahoo.com/mrss/"><channel><title>KampusOne blog</title><link>${site}/blog</link><description>${safe(blogDescription)}</description><language>en</language><atom:link href="${site}/blog/feed.xml" rel="self" type="application/rss+xml"/>${list[0]?`<lastBuildDate>${day(list[0].updated_at??list[0].published_at)}</lastBuildDate>`:''}${items}</channel></rss>`,{headers:{'Content-Type':'application/rss+xml; charset=utf-8','Cache-Control':'public, s-maxage=300, stale-while-revalidate=3600'}});
}
