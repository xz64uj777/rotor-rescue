// Persistent per-aircraft upgrades; all performance values are game balance.
export const upgradeSpecs=Object.freeze({
 fuel:{name:'Auxiliary fuel tank',description:'Adds 5.3 gal per level.',cost:300,step:200},
 cable:{name:'Reinforced sling',description:'Raises simulated cable rating by 15% per level, without raising aircraft lift capacity.',cost:450,step:250},
 winch:{name:'High-speed winch',description:'Raises manual reel speed by 20% per level.',cost:350,step:200}
});
const level=v=>Math.min(3,Math.max(0,Math.floor(Number(v)||0)));
export function migrateUpgrades(existing,legacy=0,count=5){
 const result={};
 for(let i=0;i<count;i++){const u=existing?.[i];result[i]={fuel:level(u?.fuel??legacy),cable:level(u?.cable),winch:level(u?.winch)}}
 return result;
}
export function aircraftPerformance(upgrades,index){
 const u=upgrades?.[index]||{};
 return {fuelLitres:20*level(u.fuel),cableMultiplier:1+.15*level(u.cable),reelRate:1.8*(1+.2*level(u.winch))};
}
export function buyUpgrade(upgrades,owned,index,key,credits){
 const spec=Object.hasOwn(upgradeSpecs,key)?upgradeSpecs[key]:null;
 if(!spec||!owned.includes(index)||!upgrades?.[index])return {ok:false,reason:'unavailable'};
 const n=level(upgrades[index][key]),cost=spec.cost+spec.step*n;
 if(n>=3)return {ok:false,reason:'max'};
 if(!Number.isFinite(credits)||credits<cost)return {ok:false,reason:'funds'};
 return {ok:true,credits:credits-cost,upgrades:{...upgrades,[index]:{...upgrades[index],[key]:n+1}}};
}
