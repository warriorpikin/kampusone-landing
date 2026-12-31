import {Plans} from '@/components/plans';
import {FAQ} from '@/components/faq';
import '../home.css';
export const metadata={title:'Kira pricing and study plans',description:'Compare Kira Free, Standard and Pro. Check study benefits and the proposed personal Standard price. Your campus must activate new prices before they apply.',alternates:{canonical:'/pricing'}};
export default function PricingPage(){return <><Plans standalone/><FAQ/></>}
