import {Plans} from '@/components/plans';
import {FAQ} from '@/components/faq';
import '../home.css';
export const metadata={title:'Kira pricing and study plans',description:'Compare Kira Free, Standard and Pro. See what each study plan includes, current prices in Nigerian naira and which plans are available.',alternates:{canonical:'/pricing'}};
export default function PricingPage(){return <><Plans standalone/><FAQ/></>}
