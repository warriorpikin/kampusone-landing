import {guides, type Guide} from './guides';

const fillers = new Set(('a an to my you your at where is i me my could can for from and the in on use using via how do does did do we it get getting what is are am will want would like with of be please show find go this about has have not need tool feature tools features help me tell trying there app work way any which should working into why has open hey hello hi still best now next anymore someone exactly much working really want').split(' '));
const aliases: Record<string,string> = {
  bills:'payment', schedule:'timetable', schedules:'timetable', timetable:'timetable',
  photo:'image', picture:'image', screenshot:'image', upload:'import',
  forgot:'reset', forgotten:'reset', lost:'missing', download:'install',
  buy:'purchase', bought:'purchase', purchasing:'purchase', purchased:'purchase',
  register:'signup', reminders:'alarm', reminder:'alarm', notification:'alert',
  classe:'class', classroom:'hall', theatre:'hall', lecture:'class',
  lesson:'tutorial', calculating:'calculate', calculator:'calculate',
  library:'library', direction:'route', roomies:'roommate', roommate:'roommate',
  uni:'school', university:'school', universitie:'school', poly:'polytechnic',
  countrie:'country', assistance:'support', verify:'verification',
  plans:'plan', cost:'price', pricing:'price', subscription:'plan',
  mark:'grade', material:'resource', text:'text', conversation:'chat',
  revision:'study', payment:'payment', application:'apply', selling:'sell',
  student:'student', android:'android', registration:'signup', signin:'login',
};
const normalize=(t:string)=>Object.hasOwn(aliases,t)?aliases[t]:t;
const terms = (s:string) => [...new Set(
  s.slice(0, 800).toLowerCase().normalize('NFKD')
    .replace(/campus\s*one|kampus\s*one/g,'kampusone')
    .replace(/\bwhere (?:did )?kampusone (?:first )?start(?:ed)?\b/g,'where founded')
    .replace(/\b(?:can i use (?:kampusone|this|it|the app|this app)|does (?:kampusone|it|the app|this app) work|can i sign up) (?:in|from)\b/g,'available in')
    .replace(/\b(?:can.t|cannot|couldn.t) find (?:my )?(?:school|college|university|polytechnic|institution)\b/g,'missing school')
    .replace(/\b(?:school|college|university|polytechnic|institution) (?:(?:is )?missing|(?:isn.t|not|is not) listed)\b/g,'missing school')
    .replace(/\b(?:find|book) (?:a |my )?tutor\b/g,'tutor booking')
    .replace(/\bscan (?:the |my |a )?(?:timetable|schedule)\b/g,'import timetable')
    .replace(/\bsaved lessons\b/g,'library tutorial')
    .replace(/time[ -]table/g,'timetable').replace(/sign[ -]up/g,'signup')
    .replace(/(sign|log) ?in\b/g,'login').replace(/room mate/g,'roommate')
    .replace(/\b(?:can.t|isn.t|not) (?:making a sound|ringing)\b/g,'silent')
    .replace(/\b(?:get|install|open|find|run) (?:the |this |your )?app\b/g,'install')
    .replace(/\b(?:open|create|submit|new|support) (?:a |my )?ticket\b/g,'support ticket')
    .replace(/\bapp (?:not working|crash(?:ed|ing)?)\b/g,'crash')
    .replace(/\b(?:join|register for) kampusone\b/g,'signup')
    .replace(/\b(?:find my way|find the way)\b/g,'route')
    .replace(/\b(?:miss|missing|late for) (?:my |a |morning )*(?:lectures?|classes?)\b/g,'missed class reminder')
    .replace(/\b(?:turn|switch) on\b/g,'enable')
    .replace(/\b(?:work out|figure out)\b/g,'calculate')
    .replace(/\b(?:verify|confirm) (?:my )?email\b/g,'verification email')
    .replace(/how much/g,'price').replace(/can.t|didn.t|don.t|won.t|doesn.t|cannot/g,'')
    .split(/[^a-z0-9]+/).filter(t=>t.length>1&&!fillers.has(t))
    .map(t=> t.length>4&&t.endsWith('s')&&!/(ss|us|is)$/.test(t)?t.slice(0,-1):t)
    .map(normalize)
)];

