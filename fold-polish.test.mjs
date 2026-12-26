import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createDispatchRadio} from './dispatch-radio.js';

function speech(){
 const spoken=[];let cancel=0;
 class SpeechSynthesisUtterance{constructor(text){this.text=text}}
 return {spoken,get cancel(){return cancel},env:{SpeechSynthesisUtterance,speechSynthesis:{getVoices:()=>[],speak(u){spoken.push(u)},cancel(){cancel++}}}};
}
test('Options suspends active dispatch and restores the remaining words before queued cues',()=>{
 const stub=speech();let enabled=true;const radio=createDispatchRadio(()=>enabled,stub.env);
 radio.unlock();radio.say('Hostile activity reported. Stay high when you can.');
 const first=stub.spoken[0];first.onboundary({name:'word',charIndex:first.text.indexOf('Stay')});
 radio.say('Patient aboard.');
 enabled=false;radio.suspend();assert.equal(stub.cancel,1);
 first.onerror();assert.equal(stub.spoken.length,1,'late cancellation event is ignored');
 enabled=true;radio.sync();assert.equal(stub.spoken[1].text,'Stay high when you can.');
 stub.spoken[1].onend();assert.equal(stub.spoken[2].text,'Patient aboard.');
 radio.dispose();
});
test('muting in Options drops interrupted dispatch and pending speech',()=>{
 const stub=speech();let enabled=true;const radio=createDispatchRadio(()=>enabled,stub.env);
 radio.unlock();radio.say('Briefing in progress.');radio.say('Queued message.');
 enabled=false;radio.suspend();radio.sync();
 enabled=true;radio.sync();assert.equal(stub.spoken.length,1);
 radio.say('New dispatch.');assert.equal(stub.spoken.length,2);
 radio.dispose();
});
const app=readFileSync(new URL('./app.js',import.meta.url),'utf8');
const flight=readFileSync(new URL('./flight.js',import.meta.url),'utf8');
test('Restart cancel preserves the flight; confirmation closes without resuming, stops and relaunches once',()=>{
 const source=app.slice(app.indexOf('function flightOptions('),app.indexOf('function startPractice('));
 const calls=[];const restart={};let confirm=false;
 const ctx={document:{createElement:()=>restart},overlay:{querySelector:()=>({after:b=>assert.equal(b,restart)})},
 window:{confirm:()=>confirm},openSettings:()=>calls.push('open'),readSettings:()=>calls.push('settings'),close:()=>calls.push('close'),
 closeHook:()=>calls.push('resume'),stop:()=>calls.push('stop'),relaunch:()=>calls.push('relaunch')};
 runInNewContext(source+'\nflightOptions(closeHook,stop,relaunch)',ctx);
 assert.equal(restart.textContent,'Restart flight');
 restart.onclick();assert.deepEqual(calls,['open']);assert.equal(typeof ctx.closeHook,'function');
 confirm=true;restart.onclick();assert.deepEqual(calls,['open','settings','close','stop','relaunch']);assert.equal(ctx.closeHook,null);
 assert.match(flight,/\(\)=>\{clearCheckpoint\(\);stop\(\)\}/);
 assert.match(flight,/function stop\(\)\{if\(medevacThreatFx\)/);
});
test('night markers, survivor vest and winch are made readable only on Night Medevac',()=>{
 assert.match(flight,/if\(medevacMission\)\{rope\.material=new T\.MeshBasicMaterial/);
 assert.match(flight,/if\(medevacMission\)\{const vest=payload\.children\[1\]/);
 assert.match(flight,/if\(medevacMission\)\{const cue=new T\.MeshBasicMaterial/);
});

test('speaker sync keeps the existing SVG in place until mute state changes',async()=>{
 const {showSpeaker}=await import('./speaker.js');
 const attrs=new Map();let replacements=0,child=null;
 const button={title:'',getAttribute:k=>attrs.get(k),setAttribute:(k,v)=>attrs.set(k,v),get firstElementChild(){return child},set innerHTML(value){replacements++;child={value}}};
 showSpeaker(button,true);const initial=button.firstElementChild;
 showSpeaker(button,true);assert.equal(button.firstElementChild,initial);assert.equal(replacements,1);
 showSpeaker(button,false);assert.equal(replacements,2);assert.equal(button.getAttribute('aria-label'),'Unmute sound');
});
