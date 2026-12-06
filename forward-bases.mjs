// Regional forward operating bases. Mission coordinates and fuel logistics are fictional.
export const forwardBases=Object.freeze([
 Object.freeze({key:'ridge',name:'Ridge Outpost',cost:1800,x:-200,z:-150,missions:Object.freeze([4,12,14]),description:'Forward access to the cliff, crash site and cableway.'}),
 Object.freeze({key:'forest',name:'Black Pine Outpost',cost:1600,x:-185,z:-80,missions:Object.freeze([13]),description:'A lit staging site near the first nighttime search area.'}),
 Object.freeze({key:'coast',name:'North Headland Outpost',cost:1500,x:-150,z:-220,missions:Object.freeze([2,6]),description:'An inland staging site for coastal and offshore rescue.'})
]);
export const forwardPadRadius=7.5,forwardReserve=120,forwardRefuelRate=12;
export function migrateForwardBases(raw){
 return Object.fromEntries(forwardBases.map(b=>[b.key,raw?.[b.key]===true]));
}
export function buyForwardBase(raw,key,credits){
 const owned=migrateForwardBases(raw),b=forwardBases.find(b=>b.key===key);
 if(!b||owned[key])return {ok:false,reason:'unavailable',owned,credits};
 if(!Number.isFinite(credits)||credits<b.cost)return {ok:false,reason:'funds',owned,credits};
 return {ok:true,owned:{...owned,[key]:true},credits:credits-b.cost};
}
export function missionForwardBase(raw,id){
 return forwardBases.find(b=>b.missions.includes(id)&&raw?.[b.key]===true)||null;
}
export function migrateForwardLaunch(raw,owned){
 const result={};
 for(const b of forwardBases)for(const id of b.missions)if(owned?.[b.key]===true&&raw?.[id]===b.key)result[id]=b.key;
 return result;
}
export function launchForwardBase(raw,id,selection){
 const b=missionForwardBase(raw,id);return b&&selection===b.key?b:null;
}
export function onForwardPad(b,x,z){
 return Boolean(b&&Math.hypot(x-b.x,z-b.z)<=forwardPadRadius);
}
export function forwardFuelStep({fuel,capacity,reserve,dt,grounded,onPad,winchBusy=false}){
 if(![fuel,capacity,reserve,dt].every(Number.isFinite)||!grounded||!onPad||winchBusy||dt<=0)return {fuel,reserve,added:0};
 const added=Math.max(0,Math.min(capacity-fuel,reserve,dt*forwardRefuelRate));
 return {fuel:fuel+added,reserve:reserve-added,added};
}
export function forwardScenery(b,y,{T,scene,mesh,box,ell,tube,blocks}){
 if(!b)return;
 const {x,z}=b;
 const B=(c,dx,dy,dz,w,h,d)=>box(c,x+dx,y+dy,z+dz,w,h,d,scene);
 const E=(c,dx,dy,dz,w,h,d)=>ell(c,x+dx,y+dy,z+dz,w,h,d,scene);
 // Pad top is exactly y + 0.30, matching touchdown and shadow surfaces.
 mesh(new T.CylinderGeometry(8,8,.30,40),0x536568,x,y+.15,z,scene);
 const ring=mesh(new T.RingGeometry(6.45,6.8,48),0xd7edec,x,y+.32,z,scene);ring.rotation.x=-Math.PI/2;
 for(const dx of [-1.5,1.5])B(0xffffff,dx,.325,0,.58,.035,4.8);
 B(0xffffff,0,.33,0,3.5,.04,.58);
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6,m=E(0xb3fff1,Math.cos(a)*7.2,.42,Math.sin(a)*7.2,.14,.14,.14);
  m.material=new T.MeshBasicMaterial({color:0xb3fff1});
 }
 // Fuel tanks and service hut sit west/south of the clear flight approach.
 B(0x858b85,-13,.06,0,9,.12,10);
 for(const dz of [-2.7,2.7]){
  mesh(new T.CylinderGeometry(1.65,1.65,2.5,20),0xd4d9d0,x-13,y+1.25,z+dz,scene);
  E(0xc4cbc6,-13,2.5,dz,1.65,.36,1.65);
  mesh(new T.CylinderGeometry(1.69,1.69,.19,20),0xe1a045,x-13,y+1.4,z+dz,scene);
  blocks.push({x:x-13,z:z+dz,h:y+2.9});
 }
 B(0xf1b746,-10.5,.86,0,.95,1.7,.8);
 B(0x304c56,-10.5,1.48,.42,.67,.3,.06);
 B(0xc4bba3,0,1.7,13,7,3.4,6);
 B(0x3f5962,0,3.55,13,7.5,.3,6.5);
 B(0x304950,0,1.2,9.96,1.1,2.4,.08);
 for(const dx of [-2.2,2.2])B(0x557f90,dx,2.15,9.95,1.45,.85,.08);
 blocks.push({x,z:z+13,h:y+3.7});
 tube(scene,[x+4.8,y,z+14],[x+4.8,y+5.6,z+14],.075,0x79878b);
 const windsock=B(0xf2a34a,5.65,5.5,14,1.7,.32,.38);windsock.rotation.z=-.13;
 const beacon=E(0xff4938,4.8,5.75,14,.12,.12,.12);beacon.material=new T.MeshBasicMaterial({color:0xff4938});
 blocks.push({x:x+4.8,z:z+14,h:y+5.9});
 // Modest illumination independent of shadows or high graphics detail.
 const light=new T.PointLight(0xb8fff1,18,20,2);light.position.set(x,y+4,z);scene.add(light);
}
