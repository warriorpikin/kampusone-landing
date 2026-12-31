// Local-only QA. Requests outside the local browser and mock API are blocked.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const origin='http://127.0.0.1:'+Number(process.env.DOCS_PORT||3000);
const browser=await chromium.launch({executablePath:process.env.DOCS_CHROMIUM,args:['--no-sandbox','--disable-gpu']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 page.setDefaultTimeout(9000);
 const ai=[],tickets=[],replies=[],errors=[],id='11111111-1111-4111-8111-111111111111';
 const session={accessToken:'test',refreshToken:'test',expiresIn:600,user:{id,email:'student@example.invalid',roles:['STUDENT'],operatorRoles:[],universityId:null}};
 const request={id,subject:'Account or content appeal',status:'OPEN',body:'Account unavailable',messages:[{id,body:'The appeal is under review.',authorName:'KampusOne Support'}]};
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',route=>{
   const req=route.request(),url=new URL(req.url()),path=url.pathname.replace(/^\/api\//,'/');
   if(url.origin===origin&&!path.startsWith('/v1/'))return route.continue();
   if(!['localhost','127.0.0.1'].includes(url.hostname))return route.abort();
   const headers={'access-control-allow-origin':origin,'access-control-allow-credentials':'true','access-control-allow-headers':req.headers()['access-control-request-headers']||'content-type, authorization','access-control-allow-methods':'POST, GET, OPTIONS'};
   const result=(json,status=200)=>route.fulfill({status,headers,json});
   if(req.method()==='OPTIONS')return route.fulfill({headers,status:200,body:''});
   if(path==='/v1/auth/refresh')return result(session);
   if(path==='/v1/ai'){ai.push(req.postDataJSON());return result({text:'Explain what happened in your appeal.'});}
   if(path==='/v1/account/support/'+id+'/messages'){replies.push(req.postDataJSON());return result({messageId:id},201);}
   if(path==='/v1/account/support/'+id)return result({request});
   if(path==='/v1/account/support'&&req.method()==='POST'){
     tickets.push(req.postDataJSON());
     if(tickets.length===1)return result({error:{message:'Temporary failure'}},503);
     return result({id,status:'OPEN'},201);
   }
   if(path==='/v1/account/support')return result({requests:[request]});
   return result({},404);
 });
 const dialog=page.getByRole('dialog',{name:'Kira support'}),click=name=>dialog.getByRole('button',{name,exact:true}).click();
 await page.goto(origin+'/docs',{waitUntil:'networkidle',timeout:35000});
 await page.getByRole('search').getByRole('button',{name:'Ask Kira'}).click();
 await dialog.getByRole('button',{name:'My tickets'}).waitFor();
 await dialog.getByRole('textbox').fill('My account got banned. How do I get help?');
 await click('Send question');
 await dialog.getByText('Appeal an account suspension or takedown',{exact:true}).waitFor();
 assert.equal(ai.length,0);
 await click('Explain with Kira AI');
 await dialog.getByText('Explain what happened in your appeal.').waitFor();
 assert.equal(ai.length,1);assert(ai[0].prompt.includes('Appeal an account suspension'));
 await click('Appeal to support');
 const details=dialog.getByLabel(/^Which account/);
 await details.fill('My NIN is 12345678901');
 await click('Send ticket');
 await dialog.getByText(/Remove passwords/).waitFor();
 assert.equal(tickets.length,0);
 await details.fill('I cannot sign into @test. Please check my account.');
 await click('Send ticket');
 await dialog.getByRole('alert').waitFor();
 await click('Send ticket');
 await dialog.getByText(/The appeal is under review/).waitFor();
 assert.equal(tickets.length,2);assert.equal(tickets[0].clientRequestId,tickets[1].clientRequestId);
 assert.equal(tickets[1].category,'APPEAL');assert(tickets[1].body.includes('@test'));
 await dialog.getByLabel('Reply to support').fill('Thank you!');
 await click('Send reply');
 await dialog.getByText('Your reply was sent.').waitFor();
 assert.equal(replies[0].body,'Thank you!');
 assert.deepEqual(errors,[]);
 console.log('Kira opt-in, appeal, ticket retry and support reply passed.');
}finally{await browser.close();}
