// Run against the checked-out game and its exact baseline without changing career saves.
// Requires Playwright Chromium; screenshots and diagnostics are written to the output directory.
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile,stat,mkdir,writeFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import assert from 'node:assert/strict';

const [baseline,current,output='fold-screenshots']=process.argv.slice(2);
if(!baseline||!current)throw Error('Usage: node tools/fold-smoke.mjs BASELINE CURRENT OUTPUT');
await mkdir(output,{recursive:true});
const types={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.wav':'audio/wav','.ttf':'font/ttf'};
async function serve(dir){
 const root=resolve(dir);
 const server=createServer(async(req,res)=>{
  try{
   const url=new URL(req.url,'http://localhost');
   let file=resolve(root,'.'+decodeURIComponent(url.pathname));
   if(file!==root&&!file.startsWith(root+sep))throw Error('outside directory');
   if((await stat(file)).isDirectory())file=resolve(file,'index.html');
   res.writeHead(200,{'content-type':types[extname(file)]||'application/octet-stream','cache-control':'no-store'});
   res.end(await readFile(file));
  }catch{res.writeHead(404);res.end('Not found');}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 return {url:'http://127.0.0.1:'+server.address().port,close:()=>new Promise(r=>server.close(r))};
}
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const summary=[];
async function run(dir,label,viewport){
 const host=await serve(dir),context=await browser.newContext({viewport,deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const page=await context.newPage(),errors=[],baselineIssues=[];
 page.on('pageerror',error=>errors.push(String(error)));
 await page.addInitScript(()=>{
  if(!localStorage.getItem('rotor-rescue-v1'))localStorage.setItem('rotor-rescue-v1',JSON.stringify({credits:4000,owned:[0,7],craft:7,done:[],tilt:false,engine:'Classic WebGL',graphics:'Low',audio:true,radioVoice:true,difficulty:'Casual'}));
  // Deterministic speech lifecycle; actual device speech/acoustics require the Fold.
  window.__speechEvents=[];
  class Utterance {constructor(text){this.text=text}}
  let active=null;
  Object.defineProperty(window,'SpeechSynthesisUtterance',{value:Utterance,configurable:true});
  Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[],speak(u){active=u;window.__speechEvents.push({kind:'speak',text:u.text})},cancel(){const prior=active;active=null;window.__speechEvents.push({kind:'cancel'});prior?.onerror?.({error:'canceled'})}},configurable:true});
 });
 const snapshot=async suffix=>page.screenshot({path:resolve(output,label+'-'+viewport.width+'x'+viewport.height+'-'+suffix+'.png'),animations:'disabled'});
 const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('rotor-rescue-v1')));
 try{
  await page.goto(host.url,{waitUntil:'domcontentloaded'});
  await page.locator('main h1').waitFor({timeout:30000});
  await page.evaluate(()=>document.fonts.ready);
  await snapshot('01-operations');
  await page.getByRole('button',{name:'Missions',exact:true}).click();
  await page.locator('[data-act=brief16]').click();
  await page.locator('[data-act=fly16]').waitFor();
  await snapshot('02-briefing');
  await page.locator('[data-act=fly16]').click();
  await page.locator('#flight canvas').first().waitFor({timeout:90000});
  await page.waitForFunction(()=>document.querySelector('#cameraView')?.title?.includes('Camera ·'),null,{timeout:90000});
  await snapshot('03-flight');
  await page.keyboard.down('e');
  try{await page.waitForFunction(()=>window.__speechEvents.some(e=>e.kind==='speak'&&e.text.includes('Hostile activity reported')),null,{timeout:30000})}finally{await page.keyboard.up('e')}
  await page.locator('#flightOptions').click();
  await page.getByRole('dialog',{name:'Flight options'}).waitFor();
  assert.ok(await page.evaluate(()=>window.__speechEvents.some(e=>e.kind==='cancel')),'speech cancels during options');
  await snapshot('04-options');
  const first=await saved();
  page.once('dialog',d=>d.dismiss());
  await page.getByRole('button',{name:'Restart flight',exact:true}).click();
  await page.getByRole('dialog',{name:'Flight options'}).waitFor();
  assert.deepEqual((await saved()).missionRuns,first.missionRuns);
  await page.getByRole('button',{name:'Resume flight',exact:true}).click();
  await page.waitForFunction(()=>window.__speechEvents.filter(e=>e.kind==='speak'&&e.text.includes('Hostile activity reported')).length>=2);
  // Flight mute toggles saved settings, not progress.
  await page.locator('#flightSoundToggle').click();
  const muted=(await saved()).audio===false;
  if(label==='after')assert.ok(muted,'flight speaker button mutes audio');
  if(muted){await page.locator('#flightSoundToggle').click();assert.equal((await saved()).audio,true);}
  else baselineIssues.push('Flight speaker did not mute on tap');
  await page.locator('#flightOptions').click();
  page.once('dialog',d=>d.accept());
  await page.getByRole('button',{name:'Restart flight',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('#cameraView')?.title?.includes('Camera ·'),null,{timeout:90000});
  const second=await saved();assert.equal(second.missionRuns[16],first.missionRuns[16]+1);
  for(const key of ['credits','owned','done'])assert.deepEqual(second[key],first[key],key+' survives restart');
  await page.keyboard.down('e');try{await page.waitForFunction(()=>parseInt(document.querySelector('#flightAltitude')?.textContent)>12,null,{timeout:40000})}finally{await page.keyboard.up('e')}
  await page.locator('#flight .winch-stack [data-key=r]').click();
  await page.locator('#hookCameraView').waitFor({timeout:30000});
  await page.locator('#hookCameraView').click();
  await snapshot('05-hook-view');
  assert.ok(await page.locator('#airframeIntegrity').isVisible());
  if(label==='after'){
   for(const selector of ['#pause','#flightOptions','#flightSoundToggle','#hookCameraView']){
    const bounds=await page.locator(selector).boundingBox();
    assert.ok(bounds&&bounds.height>=43&&bounds.width>=43,selector+' is a usable touch target');
   }
   const top=await page.locator('#flight .hud').boundingBox(),tip=await page.locator('.flighttip').boundingBox();
   assert.ok(tip.y>=top.y+top.height-1,'HUD and guidance do not overlap');
  }
  assert.deepEqual(errors,[]);
  summary.push({label,viewport,status:'passed',baselineIssues,checks:['launch Night Medevac','options speech resume (stub)','cancel restart','confirm restart','mute toggle','hook camera','career progress preserved']});
 }catch(error){summary.push({label,viewport,status:'failed',error:String(error),stack:error.stack,pageErrors:errors,baselineIssues});await snapshot('failure').catch(()=>{});}
 finally{await context.close();await host.close();}
}
try{
 for(const viewport of [{width:884,height:1104},{width:1104,height:884}]){
  await run(baseline,'before',viewport);await run(current,'after',viewport);
 }
}finally{await browser.close();await writeFile(resolve(output,'result.json'),JSON.stringify(summary,null,2));}
console.log(JSON.stringify(summary,null,2));
if(summary.some(s=>s.status!=='passed'))process.exitCode=1;
