import {permanentRedirect} from 'next/navigation';
import {guides} from '@/lib/guides';

export default async function LegacyGuide({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params;
  const id=slug==='community'?'communities':slug==='maps'?'map':slug;
  permanentRedirect(guides.some(g=>g.slug===id)?'/docs/'+id:'/docs');
}
