import {Plans} from '@/components/plans';
import {FAQ} from '@/components/faq';
import '../home.css';
export const metadata={title:'Kira pricing and study plans',description:'Compare Kira Free, Squad, Standard, Pro and Premium for students in Nigeria. Explore study features, monthly prices and checkout availability.',alternates:{canonical:'/pricing'}};
export default function PricingPage(){return <><Plans standalone/><FAQ/></>}
