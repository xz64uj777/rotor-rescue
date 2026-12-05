// Persistent headquarters progression. Levels are stored alongside the player's existing save.
export const headquartersSpecs={
 fuel:{name:'Fuel depot',cost:700,step:650,description:'Stage extra mission fuel for every aircraft, including loaners.',x:-34,z:28},
 maintenance:{name:'Maintenance workshop',cost:900,step:750,description:'Reduce the probability of random mechanical faults on Advanced and Simulation.',x:-60,z:5},
 medical:{name:'Medical center',cost:800,step:700,description:'Earn an additional base-contract bonus for successful rescue missions.',x:-34,z:-32}
};
export const rescueMissions=[0,2,4,6,8,12,13,14];
export function migrateHeadquarters(raw){
 return Object.fromEntries(Object.keys(headquartersSpecs).map(key=>{
  const v=Number(raw?.[key]);return [key,Number.isFinite(v)?Math.max(0,Math.min(3,Math.floor(v))):0];
 }));
}
export function headquartersEffects(raw){
 const h=migrateHeadquarters(raw);
 return {fuelLitres:20*h.fuel,faultReduction:.2*h.maintenance,rescueRate:.05*h.medical};
}
export function headquartersCost(raw,key){
 if(!Object.hasOwn(headquartersSpecs,key))return null;
 const level=migrateHeadquarters(raw)[key],spec=headquartersSpecs[key];
 return level<3?spec.cost+level*spec.step:null;
}
export function buyHeadquarters(raw,key,credits){
 const levels=migrateHeadquarters(raw),cost=headquartersCost(levels,key);
 if(cost===null)return {ok:false,reason:'unavailable',levels,credits};
 if(!Number.isFinite(credits)||credits<cost)return {ok:false,reason:'funds',levels,credits};
 return {ok:true,levels:{...levels,[key]:levels[key]+1},credits:credits-cost,cost};
}
export function headquartersRescueBonus(raw,id,base,won=true){
 return won&&rescueMissions.includes(id)&&Number.isFinite(base)&&base>0?Math.round(base*headquartersEffects(raw).rescueRate):0;
}
export function maintainedFault(plan,raw,random=Math.random){
 const reduction=headquartersEffects(raw).faultReduction;
 return plan&&reduction>0&&random()<reduction?null:plan;
}
export function headquartersPlots(raw){
 const levels=migrateHeadquarters(raw);
 return Object.entries(headquartersSpecs).filter(([key])=>levels[key]>0).map(([key,s])=>({key,level:levels[key],x:s.x,z:s.z}));
}
export function headquartersBenefit(raw,key){
 const e=headquartersEffects(raw);
 return key==='fuel'?'+'+(e.fuelLitres/3.785411784).toFixed(1)+' gal mission fuel':key==='maintenance'?Math.round(e.faultReduction*100)+'% fewer planned faults':'+'+Math.round(e.rescueRate*100)+'% rescue base reward';
}
// Facility footprint and height are held constant across levels where possible.
// No additions are placed on the helipad or its primary northern approach.
export function headquartersScenery(plots,{height,box,ell,mesh,tube,blocks,T,scene}){
 for(const p of plots){
  const {x,z,level,key}=p,y=height(x,z);
  const B=(c,dx,dy,dz,w,h,d)=>box(c,x+dx,y+dy,z+dz,w,h,d,scene);
  const E=(c,dx,dy,dz,w,h,d)=>ell(c,x+dx,y+dy,z+dz,w,h,d,scene);
  const collision=(dx,dz,h)=>blocks.push({x:x+dx,z:z+dz,h:y+h});
  const lamp=(dx,dy,dz,c=0xffdfa1)=>{const m=E(c,dx,dy,dz,.12,.12,.12);m.material=new T.MeshBasicMaterial({color:c});};
  B(0x757b76,0,.06,0,17,.12,15);
  for(const dx of [-7.8,7.8])B(0xe0c477,dx,.14,0,.13,.04,13);
  if(key==='fuel'){
   const count=level+1;
   for(let j=0;j<count;j++){
    const dx=j%2?3.7:-3.7,dz=j<2?-2.8:3.2;
    const tank=mesh(new T.CylinderGeometry(2.05,2.05,3.2,20),0xd4d8cf,x+dx,y+1.75,z+dz,scene);
    E(0xd5d9d0,dx,3.35,dz,2.04,.42,2.04);
    for(const sy of [.55,2.55]){const ring=mesh(new T.CylinderGeometry(2.08,2.08,.13,20),0xd68c30,x+dx,y+sy,z+dz,scene);}
    tube(scene,[x+dx,y+3.65,z+dz],[x+dx,y+4.1,z+dz],.085,0x606d70);
    collision(dx,dz,4.15);
   }
   B(0x405b60,0,.92,0,1.1,1.8,1.2);B(0xf0b746,0,1.62,-.61,.78,.39,.06);
   B(0xd1a347,0,.12,5.9,4,.1,.3);
  }else{
   const medical=key==='medical',wall=medical?0xe6e9df:0x8e9b9b,roof=medical?0x50768a:0x47595e;
   B(wall,0,2.45,0,7.8,4.8,6.8);B(roof,0,4.95,0,8.15,.4,7.15);
   collision(0,0,5.2);
   B(0x354c55,0,1.65,3.43,medical?2.1:4.5,3.2,.08);
   for(const dx of [-2.7,2.7])B(0x426a7e,dx,3.5,3.46,1.45,.82,.08);
   if(medical){
    B(0xc73536,0,5.17,0,3.3,.06,.85);B(0xc73536,0,5.18,0,.85,.06,3.3);
    B(0xffffff,0,3.55,-3.46,2.1,1.2,.08);B(0xc73536,0,3.55,-3.52,1.5,.28,.05);B(0xc73536,0,3.55,-3.53,.28,.85,.05);
   }else{
    for(let j=0;j<6;j++)B(0x76868a,0,.5+j*.49,3.49,4.4,.075,.04);
    B(0xe4b84a,0,3.93,3.5,4.8,.24,.1);
   }
   if(level>=2){
    B(wall,6,1.7,0,3.6,3.3,6);B(roof,6,3.42,0,3.9,.25,6.2);collision(6,0,3.6);
    B(0x476574,6,1.9,3.04,1.8,.9,.08);
   }
   if(level>=3){
    B(roof,0,5.45,-1.6,2.4,.65,1.5);
    tube(scene,[x,y+5.2,z-1.6],[x,y+7.3,z-1.6],.07,0x5f6c72);lamp(0,7.35,-1.6,0xff4938);collision(0,0,7.4);
   }
  }
  for(const dx of [-7,7])for(const dz of [-6,6])lamp(dx,.27,dz);
  // Three illuminated markers make the purchased tier visible in every graphics mode.
  for(let j=0;j<level;j++){B(0x40545b,-1.2+j*1.2,.35,7,.38,.6,.38);lamp(-1.2+j*1.2,.72,7,0x8affbc);}
 }
}
