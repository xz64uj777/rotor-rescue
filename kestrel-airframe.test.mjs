import assert from 'node:assert/strict';
import {kestrelSurface,kestrelRotorMounts,buildKestrel} from './kestrel-airframe.mjs';
for(const args of [[-1.75,1.65,0,Math.PI*2,0,true],[-1.56,-.61,.13,.72,.027,false],[-.57,.95,-.42,-.39,.03,false]]){const g=kestrelSurface(...args);assert(g.positions.every(Number.isFinite));assert(g.indices.every(i=>Number.isInteger(i)&&i>=0&&i<g.positions.length/3));assert.equal(g.indices.length%3,0);}
assert.deepEqual(kestrelRotorMounts,[[-2.3,.85,-1.8],[-2.3,.85,1.8],[2.3,.85,-1.8],[2.3,.85,1.8]]);
class Obj{constructor(){this.rotation={}}add(){}setAttribute(){}setIndex(){}computeVertexNormals(){}}
const T={MeshStandardMaterial:Obj,MeshBasicMaterial:Obj,Mesh:Obj,BufferGeometry:Obj,Float32BufferAttribute:Obj,CylinderGeometry:Obj},mounts=[];
buildKestrel(T,new Obj(),new Obj(),{mesh:()=>new Obj(),box:()=>new Obj(),ell:()=>new Obj(),tube:()=>new Obj(),rotor:(...p)=>mounts.push(p)});
assert.deepEqual(mounts,kestrelRotorMounts.map(m=>[...m,1.65]));
console.log('Kestrel geometry and rotor mount checks passed');
