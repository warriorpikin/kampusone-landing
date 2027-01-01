// Run against the local production build with Playwright. All requests stay local.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const origin='http://127.0.0.1:'+Number(process.env.CAMPUS_PORT||3320);
const browser=await chromium.launch({executablePath:process.env.CAMPUS_CHROMIUM,args:['--no-sandbox']});
const screens=[[320,640],[390,844],[834,1112],[1024,700],[1280,720],[1440,900],[3440,1440],[5120,1440]];
const errors=[];
try{
 const page=await browser.newPage({reducedMotion:'no-preference'});
 page.on('pageerror',err=>errors.push(err.message));
 await page.route('**/*',route=>{
  const url=new URL(route.request().url());
  if(url.pathname.includes('/v1/')){
    const options=route.request().method()==='OPTIONS';
    return route.fulfill({status:options?200:401,json:options?{}:{error:{code:'UNAUTHENTICATED'}},headers:{
      'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Credentials':'true',
      'Access-Control-Allow-Headers':'Authorization,Content-Type,X-Device-Label','Access-Control-Allow-Methods':'GET,POST,OPTIONS'
    }});
  }
  return url.origin===origin?route.continue():route.abort();
 });
 const load=async path=>{
  const response=await page.goto(origin+path,{waitUntil:'domcontentloaded',timeout:50000});
  assert.ok(response.ok(),path+' '+response.status());
  await page.evaluate(()=>document.fonts.ready);
 };
 const screenshot=async tag=>{
   if(process.env.CAMPUS_SHOTS)await page.screenshot({path:process.env.CAMPUS_SHOTS+'/'+tag+'.jpg',quality:86,caret:'initial'});
 };
 const size=async(width,height)=>{
  await page.setViewportSize({width,height});
  const w=await page.evaluate(()=>document.documentElement.scrollWidth);
  assert.ok(w<=width+1,'overflow at '+page.url()+' '+w+' / '+width);
 };
 const checkControls=async()=>{
  const arrows=await page.locator('a,button,summary').evaluateAll(items=>items
   .map(n=>n.innerText).filter(label=>/[←↑→↓↖↗↘↙]/.test(label)));
  assert.deepEqual(arrows,[],'arrow labels on '+page.url());
  assert.equal(await page.locator('.go-link svg,.go-link .arrow').count(),0);
 };
 const button=name=>page.getByRole('button',{name,exact:true});
 const hero=page.locator('.day-print');
 const rail=page.locator('.top-rail');
 const story=page.locator('#precious');
 const launcher=rail.getByRole('button',{name:'Ask Kira',exact:true});
 const line=page.locator('.slogan > span > span');
 // Jump to a fraction of the sticky scene, then wait for its own scroll handler.
 const jump=async(progress,property,minimum)=>{
  await story.evaluate((el,p)=>{
   const frame=el.querySelector('.drop-frame');
   const start=scrollY+el.getBoundingClientRect().top;
   scrollTo({top:start+(el.offsetHeight-frame.offsetHeight)*p,behavior:'instant'});
  },progress);
  await page.waitForFunction(([name,value])=>{
   const frame=document.querySelector('.drop-frame');
   return Number(frame.style.getPropertyValue(name))>=value;
  },[property,minimum],{timeout:6500});
 };

 await load('/');
 await page.waitForFunction(()=>document.querySelector('.day-print').style.getPropertyValue('--change')!=='');
 for(const selector of ['meta[name=description]','meta[property="og:description"]','meta[name="twitter:description"]']){
  assert.match(await page.locator(selector).getAttribute('content'),/tertiary institutions.+built for students everywhere/);
 }
 assert.match(await page.locator('meta[property="og:image"]').getAttribute('content'),/kampusone-share/);
 assert.match(await page.locator('#faq').textContent(),/polytechnics, colleges of education/);
 await checkControls();
 assert.equal(await page.locator('.top-rail').count(),1);
 assert.equal(await hero.locator('.day-art,.day-demo,.day-nav,.day-readout,.print-object,button').count(),0);
 assert.match(await hero.locator('.day-cost').innerText(),/₦500/);
 assert.equal(await hero.locator('a[href="/download"]').count(),1);
 assert.equal(await hero.locator('a[href="#pricing"]').count(),1);
 assert.deepEqual(await line.allTextContents(),['Already ready','For school']);
 assert.equal(await page.getByRole('heading',{level:1,name:'Already ready for school'}).count(),1);
 assert.match(await page.locator('.slogan').evaluate(el=>getComputedStyle(el).fontFamily),/Caveat/i);
 assert.equal(await rail.locator('.brand-tab').evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(0, 0, 0, 0)');
 assert.equal(await page.locator('.end-page .end-social a[aria-label] svg').count(),6);
 assert.equal(await page.locator('#faq .eyepoint').evaluate(el=>getComputedStyle(el,'::before').content),'none');
 assert.match(await hero.evaluate(el=>getComputedStyle(el).backgroundImage),/walkway\.webp/);
 // The CSS lens keeps the motion available on browsers without WebGL.
 assert.ok(await hero.evaluate(el=>Boolean(el.querySelector('canvas'))||el.querySelector('.day-glint').style.getPropertyValue('--lens-x')||
  getComputedStyle(el.querySelector('.day-glint'),'::before').animationName!=='none'));
 await story.locator('.stand img').evaluate(img=>img.decode());
 assert.equal(await story.locator('.escaping-ticket svg').count(),1);
 await page.locator('.skip-story').waitFor({state:'visible'});
 assert.equal(await story.getByRole('link',{name:'Skip story',exact:true}).getAttribute('href'),'#features');

 for(const [w,h] of screens){
   await size(w,h);
   const geometry=await page.evaluate(()=>{
     const rect=s=>document.querySelector(s).getBoundingClientRect();
     const range=document.createRange();
     range.selectNodeContents(document.querySelector('.slogan > span > span'));
     const label=range.getBoundingClientRect();
     const logo=rect('.brand-tab'),offer=rect('.day-offer'),slogan=rect('.slogan'),kira=rect('.kira-launch');
     return {
       hero:rect('.day-print').width,
       clear:label.right+4<kira.left||label.bottom<kira.top,
       fits:offer.top>logo.bottom&&offer.bottom<=slogan.top+1&&slogan.bottom<=innerHeight+1,
       left:offer.left<innerWidth/2,
       bottomRight:kira.right<=innerWidth&&kira.left>innerWidth/2&&kira.bottom<=innerHeight&&kira.top>innerHeight/2,
     };
   });
   assert.ok(geometry.hero>=w-1&&geometry.clear&&geometry.fits&&geometry.left&&geometry.bottomRight,
    'hero layout at '+w+': '+JSON.stringify(geometry));
   await screenshot('day'+w);
 }
 for(const [w,h] of [[390,844],[1440,900]]){
   await size(w,h);
   await hero.evaluate(el=>scrollTo({top:el.offsetHeight*.31,behavior:'instant'}));
   await page.waitForFunction(()=>Number(document.querySelector('.day-print').style.getPropertyValue('--change'))>.99);
   const visibleLine=await line.nth(1).evaluate(el=>Math.abs(el.getBoundingClientRect().top-el.parentElement.getBoundingClientRect().top)<2);
   assert.ok(visibleLine,'second slogan line at '+w);
   await page.locator('.top-rail.in-story').waitFor();
   await jump(.16,'--fracture',.9);
   await page.locator('.top-rail.folded').waitFor();
   assert.equal(await rail.locator('.kira-launch').evaluate(el=>getComputedStyle(el).pointerEvents),'none');
   assert.equal(await rail.locator('.brand-letters').evaluate(el=>Number(getComputedStyle(el).opacity)),0);
   const hole=await story.locator('.crater').boundingBox();
   assert.ok(hole.width>0&&hole.y>h*.5&&hole.height<h*.35,'ground crack at '+w);
   await screenshot('crack'+w);
   await jump(.48,'--pose',.99);
   assert.ok(await story.locator('.falling').evaluate(el=>Number(getComputedStyle(el).opacity)>.9));
   assert.ok(await story.locator('.prop').count()>3);
   await screenshot('fall'+w);
   await jump(.99,'--reveal',.99);
   await story.locator('.arrival').waitFor();
   assert.ok(await story.locator('.skip-story').isHidden());
   await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
   await page.locator('.top-rail:not(.in-story):not(.folded)').waitFor();
 }
 await size(390,844);
 await launcher.click();
 const chat=page.getByRole('dialog',{name:'Kira support'});
 await chat.getByRole('log').waitFor();
 await chat.getByRole('button',{name:'Where is the calculator?'}).click();
 await chat.getByText('Use the scientific calculator',{exact:true}).waitFor();
 await chat.getByRole('img').first().evaluate(img=>img.decode());
 await screenshot('kira390');
 await page.keyboard.press('Escape');
 await chat.waitFor({state:'hidden'});
 await button('Open menu').click();
 await page.getByRole('dialog',{name:'Site menu'}).getByRole('link',{name:'Pricing'}).click();
 await page.waitForURL('**/#pricing');
 const review=page.locator('.plan-review').first();
 assert.match(await hero.locator('.day-from').innerText(),/^KampusOne Standard$/);
 assert.match(await review.innerText(),/₦500 a month or ₦5,400 a year/);
 assert.match(await review.innerText(),/activate this price/);
 assert.ok(!(await review.innerText()).includes('Web checkout unavailable'));
 assert.equal(await review.getByRole('link',{name:'Check my campus plan'}).getAttribute('href'),'https://mobile.kampusone.app/ai-subscription');
 await page.locator('.shade-2.plan-option').click();
 assert.match(await review.innerText(),/₦6,000/);
 assert.equal(await review.getByRole('link',{name:'Review Pro in KampusOne'}).getAttribute('href'),'https://mobile.kampusone.app/ai-subscription');
 assert.equal(await review.locator('a[href*="ai-subscription"]').count(),1);
 await page.locator('.shade-1.plan-option').click();
 assert.equal(await review.getByRole('link',{name:'Get started'}).getAttribute('href'),'/download');
 await page.locator('#faq summary').first().click();
 assert.equal(await page.locator('#faq details[open]').count(),1);

 await page.emulateMedia({reducedMotion:'reduce'});
 await load('/');
 for(const [w,h] of screens){
  await size(w,h);
  assert.equal(await hero.locator('canvas:visible').count(),0);
  assert.ok(await line.evaluateAll(lines=>lines.every(el=>getComputedStyle(el).transform==='none')));
  assert.equal(await story.locator('.drop-frame').evaluate(el=>getComputedStyle(el).position),'relative');
  assert.ok(await story.locator('.arrival').evaluate(el=>getComputedStyle(el).visibility==='visible'&&Number(getComputedStyle(el).opacity)>.99));
  assert.ok(await story.locator('.skip-story').isHidden());
 }
 console.log('Campus lens, slogan, ground opening, Kira, logo, menu, FAQ, plans and reduced motion passed');
 for(const path of ['/blog','/download','/contact','/about','/pricing','/faq','/privacy','/terms','/account-deletion','/agents','/signin','/signup','/team','/docs','/docs/calculator']){
  await load(path);
  await page.locator('h1').first().waitFor({state:'attached'});
  if(path==='/agents')await page.getByRole('group',{name:'Choose how to work on campus'}).waitFor();
  for(const [w,h] of screens){
   await size(w,h);
   if((w===390||w===1440)&&['/download','/contact','/about','/blog','/docs','/agents','/team','/signup'].includes(path))await screenshot(path.slice(1)+w);
  }
  await checkControls();
  assert.equal(await page.locator('h1').count(),1,path+' missing main heading');
  assert.equal(await page.locator('header.top-rail').count(),1,path+' duplicate main header');
  console.log(path,'passed');
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
