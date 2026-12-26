import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const app=readFileSync(new URL('./app.js',import.meta.url),'utf8');
// Exercise the actual delegated mission-card click handler, not a duplicated eligibility model.
const handler=app.slice(app.indexOf("if(a.startsWith('rescuecraft-'))"),app.indexOf("if(a==='route-ridge'"));
function click(mission,craft,{owned=[0,2,7],blocked=[],locked=false,lift=110}={}){
 const calls=[],state={craft:0,owned,fleetCare:Array.from({length:8},(_,i)=>({recovery:blocked.includes(i)}))};
 const fleet=[320,420,900,1400,3500,520,800,480].map(kg=>[null,null,kg]);
 const ctx={a:'rescuecraft-'+mission+'-'+craft,state,fleet,activeAircraft:i=>i!==1&&!!fleet[i],available:()=>!locked,requiredLift:()=>lift,save:()=>calls.push('save'),render:()=>calls.push('render'),brief:i=>calls.push('brief'+i),overlay:{querySelector:()=>null}};
 runInNewContext('(function(){'+handler+'})()',ctx);
 return {craft:state.craft,calls};
}
test('Wildfire Crew Extract permits switching to every owned suitable aircraft in the briefing',()=>{
 for(const n of [2,7])assert.deepEqual(click(17,n),{craft:n,calls:['save','render','brief17']});
});
test('Wildfire Attack retains firefighting aircraft selection',()=>{
 assert.deepEqual(click(5,2),{craft:2,calls:['save','render','brief5']});
});
test('Selection does not unlock, equip stranded, retired, or inadequate helicopters',()=>{
 for(const [n,options] of [[3,{}],[2,{blocked:[2]}],[1,{owned:[0,1]}],[7,{lift:900}],[2,{locked:true}]])assert.deepEqual(click(17,n,options),{craft:0,calls:[]});
});
