// Fictional game forecast and recoverable system faults, not real aviation procedures.
export function weatherPlan(id,weather,difficulty){
 const strength=({'Clear skies':.12,Rain:.65,Fog:.32,Snow:.85,Storm:1.65,Smoke:.38})[weather]??.12;
 const advanced=difficulty==='Advanced'||difficulty==='Simulation';
 const change=advanced&&weather!=='Clear skies'?(id%2===0?1.35:1.2):1;
 const bearing=(Math.atan2(-Math.cos(id*.93+.7),Math.sin(id*.93+.7))*180/Math.PI+360)%360;
 return {weather,bearing:Math.round(bearing),change,visibility:weather==='Fog'||weather==='Smoke'?'Low':weather==='Storm'?'Reduced':'Good',strength,from:60,to:150};
}
export function forecastFactor(plan,t){return 1+(plan.change-1)*Math.max(0,Math.min(1,(t-plan.from)/(plan.to-plan.from)))}
export function faultPlan(difficulty,random=Math.random,risk=1){
 const probability=Math.min(.9,(difficulty==='Simulation'?.55:difficulty==='Advanced'?.28:0)*Math.max(1,Number.isFinite(risk)?risk:1));
 if(probability===0||random()>=probability)return null;
 const type=random()<.5?'power':'hydraulics';
 return {type,at:75+random()*100};
}
export function faultEffects(fault){return fault==='power'?{power:.62,response:1}:fault==='hydraulics'?{power:1,response:.55}:{power:1,response:1}}
export function safeAbort({fault,grounded,suspended,water}){return Boolean(fault&&grounded&&!suspended&&!water)}
