// Shared fleet equipment; all performance values are game balance. A future specialized upgrade can use scope:'aircraft'.
export const upgradeSpecs=Object.freeze({
 fuel:{scope:'fleet',name:'Auxiliary fuel tank',description:'Adds 5.3 gal per level.',cost:300,step:200},
 cable:{scope:'fleet',name:'Reinforced sling',description:'Raises simulated cable rating by 15% per level, without raising aircraft lift capacity.',cost:450,step:250},
 winch:{scope:'fleet',name:'High-speed winch',description:'Raises manual reel speed by 20% per level.',cost:350,step:200},
 thermal:{scope:'fleet',name:'FLIR thermal camera',description:'Switch to a simulated white-hot search camera during flight. Highlights exposed missing people in night searches; no map pin until located.',cost:1200,step:0,max:1}
});
const level=v=>Math.min(3,Math.max(0,Math.floor(Number(v)||0)));
export function migrateUpgrades(existing,legacy=0,count=8){
 const result={};
 const shared={};
 for(const [key,spec] of Object.entries(upgradeSpecs)){
  if(spec.scope!=='fleet')continue;
  shared[key]=Math.min(spec.max??3,Math.max(0,...Array.from({length:count},(_,i)=>level(existing?.[i]?.[key]??(key==='fuel'?legacy:0)))));
 }
 for(let i=0;i<count;i++){
  result[i]={};
  for(const [key,spec] of Object.entries(upgradeSpecs)){
   result[i][key]=spec.scope==='fleet'?shared[key]:Math.min(spec.max??3,level(existing?.[i]?.[key]??(key==='fuel'?legacy:0)));
  }
 }
 return result;
}
export function aircraftPerformance(upgrades,index){
 const u=upgrades?.[index]||{};
 return {fuelLitres:20*level(u.fuel),cableMultiplier:1+.15*level(u.cable),reelRate:1.8*(1+.2*level(u.winch))};
}
const handlingProfiles=Object.freeze([
 {speed:1,response:1,yaw:1,receiver:1},
 {speed:1.03,response:1.16,yaw:1.12,receiver:1.08},
 {speed:.98,response:.94,yaw:.91,receiver:.94},
 {speed:.93,response:.84,yaw:.82,receiver:.92},
 {speed:.82,response:.72,yaw:.75,receiver:.86},
 {speed:1.08,response:1.12,yaw:1.09,receiver:1.15},
 {speed:1,response:.96,yaw:.95,receiver:1.15},
 {speed:1.05,response:1.14,yaw:1.08,receiver:1.18}
]);
export function aircraftFlightProfile(index){
 const profile=handlingProfiles[index]||handlingProfiles[0];
 return {...profile};
}
export function buyUpgrade(upgrades,owned,index,key,credits){
 const spec=Object.hasOwn(upgradeSpecs,key)?upgradeSpecs[key]:null;
 if(!spec||!owned.includes(index)||!upgrades?.[index])return {ok:false,reason:'unavailable'};
 const normalized=migrateUpgrades(upgrades,0,Math.max(8,index+1));
 const n=level(normalized[index][key]),cost=spec.cost+spec.step*n;
 if(n>=(spec.max??3))return {ok:false,reason:'max'};
 if(!Number.isFinite(credits)||credits<cost)return {ok:false,reason:'funds'};
 const next={...normalized};
 for(const i of (spec.scope==='fleet'?Object.keys(next):[index]))next[i]={...next[i],[key]:n+1};
 return {ok:true,credits:credits-cost,upgrades:next};
}
