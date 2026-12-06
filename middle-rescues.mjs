// Expanded mid-campaign rescue contracts (fictional game coordinates).
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=(v,a,b)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;
const area={x:-350,z:-510,radius:70};
const missing=[[-393,-547],[-303,-543],[-398,-474],[-302,-476]].map(([x,z])=>({x,z,name:'Missing climber',elevation:57}));
const cliffs=[{x:-158,z:-340,name:'Injured climber',elevation:57},{x:335,z:-425,name:'Stranded guide',elevation:43}];
export const floodPatients=Object.freeze([{x:110,z:-280,name:'Community shelter',roof:5.5,people:6},{x:310,z:-470,name:'Isolated farmhouse',roof:6.5,people:2}]);
function make(cliff){
 const hospital=cliff?{x:145,z:-90}:{x:-125,z:-105};
 const patient=q=>cliff?(q.delivered<2?cliffs[q.delivered]:missing[q.missingSite]||missing[0]):floodPatients[Math.min(2,q.delivered)];
 return {rescueHospital:hospital,lastKnown:area,
 rescueState(random=Math.random){return {delivered:0,phase:'pickup',scan:0,criticalTime:null,missingSite:clamp(Math.floor(random()*4),0,3)}},
 rescuePatient:patient,
 rescueDestination(q){return q.phase==='return'?{x:0,z:0}:q.phase==='medical'?hospital:q.phase==='search'?area:patient(q)},
 rescueScan(q,{range,above,speed,dt}){if(q.phase!=='search')return q;const scan=range<=24&&above>=8&&above<=40&&speed<=8?Math.min(2,q.scan+Math.max(0,dt)):Math.max(0,q.scan-Math.max(0,dt));return {...q,scan,phase:scan>=2-1e-9?'pickup':'search'}},
 rescueHoisted(q){return q.phase==='pickup'?{...q,phase:'medical'}:q},
 rescueLanding(q,{hospital:atHospital,base,clock}){if(q.phase==='medical'&&atHospital){const delivered=q.delivered+1;return {state:{...q,delivered,phase:delivered===3?'return':cliff&&delivered===2?'search':'pickup',scan:0,criticalTime:q.delivered===0?clock:q.criticalTime},transferred:true,complete:false}}return {state:q,transferred:false,complete:q.phase==='return'&&base}},
 rescueBonus(q){return q.delivered===3&&Number.isFinite(q.criticalTime)&&q.criticalTime<=240?450:0}
 };
}
export const cliffRescue=make(true);
// Cabin seats are fictional balance limits, separate from the aircraft's sling-load rating.
// The Skycrane has a large external lift capacity, but limited cabin seating.
export const floodTotal=floodPatients.reduce((n,p)=>n+p.people,0);
export const floodPersonKg=110;
export function floodCapacity(craft,rating){
 const seats=[2,3,6,8,2,4][craft]??2;
 return Math.max(0,Math.min(seats,Math.floor(rating/floodPersonKg)));
}
export function floodSiteIndex(q){
 const i=floodPatients.findIndex((p,j)=>q.picked[j]<p.people);
 return i<0?floodPatients.length-1:i;
}
export function floodRemaining(q,index){return Math.max(0,floodPatients[index].people-q.picked[index]);}
export const floodRescue={
 rescueHospital:{x:-125,z:-105},lastKnown:null,
 rescueState(random=Math.random,capacity=2){return {delivered:0,phase:'pickup',scan:0,criticalTime:null,picked:[0,0],onboard:0,capacity:clamp(Math.floor(capacity),1,8),trips:0};},
 rescuePatient(q){return floodPatients[floodSiteIndex(q)]},
 rescueDestination(q){return q.phase==='return'?{x:0,z:0}:q.phase==='medical'?this.rescueHospital:this.rescuePatient(q)},
 rescueScan(q){return q},
 rescueHoisted(q){
  if(q.phase!=='pickup'||q.onboard>=q.capacity||q.picked.reduce((a,b)=>a+b,0)>=floodTotal)return q;
  const picked=q.picked.slice();picked[floodSiteIndex(q)]++;
  const onboard=q.onboard+1;
  return {...q,picked,onboard,phase:onboard>=q.capacity||picked.reduce((a,b)=>a+b,0)===floodTotal?'medical':'pickup'};
 },
 rescueDepart(q){return q.phase==='pickup'&&q.onboard>0?{...q,phase:'medical'}:q},
 rescueLanding(q,{hospital:atHospital,base,clock}){
  // Accept a safe hospital landing with occupants even when the pilot flew there
  // without pressing the optional early-evacuation button.
  if(atHospital&&q.onboard>0&&(q.phase==='medical'||q.phase==='pickup')){
   const delivered=q.delivered+q.onboard;
   return {state:{...q,delivered,onboard:0,trips:q.trips+1,phase:delivered===floodTotal?'return':'pickup',criticalTime:q.criticalTime??clock},transferred:true,complete:false};
  }
  return {state:q,transferred:false,complete:q.phase==='return'&&q.delivered===floodTotal&&base};
 },
 rescueBonus(q){return q.delivered===floodTotal&&Number.isFinite(q.criticalTime)&&q.criticalTime<=240?450:0}
};
// Destructured methods are used by the flight engine: avoid reliance on `this`.
floodRescue.rescueDestination=q=>q.phase==='return'?{x:0,z:0}:q.phase==='medical'?floodRescue.rescueHospital:floodRescue.rescuePatient(q);

export const floodBounds={minX:0,maxX:570,minZ:-650,maxZ:-80};
export const floodLevel=t=>.35+2.05*clamp(t/300,0,1);
export function floodTerrain(x,z,h){const d=Math.hypot((x-285)/255,(z+365)/230);return mix(mix(-1.8+.22*Math.sin(x*.038+z*.026),Math.max(3.4,h),smooth(d,.90,1.16)),h,smooth(d,1.16,1.38))}
export function floodWet(x,z,h,y){const b=floodBounds;return x>=b.minX&&x<=b.maxX&&z>=b.minZ&&z<=b.maxZ&&h<y-.04}
export const roofAt=(x,z,m=0)=>floodPatients.find(p=>Math.abs(x-p.x)<=5.5+m&&Math.abs(z-p.z)<=5.5+m)||null;
export function floodSurface(x,z,h,y){const p=roofAt(x,z);return p?Math.max(h,p.roof):floodWet(x,z,h,y)?Math.max(h,y):h}
export const boatStops=[{x:172,z:-340,name:'Disabled fishing boat'},{x:640,z:-760,name:'Drifting life raft'}];
export function maydayPose(i,clock,m=1){const p=boatStops[i]||boatStops[0],t=clock*m,o=i*1.7;return {x:p.x+Math.sin(t*.19+o)*(i?28:19),z:p.z+Math.cos(t*.15+o)*(i?24:14),y:.12*Math.sin(clock*1.7+o),heading:Math.sin(clock*.15+o)*.5}}
