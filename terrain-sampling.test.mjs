import assert from 'node:assert/strict';
import test from 'node:test';
import {terrainHeight} from './regional-terrain.mjs';

function referenceHeight(x,z,raw,expanded,legacyStep){
 const cell=v=>{
  const step=expanded&&(v< -640||v>=640)?16:expanded?4:legacyStep;
  const start=Math.floor(v/step)*step;
  return {start,step,t:(v-start)/step};
 };
 const a=cell(x),b=cell(z),u=a.t,v=b.t;
 const h00=raw(a.start,b.start),h10=raw(a.start+a.step,b.start);
 const h01=raw(a.start,b.start+b.step),h11=raw(a.start+a.step,b.start+b.step);
 return u+v<=1?h00+(h10-h00)*u+(h01-h00)*v:h11+(h01-h11)*(1-u)+(h10-h11)*(1-v);
}

test('terrain heights match the original triangular interpolation at vertices, edges and tile seams',()=>{
 const raw=(x,z)=>Math.sin(x*.041+z*.018)*31+Math.cos(z*.061)*8;
 const points=[-1280,-641,-640,-639.999,-22.75,-16,-4,-.125,0,.025,2,2.25,4,8,639.875,640,641,853.75,1280];
 for(const expanded of [false,true])for(const step of [4,8]){
  for(const x of points)for(const z of points){
   assert.equal(terrainHeight(x,z,raw,expanded,step),referenceHeight(x,z,raw,expanded,step));
  }
 }
});

test('a terrain vertex samples one elevation; an interior point samples three',()=>{
 for(const [x,z,expected] of [[-640,640,1],[100,120,1],[0,-3.25,2],[.5,.5,3],[3,3,3]]){
  let calls=0;
  terrainHeight(x,z,()=>++calls,true);
  assert.equal(calls,expected);
 }
});
