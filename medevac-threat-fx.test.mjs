import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './assets/three.js';
import {createMedevacThreatFx,buildMedevacThreatPresence} from './medevac-threat-fx.mjs';
import {medevacThreatZones,medevacThreatState,medevacThreatStep} from './medevac-threats.mjs';
const zone=medevacThreatZones[0];
function audioStub(){
 let ticks=0,closed=0,muted=0;
 return {get ticks(){return ticks},get closed(){return closed},get muted(){return muted},env:{AudioContext:class{
   state='running';currentTime=0;destination={};
   createOscillator(){return {frequency:{},connect(){},start(){ticks++},stop(){}}}
   createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}}
   createBiquadFilter(){return {frequency:{},Q:{},connect(){}}}
   suspend(){muted++;this.state='suspended';return Promise.resolve()}
   resume(){this.state='running';return Promise.resolve()}
   close(){closed++;this.state='closed';return Promise.resolve()}
 }}};
}
test('ground props sample their actual terrain and tracers originate above terrain',()=>{
 const scene=new T.Scene(),height=(x,z)=>30+x*.01+z*.02;
 const box=(c,x,y,z,w,h,d,p)=>{let m=new T.Mesh(new T.BoxGeometry(w,h,d));m.position.set(x,y,z);p.add(m);return m};
 const root=buildMedevacThreatPresence(T,{scene,box,height},[zone]);
 const cell=root.children[0],vehicle=cell.children[0];assert.equal(vehicle.position.y,height(zone.x+vehicle.position.x,zone.z+vehicle.position.z)+.55);
 const fx=createMedevacThreatFx(T,{scene,height});
 fx.update({zone,intensity:1,aircraft:{x:zone.x,y:height(zone.x,zone.z)+10,z:zone.z},dt:1/60,audioEnabled:false});
 const tracer=scene.children.find(o=>o.isLine&&o.visible);assert.ok(tracer);
 const [x,y,z]=tracer.geometry.attributes.position.array;assert.ok(y>=height(x,z)+.9);
 assert.equal(tracer.frustumCulled,false);
 fx.dispose();assert.equal(scene.children.filter(o=>o.isLine).length,0);
});
test('ordinary 60fps exposure accumulates audible hit feedback; mute is immediate and quiet phases stay quiet',()=>{
 const audio=audioStub(),scene=new T.Scene(),fx=createMedevacThreatFx(T,{scene,height:()=>8,env:audio.env});
 let state=medevacThreatState();
 function fly(phase,seconds,audioEnabled){
  for(let i=0;i<seconds*60;i++){
   const step=medevacThreatStep(state,{phase,x:zone.x,z:zone.z,aboveGround:3,dt:1/60});
   fx.update({zone:step.zone,intensity:step.intensity,aircraft:{x:zone.x,y:12,z:zone.z},dt:1/60,damageDelta:step.state.damage-state.damage,audioEnabled});state=step.state;
  }
 }
 fly('pickupA',2,true);assert.ok(audio.ticks>0,'hit sound must not depend on slow frame rates');
 const ticks=audio.ticks;fly('pickupA',1,false);assert.equal(audio.ticks,ticks);assert.ok(audio.muted>0);
 fly('clinic',1,true);assert.equal(audio.ticks,ticks);
 assert.equal(scene.children.filter(o=>o.isLine&&o.visible).length,0);
 fly('pickupA',1,true);assert.ok(audio.ticks>ticks);fx.dispose();assert.equal(audio.closed,1);
});
