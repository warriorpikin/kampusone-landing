import {sharePhoto} from '@/components/article-cover';
import {guides} from '@/lib/guides';
import type {MetadataRoute} from 'next';
import {topicsOf} from '@/lib/topics';
import {articles,sameTopic,site,topicPath} from '@/lib/website';
export const revalidate=300;
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const list=(await articles().catch(()=>[])).filter(a=>!a.hide_from_search),newest=list[0]?new Date(list[0].published_at):undefined,when=(value?:string)=>value?new Date(value):undefined;
 const pages:MetadataRoute.Sitemap=[['',1],['/blog',.9],['/download',.9],['/agents',.7],['/about',.5],['/team',.4],['/contact',.4],['/docs',.95],['/pricing',.8],['/faq',.7],['/privacy',.2],['/terms',.2],['/account-deletion',.3]].map(([path,priority])=>({url:site+path,priority:Number(priority),...((path===''||path==='/blog')&&newest?{lastModified:newest}:{})}));
 const topics=topicsOf(list).filter(t=>{const slug=topicPath(t).split('/').at(-1)!;return list.filter(a=>[a.category,...(a.tags??[])].some(x=>x&&sameTopic(x,decodeURIComponent(slug)))).length>1;}).slice(0,60);
 return [...pages,...guides.map(g=>({url:site+'/docs/'+g.slug,priority:.7,...(g.image?{images:[site+g.image]}:{})})),...list.map(a=>({url:site+'/blog/'+a.slug,lastModified:when(a.updated_at??a.published_at),priority:.8,images:[sharePhoto(a).url.replace(/&/g,'&amp;')]})),...topics.map(t=>({url:site+topicPath(t),priority:.4}))];
}
