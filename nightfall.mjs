// Nightfall: three distinct visual search areas, independent of Broken Ridge.
export const searchAreas=Object.freeze([
 Object.freeze({x:-85,z:-155,radius:65,name:'Lost hiker',cue:'flare'}),
 Object.freeze({x:-220,z:-300,radius:75,name:'Injured hiker',cue:'flashlight'}),
 Object.freeze({x:110,z:-375,radius:85,name:'Missing guide',cue:'flare'})
]);
export const rescueHospital=Object.freeze({x:145,z:-85});
export function rescueState(random=Math.random){
 return {delivered:0,phase:'search',scan:0,sites:searchAreas.map(a=>{const angle=random()*Math.PI*2,r=a.radius*(.45+.35*random());return {x:a.x+Math.cos(angle)*r,z:a.z+Math.sin(angle)*r,name:a.name,cue:a.cue};})};
}
export function rescuePatient(q){return q.sites[q.delivered];}
export function rescueDestination(q){return q.phase==='return'?{x:0,z:0}:q.phase==='medical'?rescueHospital:q.phase==='search'?searchAreas[q.delivered]:rescuePatient(q);}
export function cueState(cue,t){
 if(cue==='flashlight'){const phase=((t%5)+5)%5;return {visible:phase<.28||phase>=.6&&phase<.88||phase>=1.2&&phase<1.48,height:1.8};}
 const phase=((t%16)+16)%16;return {visible:phase<5,height:2+12*Math.sin(Math.PI*Math.min(5,phase)/5)};
}
export function rescueScan(q,{range,above,speed,dt,illuminated=false}){
 if(q.phase!=='search')return q;
 const step=Math.max(0,dt),valid=illuminated&&range<=35&&above>=8&&above<=40&&speed<=8;
 const scan=valid?Math.min(1.5,q.scan+step):Math.max(0,q.scan-step);
 return {...q,scan,phase:scan>=1.5-1e-9?'pickup':'search'};
}
export function rescueHoisted(q){return q.phase==='pickup'?{...q,phase:'medical'}:q;}
export function rescueLanding(q,{hospital,base}){
 if(q.phase==='medical'&&hospital){const delivered=q.delivered+1;return {state:{...q,delivered,phase:delivered===searchAreas.length?'return':'search',scan:0},transferred:true,complete:false};}
 return {state:q,transferred:false,complete:q.phase==='return'&&base};
}
export function rescueBonus(q){return q.delivered===3?500:0;}
