import {picture} from '@/lib/pictures';
import {article} from '@/lib/website';
export const revalidate=86400;
/** Which drawing fits a story, from its own words. The first that matches wins. */
const scenes:[RegExp,string][]=[[/exam|test|cbt|past question/i,'exam'],[/timetable|calendar|plan|week|deadline|semester/i,'calendar'],[/result|gpa|grade|study|read|revis|note/i,'books'],[/admission|jamb|utme|fresher|post-utme/i,'admission'],[/graduat|convocation/i,'graduation'],[/food|cook|eat|buka|jollof/i,'food'],[/market|shop|sell|vendor|business/i,'market'],[/money|fee|bursary|scholarship|budget|saving/i,'money'],[/hostel|room|roommate|padi/i,'hostel'],[/map|direction|transport|keke|ride|rider/i,'transport'],[/safe|security|scam|password|privacy/i,'security'],[/health|clinic|sleep|stress/i,'health'],[/party|event|music|show|concert/i,'stage'],[/sport|football|match/i,'sport'],[/job|intern|career|siwes|\bcv\b/i,'work'],[/kira|app|update|feature|new in/i,'tech'],[/lectur|class|course/i,'lecture'],[/campus/i,'gate']];
export async function GET(_request:Request,{params}:{params:Promise<{slug:string}>}){
 const slug=(await params).slug,found=(await article(slug).catch(()=>null))?.article;
 if(!found)return new Response('Not found',{status:404});
 const words=[found.title,found.category,...(found.tags??[])].join(' ');
 return new Response(picture(scenes.find(([pattern])=>pattern.test(words))?.[1]??'news',slug,['clay','harmattan','sky','leaf'][slug.length%4]),{headers:{'Content-Type':'image/svg+xml; charset=utf-8','Cache-Control':'public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'"}});
}