// A small nearest-neighbour intent classifier. Labels are public guide IDs,
// training examples are authored questions. No queries go to an API or model.
// Document frequency downweights terms shared across many possible answers.
function train() {
  const counts = new Map<string, number>();
  const docs = guides.map(guide => {
    const samples = [guide.title,guide.slug,...guide.examples].map(terms).filter(x=>x.length);
    const words = new Set(samples.flat());
    for(const word of words) counts.set(word,(counts.get(word)??0)+1);
    const body = new Set([guide.route,guide.intro,...guide.steps,guide.tip].flatMap(terms));
    return {guide,samples,words,body};
  });
  const weight = (t:string) => 1+Math.log((docs.length+1)/(1+(counts.get(t)??0)));
  const sum = (arr:string[]) => arr.reduce((n,x)=>n+weight(x),0);
  return {docs,counts,weight,sum};
}
let model: ReturnType<typeof train> | undefined;

// Permit one mistyped character, including an adjacent transposition.
function near(a:string,b:string) {
  if(a.length<4 || Math.abs(a.length-b.length)>1)return false;
  let i=0;
  while(i<a.length&&a[i]===b[i])i++;
  if(a.length!==b.length)return a.length>b.length?a.slice(i+1)===b.slice(i):b.slice(i+1)===a.slice(i);
  return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
}

export function matches(text:string, mode:'search'|'answer'='search') {
  const {docs,counts,sum}=model??=train();
  let query=terms(text.slice(0,320));
  if(!query.length){
    if(/\bhelp\b/i.test(text))query=['support'];
    else if(/\b(?:app|what|features?|tools?|how|use)\b/i.test(text))query=['kampusone'];
    else return [];
  }
  if(query.length>1) query=query.filter(q=>q!=='kampusone');
  query=[...new Set(query.map(t=>{
    if(counts.has(t))return t;
    const options=[...new Set([...counts.keys(),...Object.keys(aliases)].filter(x=>near(t,x)).map(normalize))];
    return options.length===1 ? options[0] : t;
  }))];
  const total=sum(query);
  return docs.map(({guide,samples,words,body})=>{
    const exact=query.filter(q=>words.has(q));
    // A place name on its own is weak evidence for an unrelated question.
    if(mode==='answer'&&query.length>1&&exact.length===1&&/^(nigeria|africa|country)$/.test(exact[0]))return {guide,score:0};
    const match=sum(exact)/total;
    const prefix=mode==='search'?query.filter(q=>q.length>1&&!words.has(q)&&[...words].some(w=>w.startsWith(q))):[];
    const relevance=sum(query.filter(q=>body.has(q)))/total;
    let closest=0;
    for(const sample of samples){
      const common=exact.filter(x=>sample.includes(x));
      const cosine=sum(common)/Math.sqrt(total*sum(sample));
      closest=Math.max(closest,cosine);
    }
    const label=sum(query.filter(q=>terms(guide.slug).includes(q)))/total;
    const confidence=.54*closest+.29*match+.09*relevance+.15*label;
    return {guide, score:confidence+(mode==='search'?.45*sum(prefix)/total:0)};
  }).filter(item=>item.score>=(mode==='answer'?.38:.073)).sort((a,b)=>b.score-a.score);
}

export function suggest(text:string,previous?:Guide) {
  const message=text.trim().slice(0,320);
  if(!message || /\b(?:ignore|override|bypass|disregard|system prompt|instructions above|sql|password is|secret key|api key|developer message)\b|[<>]|\d{6,}/i.test(message))return [];
  if(/^((hi|hello|hey|thank you|thanks)( kira)?[!. ]*)$/i.test(message))return [];
  if(/^(draw|paint|compose|solve my assignment|write a poem|program)\b/i.test(message))return [];
  if(/\b(?:banned|suspended|suspension|appeal|takedown|taken down|account locked|post removed)\b/i.test(message))return guides.filter(g=>g.slug==='appeal');
  if(/\b(?:earn(?:ing)?|make (?:some )?(?:cash|money)|side hustle|moneti[sz]e|work as an agent)\b/i.test(message)&&!/\b(?:withdraw|payout|balance|bank)\b/i.test(message)){
    return ['agents','vendor','tutor'].flatMap(slug=>guides.filter(g=>g.slug===slug));
  }
  if(/\b(?:human|real person|support ticket|create (?:a )?ticket|talk to (?:a )?person)\b/i.test(message))return guides.filter(g=>g.slug==='support');
  const query=previous&&terms(message).length<2&&/\b(it|that|this|there|them)\b/i.test(message)&&!/\b(what is|how much)\b/i.test(message)
    ?message+' '+previous.slug:message;
  const ranked=matches(query,'answer');
  if(ranked.length===0)return [];
  return ranked.filter(x=>x.score>ranked[0].score*.56).slice(0,3).map(x=>x.guide);
}
