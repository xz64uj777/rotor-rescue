// Shared flight and hangar model geometry. No aircraft handling or mission logic.
import {buildFalcon} from './falcon-airframe.mjs?v=bell206-live1';
import {buildAtlas} from './atlas-airframe.mjs?v=rotor83';
import {buildChinook,buildSkycrane} from './heavy-airframes.mjs?v=chinook3';
import {buildRaven} from './raven-airframe.mjs?v=medevac-polish2';
export function fleetRotor(T,craft,id,{mesh,box,tube},x,y,z,r){
  const black=0x363c3a;
  const group=new T.Group();craft.add(group);group.position.set(x,y,z);
  // Bell 206 (id 0): real 2-blade teetering rotor. Chinook 3. Skycrane 6. H145-family 5.
  const count=id===4?6:(id===6||id===7)?5:id===3?3:id===0?2:4,hubMetal=0x899194;
  mesh(new T.CylinderGeometry(.20,.28,.18,16),hubMetal,0,-.065,0,group);
  mesh(new T.CylinderGeometry(.12,.16,.13,12),0x4b5355,0,-.19,0,group);
  const chord=id===3||id===4?.24:id===5||id===6||id===7?.20:id===0?.18:.15;
  for(let j=0;j<count;j++){
   const blade=new T.Group();blade.rotation.y=j*Math.PI*2/count;group.add(blade);
   const root=Math.min(.30,r*.13),tip=r,half=chord/2;
   const outline=[[root,-half*.55],[r*.22,-half],[r*.82,-half],[tip,-half*.47],[tip,half*.47],[r*.82,half],[r*.22,half],[root,half*.55]];
   const pos=[],idx=[],thick=.022;
   for(const top of [false,true])for(const [xx,zz] of outline)pos.push(xx,(top?1:-1)*thick,zz);
   const n=outline.length;
   // Outward-facing lower and upper faces (x,z outline is counterclockwise).
   for(let k=1;k<n-1;k++)idx.push(0,k,k+1,n,n+k+1,n+k);
   for(let k=0;k<n;k++){const l=(k+1)%n;idx.push(k,n+k,l,l,n+k,n+l);}
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
   mesh(geo,black,0,0,0,blade);
   box(0xe5cf83,r-.16,.024,0,.24,.009,chord*.88,blade);
   box(hubMetal,root*.66,-.035,0,root*.85,.10,chord*.74,blade);
   tube(blade,[.08,-.15,.055],[root+.07,-.04,.07],.024,hubMetal);
  }
  return group;
}
export function fleetAirframe(T,craft,details,id,h){
 switch(id){
  case 0:return buildFalcon(T,craft,details,h);
  case 2:return buildAtlas(T,craft,details,h);
  case 3:return buildChinook(T,craft,details,h);
  case 4:return buildSkycrane(T,craft,details,h);
  case 5:return buildRaven(T,craft,details,h,'raven');
  case 6:{const fan=buildRaven(T,craft,details,h,'h145');craft.scale.set(1.05,1,1.08);return fan;}
  // Lifeline ME-9: dedicated medevac airframe (H145 family geometry, medical livery scale)
  case 7:{const med=buildRaven(T,craft,details,h,'me9');craft.scale.set(1.02,1.02,1.05);return med;}
  default:throw Error('Unsupported fleet aircraft '+id);
 }
}
export function falconSkids(craft,tube){
 for(const x of [-1,1]){
  tube(craft,[x*.8,-.56,-.8],[x*1.1,-1.35,-.8],.08,0x363c3a);
  tube(craft,[x*.8,-.5,.85],[x*1.1,-1.35,.85],.08,0x363c3a);
  tube(craft,[x*1.1,-1.35,-1.65],[x*1.1,-1.35,1.5],.09,0x363c3a);
  tube(craft,[x*1.1,-1.35,-1.65],[x*1.1,-1.1,-1.9],.09,0x363c3a);
 }
}
