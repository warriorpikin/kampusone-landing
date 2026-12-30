import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const origin='http://127.0.0.1:'+Number(process.env.CAMPUS_PORT||3320);
const browser=await chromium.launch({executablePath:process.env.CAMPUS_CHROMIUM,args:['--no-sandbox','--enable-unsafe-swiftshader']});
try{
 for(const mobile of [false,true]){
  const page=await browser.newPage({hasTouch:mobile,isMobile:mobile,viewport:{width:mobile?390:820,height:mobile?844:640}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>new URL(r.request().url()).origin===origin&&!r.request().url().includes('/api/')?r.continue():r.abort());
  await page.addInitScript(fallback=>{
    if(fallback){
      const get=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(name,...args){return name==='webgl'?null:get.call(this,name,...args)};
    }else{
      const gl=WebGLRenderingContext.prototype, original=gl.uniform2f, uniform=gl.getUniformLocation;
      let pointer;
      gl.getUniformLocation=function(p,name){const u=uniform.call(this,p,name);if(name==='pointer')pointer=u;return u};
      gl.uniform2f=function(u,x,y){if(pointer&&u===pointer)window.lens=x;return original.call(this,u,x,y)};
    }
    window.cues=[];
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){window.cues.push(this.buffer.duration);return start.apply(this,args)};
  },mobile);
  await page.goto(origin,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(mobile=>mobile?document.querySelector('.day-glint')?.style.getPropertyValue('--lens-x'):window.lens!==undefined,mobile,{timeout:13000});
  const x=()=>page.evaluate(mobile=>mobile?parseFloat(document.querySelector('.day-glint').style.getPropertyValue('--lens-x'))/document.querySelector('.day-print').clientWidth:window.lens,mobile);
  if(!mobile){
    await page.mouse.move(120,240);await page.waitForFunction(()=>window.lens<.3,null,{timeout:4000});
    await page.mouse.move(770,210);await page.waitForFunction(()=>window.lens>.82,null,{timeout:4000});
  }else{
    const input=await page.context().newCDPSession(page);
    const touch=(type,x,y)=>input.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y}]:[]});
    await touch('touchStart',350,220);
    await touch('touchMove',40,230);await page.waitForTimeout(370);
    assert.ok(await x()<.24,'follows a left swipe');
    await touch('touchMove',370,226);await page.waitForTimeout(350);
    assert.ok(await x()>.84,'follows a right swipe');
    await touch('touchEnd');
    assert.equal(await page.evaluate(()=>scrollY),0);
    await page.waitForTimeout(1650);
    assert.ok(await x()<.82,'resumes independent motion');
    await touch('touchStart',215,450);await touch('touchMove',215,250);await touch('touchMove',215,200);await touch('touchEnd');
    await page.waitForTimeout(260);assert.ok(await page.evaluate(()=>scrollY)>20,'normal vertical scroll');
  }
  const jump=async f=>{
    await page.evaluate(f=>{const s=document.querySelector('#precious');scrollTo({top:scrollY+s.getBoundingClientRect().top+(s.offsetHeight-s.firstElementChild.offsetHeight)*f,behavior:'instant'})},f);
    await page.waitForTimeout(300);
  };
  await jump(.05);const toggle=page.getByRole('button',{name:'Story sound'});
  assert.equal(await toggle.getAttribute('aria-pressed'),'false');
  await toggle.click();
  await page.waitForFunction(()=>document.querySelector('[aria-label="Story sound"]').getAttribute("aria-pressed")==="true",null,{timeout:10000});
  await jump(.27);await jump(.43);await jump(.26);await jump(.5);
  assert.deepEqual(await page.evaluate(()=>window.cues.map(n=>Math.round(n*10))),[23,36]);
  await toggle.click();await jump(.02);await jump(.42);
  assert.equal(await page.evaluate(()=>window.cues.length),2);
  await jump(.99);
  assert.ok(await page.getByText('Get the full Precious experience.').isVisible());
  assert.equal(await page.locator('.arrival a').getAttribute('href'),'/download');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForTimeout(160);assert.equal(await toggle.isVisible(),false);
  assert.deepEqual(errors,[]);console.log(mobile?'CSS lens and touch':'WebGL and mouse','+ story cues passed');
  await page.close();
 }
}finally{await browser.close()}
