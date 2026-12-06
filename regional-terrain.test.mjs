import assert from 'node:assert/strict';
import {regionalHeight,regionalBlend,terrainHeight,outerTiles,expandedRegion,regionalBounds,newWater,peripheralExposure,villageLayout,exteriorTrees,makeTreeIndex,nearTrees} from './regional-terrain.mjs';
let checks=0;function check(v,m){assert.ok(v,m);checks++;}
const legacy=(x,z)=>6+5*Math.sin(x*.012+z*.009)+3*Math.cos(z*.016-x*.008);
for(let r=0;r<3;r++){
 const raw=(x,z)=>regionalHeight(r,x,z,legacy(x,z));
 for(let x=-440;x<=440;x+=40)for(let z=-625;z<=280;z+=35){check(raw(x,z)===legacy(x,z),'original mission heights');check(peripheralExposure(r,x,z,20)===1,'original weather');}
 for(let i=-1280;i<=1280;i+=16)for(const e of [-640,640])for(const [x,z] of [[e,i],[i,e]]){check(Math.abs(terrainHeight(x-.000001,z,raw,true)-terrainHeight(x+.000001,z,raw,true))<.0001,'x seam');check(Math.abs(terrainHeight(x,z-.000001,raw,true)-terrainHeight(x,z+.000001,raw,true))<.0001,'z seam');}
 for(let x=-1100;x<=1100;x+=32)for(let z=-1120;z<=960;z+=32){const h=terrainHeight(x,z,raw,true);check(Number.isFinite(h)&&h<120&&h>=-10,'flyable ground');}
 for(const b of villageLayout(r).buildings)check(regionalBlend(b.x,b.z)>.99&&raw(b.x,b.z)>0,'dry village');
 if(r!==2)check(newWater(r,-850,-840,raw(-850,-840))&&!newWater(r,0,0,-1),'lake and collision scope');
 let seed=17;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};const trees=exteriorTrees(r,(x,z)=>terrainHeight(x,z,raw,true),rng);
 check(trees.length>100&&trees.length<=1150,'bounded forest');check(trees.every(t=>regionalBlend(t.x,t.z)>=.8),'outer trees only');
 const index=makeTreeIndex(trees);for(const t of trees.slice(0,100)){const x=t.x+1,z=t.z+1,coll=q=>Math.abs(x-q.x)<q.h*.15&&Math.abs(z-q.z)<q.h*.15;check(trees.some(coll)===nearTrees(index,x,z).some(coll),'spatial collision index');}
}
const tiles=outerTiles(),vertices=tiles.reduce((n,t)=>n+(t.nx+1)*(t.nz+1),321*321);
check(tiles.length===8&&vertices<170000,'geometry budget');check(!expandedRegion(3)&&!expandedRegion(0,true),'city and industrial unchanged');check(regionalBounds.maxX-regionalBounds.minX===2200,'width');
console.log(JSON.stringify({checks,vertices,oldVertices:321*321,areaRatio:2200*2080/(880*815)}));
