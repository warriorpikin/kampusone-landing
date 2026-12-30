// Run with Playwright against a local production build. Uses public pages only.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const origin='http://127.0.0.1:'+Number(process.env.CAMPUS_PORT||3320);
const browser=await chromium.launch({executablePath:process.env.CAMPUS_CHROMIUM,args:['--no-sandbox']});
const errors=[];
try{
 const page=await browser.newPage();
 page.on('pageerror',err=>errors.push(err.message));
 await page.route('**/*',route=>{
  const url=new URL(route.request().url());
  if(url.pathname.includes('/v1/'))return route.fulfill({status:401,json:{}});
  return url.origin===origin?route.continue():route.abort();
 });
 const load=async path=>{
  const response=await page.goto(origin+path,{waitUntil:'domcontentloaded',timeout:50000});
  assert.ok(response.ok(),path+' '+response.status());
  await page.evaluate(()=>document.fonts.ready);
 };
 const screenshot=async tag=>{
   if(process.env.CAMPUS_SHOTS)await page.screenshot({path:process.env.CAMPUS_SHOTS+'/'+tag+'.jpg',quality:86});
 };
 const size=async(width,height)=>{
  await page.setViewportSize({width,height});
  await page.waitForTimeout(90);
  const w=await page.evaluate(()=>document.documentElement.scrollWidth);
  assert.ok(w<=width,'overflow at '+page.url()+' '+w+' / '+width);
 };
 const button=name=>page.getByRole('button',{name,exact:true});
 await load('/');
 await page.waitForTimeout(500);
 await button('Pause day').click();
 for(const [w,h] of [[390,844],[320,640],[834,1112],[1440,900],[3440,1440],[1024,700],[1280,720]]){
   await size(w,h);await screenshot('day'+w);
   const [logo,heading,offers,art]=await Promise.all(['.brand-tab','h1','.day-offer','.day-art'].map(s=>page.locator(s).boundingBox()));
   assert.ok(heading.y>=logo.y+logo.height+9,'header overlaps at '+w+': '+JSON.stringify({logo,heading}));
   if(w<901)assert.ok(art.y+art.height<=offers.y+12,'object overlaps offers at '+w);
 }
 await button('Next activity').click();
 assert.match(await page.locator('.day-readout').innerText(),/map/);
 await button('Previous activity').click();
 assert.match(await page.locator('.day-readout').innerText(),/reminder/);
 await button('Open menu').click();
 await page.getByRole('dialog',{name:'Site menu'}).getByText('Pricing').click();
 await page.waitForTimeout(1200);
 assert.ok(page.url().endsWith('#pricing'));
 await page.locator('.shade-2.plan-option').click();
 assert.match(await page.locator('.plan-review').first().innerText(),/5,500/);
 await page.locator('#faq summary').first().click();
 assert.equal(await page.locator('#faq details[open]').count(),1);
 await button('Ask Kira').first().click();
 await page.getByRole('dialog',{name:'Kira support'}).waitFor();
 await page.keyboard.press('Escape');
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.waitForTimeout(150);
 assert.ok(await page.locator('.arrival').isVisible());
 console.log('Hero, menu, FAQ, plan selection, reduced motion and Kira passed');
 for(const path of ['/blog','/download','/contact','/about','/pricing','/faq','/privacy','/terms','/account-deletion','/agents','/signin','/signup','/team','/docs','/docs/calculator']){
  await load(path);
  for(const w of [390,320,834,1440,3440]){
   await size(w,w>900?900:844);
   if((w===390||w===1440)&&['/download','/contact','/about','/blog','/docs','/agents','/team','/signup'].includes(path))await screenshot(path.slice(1)+w);
  }
  assert.equal(await page.locator('h1').count(),1,path+' missing main heading');
  console.log(path,'passed');
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
