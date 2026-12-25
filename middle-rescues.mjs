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
// Game cabin limits; dedicated medical crew seats are excluded from survivor capacity.
export const floodTotal=floodPatients.reduce((n,p)=>n+p.people,0);
export const floodPersonKg=110;
const criticalAt=[2,0];
const basePoint={x:0,z:0};
export function floodProfile(craft,rating){
 const seats=[2,3,6,8,2,3,3,4][craft]??2;
 const capacity=Math.max(1,Math.min(seats,Math.floor(rating/floodPersonKg)));
 return {capacity,stretchers:craft===6||craft===7?2:1,seated:craft===5||craft===7?2:craft===6?1:capacity,medevac:craft===5||craft===6||craft===7};
}
export function floodCapacity(craft,rating){return floodProfile(craft,rating).capacity;}
function nextPatient(q){
 if(q.onboard>=q.capacity)return null;
 for(let i=0;i<floodPatients.length;i++)if(q.criticalPicked[i]<criticalAt[i]&&q.criticalOnboard<q.stretchers)return {i,critical:true};
 for(let i=0;i<floodPatients.length;i++)if(q.picked[i]-q.criticalPicked[i]<floodPatients[i].people-criticalAt[i]&&q.onboard-q.criticalOnboard<q.seated)return {i,critical:false};
 return null;
}
export function floodSiteIndex(q){return nextPatient(q)?.i??Math.max(0,floodPatients.findIndex((p,i)=>q.picked[i]<p.people));}
export function floodRemaining(q,index){return Math.max(0,floodPatients[index].people-q.picked[index]);}
export function floodNextCritical(q){return !!nextPatient(q)?.critical;}
export function floodDestinationLabel(q){return q.criticalOnboard>0?'hospital H':'headquarters';}
export const floodRescue={
 rescueHospital:{x:-180,z:95},lastKnown:null,
 rescueState(random=Math.random,profile=2){
  const p=typeof profile==='number'?{capacity:profile,stretchers:1,seated:profile,medevac:false}:profile;
  return {delivered:0,phase:'pickup',scan:0,criticalTime:null,picked:[0,0],criticalPicked:[0,0],onboard:0,criticalOnboard:0,criticalDelivered:0,capacity:p.capacity,stretchers:p.stretchers,seated:p.seated,medevac:p.medevac,trips:0,hospitalTrips:0,baseTrips:0,medicalPay:0,rough:0};
 },
 rescuePatient(q){return floodPatients[floodSiteIndex(q)]},
 rescueDestination(q){return q.phase==='return'?basePoint:q.phase==='medical'?(q.criticalOnboard?floodRescue.rescueHospital:basePoint):floodRescue.rescuePatient(q)},
 rescueScan(q){return q},
 rescueHoisted(q){
  const n=nextPatient(q);if(q.phase!=='pickup'||!n)return q;
  const picked=q.picked.slice(),criticalPicked=q.criticalPicked.slice();picked[n.i]++;if(n.critical)criticalPicked[n.i]++;
  const s={...q,picked,criticalPicked,onboard:q.onboard+1,criticalOnboard:q.criticalOnboard+Number(n.critical)};
  return {...s,phase:nextPatient(s)?'pickup':'medical'};
 },
 rescueDepart(q){return q.phase==='pickup'&&q.onboard>0?{...q,phase:'medical'}:q},
 rescueLanding(q,{hospital:atHospital,base,clock,sinkRate=0}){
  const eligible=q.onboard>0&&(q.phase==='medical'||q.phase==='pickup')&&(atHospital||base&&!q.criticalOnboard);
  if(eligible){
   const delivered=q.delivered+q.onboard,critical=q.criticalOnboard,quality=clamp(1-q.rough/10-Math.max(0,sinkRate-1.2)*.18,0,1);
   const medicalPay=q.medicalPay+Math.round((critical*(q.medevac?650:350)+(critical===2?350:0))*quality);
   return {state:{...q,delivered,criticalDelivered:q.criticalDelivered+critical,onboard:0,criticalOnboard:0,rough:0,trips:q.trips+1,hospitalTrips:q.hospitalTrips+Number(!!atHospital),baseTrips:q.baseTrips+Number(!atHospital),medicalPay,phase:delivered===floodTotal?'return':'pickup',criticalTime:critical?(q.criticalTime??clock):q.criticalTime},transferred:true,complete:delivered===floodTotal&&!!base};
  }
  return {state:q,transferred:false,complete:q.phase==='return'&&q.delivered===floodTotal&&base};
 },
 rescueBonus(q){return q.delivered===floodTotal?q.medicalPay+(Number.isFinite(q.criticalTime)&&q.criticalTime<=240?450:0):0}
};
export const floodBounds={minX:0,maxX:570,minZ:-650,maxZ:-80};
export const floodLevel=t=>.35+2.05*clamp(t/300,0,1);
export function floodTerrain(x,z,h){const d=Math.hypot((x-285)/255,(z+365)/230);return mix(mix(-1.8+.22*Math.sin(x*.038+z*.026),Math.max(3.4,h),smooth(d,.90,1.16)),h,smooth(d,1.16,1.38))}
export function floodWet(x,z,h,y){const b=floodBounds;return x>=b.minX&&x<=b.maxX&&z>=b.minZ&&z<=b.maxZ&&h<y-.04}
export const roofAt=(x,z,m=0)=>floodPatients.find(p=>Math.abs(x-p.x)<=5.5+m&&Math.abs(z-p.z)<=5.5+m)||null;
export function floodSurface(x,z,h,y){const p=roofAt(x,z);return p?Math.max(h,p.roof):floodWet(x,z,h,y)?Math.max(h,y):h}
export const boatStops=[{x:172,z:-340,name:'Disabled fishing boat'},{x:640,z:-760,name:'Drifting life raft'}];
export function maydayPose(i,clock,m=1){const p=boatStops[i]||boatStops[0],t=clock*m,o=i*1.7;return {x:p.x+Math.sin(t*.19+o)*(i?28:19),z:p.z+Math.cos(t*.15+o)*(i?24:14),y:.12*Math.sin(clock*1.7+o),heading:Math.sin(clock*.15+o)*.5}}


 // Cliffside group: three at the ledge, one missing farther up the ridge.
const cliffGroup=[{x:-158,z:-340,name:'Critical climber',elevation:57,critical:true},{x:-156,z:-337,name:'Second climber',elevation:57,critical:false},{x:-160,z:-337,name:'Guide',elevation:57,critical:false}];
export const cliffGroupTotal=4;
export function cliffGroupSites(q){return [...cliffGroup,{...(missing[q.missingSite]||missing[0]),critical:false}];}
export function cliffChoices(q){const ids=q.picked.slice(0,3).every(Boolean)?[3]:[0,1,2];return ids.filter(i=>!q.picked[i]&&q.onboard<q.capacity&&(i===0?q.criticalOnboard<q.stretchers:q.onboard-q.criticalOnboard<q.seated));}
function cliffAdvance(q){if(q.delivered===4)return {...q,phase:'return'};const ids=cliffChoices(q);if(!ids.length)return {...q,phase:'medical'};const selected=ids.includes(q.selected)?q.selected:ids[0];return {...q,selected,phase:selected===3&&!q.found?'search':'pickup',scan:0};}
export function cliffSelect(q,i){return q.phase==='pickup'&&i<3&&cliffChoices(q).includes(i)?{...q,selected:i}:q;}
export const cliffGroupRescue={
 rescueHospital:{x:145,z:-90},lastKnown:area,
 rescueState(random=Math.random,p=floodProfile(0,320)){return {delivered:0,picked:[false,false,false,false],selected:0,phase:'pickup',scan:0,found:false,missingSite:clamp(Math.floor(random()*4),0,3),onboard:0,criticalOnboard:0,criticalTime:null,criticalFirst:false,rough:0,medicalPay:0,hospitalTrips:0,baseTrips:0,...p};},
 rescuePatient(q){return cliffGroupSites(q)[q.selected]||cliffGroup[0];},
 rescueDestination(q){return q.phase==='return'?basePoint:q.phase==='medical'?(q.criticalOnboard?cliffGroupRescue.rescueHospital:basePoint):q.phase==='search'?area:cliffGroupRescue.rescuePatient(q);},
 rescueScan(q,{range,above,speed,dt}){if(q.phase!=='search')return q;const scan=range<=24&&above>=8&&above<=40&&speed<=8?Math.min(2,q.scan+Math.max(0,dt)):Math.max(0,q.scan-Math.max(0,dt));return {...q,scan,found:scan>=2-1e-9,phase:scan>=2-1e-9?'pickup':'search'};},
 rescueHoisted(q){if(q.phase!=='pickup'||!cliffChoices(q).includes(q.selected))return q;const picked=q.picked.slice(),i=q.selected;picked[i]=true;return cliffAdvance({...q,picked,onboard:q.onboard+1,criticalOnboard:q.criticalOnboard+Number(i===0),criticalFirst:q.criticalFirst||(i===0&&!q.picked.some(Boolean))});},
 rescueDepart(q){return (q.phase==='pickup'||q.phase==='search')&&q.onboard?{...q,phase:'medical'}:q;},
 rescueLanding(q,{hospital,base,clock,sinkRate=0}){if(q.phase==='return')return {state:q,transferred:false,complete:!!base};if(!q.onboard||(!hospital&&!base)||q.criticalOnboard&&!hospital)return {state:q,transferred:false,complete:false};const critical=q.criticalOnboard,quality=clamp(1-q.rough/10-Math.max(0,sinkRate-1.2)*.18,0,1),delivered=q.delivered+q.onboard;const medicalPay=q.medicalPay+Math.round(critical*(q.medevac?650:350)*quality);const s=cliffAdvance({...q,delivered,onboard:0,criticalOnboard:0,rough:0,medicalPay,criticalTime:critical?clock:q.criticalTime,hospitalTrips:q.hospitalTrips+Number(!!hospital),baseTrips:q.baseTrips+Number(!hospital)});return {state:s,transferred:true,complete:delivered===4&&!!base};},
 rescueBonus(q){return q.delivered===4?q.medicalPay+(q.criticalFirst?300:0)+(Number.isFinite(q.criticalTime)&&q.criticalTime<=240?450:0):0;}
};

// Offshore Mayday: four walking crew and one critical patient.
export const maydayTotal=5;
export function maydayChoices(q){if(q.onboard>=q.capacity)return [];return [1,0].filter(i=>i===1?!q.raftPicked&&q.criticalOnboard<q.stretchers:q.boatPicked<4&&q.onboard-q.criticalOnboard<q.seated);}
export function maydaySelect(q,i){return q.phase==='pickup'&&maydayChoices(q).includes(i)?{...q,selected:i}:q;}
function maydayAdvance(q){if(q.delivered===maydayTotal)return {...q,phase:'return'};const ids=maydayChoices(q);return ids.length?{...q,selected:ids.includes(q.selected)?q.selected:ids[0],phase:'pickup'}:{...q,phase:'medical'};}
export const maydayRescue={
 rescueHospital:{x:-135,z:85},lastKnown:null,
 rescueState(random=Math.random,p=floodProfile(0,320)){return {delivered:0,boatPicked:0,raftPicked:false,selected:1,phase:'pickup',onboard:0,criticalOnboard:0,criticalTime:null,criticalFirst:false,rough:0,medicalPay:0,hospitalTrips:0,baseTrips:0,...p};},
 rescuePatient(q){return {...boatStops[q.selected],name:q.selected===1?'Critical survivor · life raft':'Fishing boat crew'};},
 rescueDestination(q){return q.phase==='return'?basePoint:q.phase==='medical'?(q.criticalOnboard?maydayRescue.rescueHospital:basePoint):maydayRescue.rescuePatient(q);},
 rescueScan(q){return q;},
 rescueHoisted(q){if(q.phase!=='pickup'||!maydayChoices(q).includes(q.selected))return q;const critical=q.selected===1;return maydayAdvance({...q,boatPicked:q.boatPicked+Number(!critical),raftPicked:q.raftPicked||critical,onboard:q.onboard+1,criticalOnboard:q.criticalOnboard+Number(critical),criticalFirst:q.criticalFirst||(critical&&q.boatPicked===0)});},
 rescueDepart(q){return q.phase==='pickup'&&q.onboard?{...q,phase:'medical'}:q;},
 rescueLanding(q,{hospital,base,clock,sinkRate=0}){if(q.phase==='return')return {state:q,transferred:false,complete:!!base};if(!q.onboard||(!hospital&&!base)||q.criticalOnboard&&!hospital)return {state:q,transferred:false,complete:false};const critical=q.criticalOnboard,quality=clamp(1-q.rough/10-Math.max(0,sinkRate-1.2)*.18,0,1),delivered=q.delivered+q.onboard,medicalPay=q.medicalPay+Math.round(critical*(q.medevac?650:350)*quality);const s=maydayAdvance({...q,delivered,onboard:0,criticalOnboard:0,rough:0,medicalPay,criticalTime:critical?clock:q.criticalTime,hospitalTrips:q.hospitalTrips+Number(!!hospital),baseTrips:q.baseTrips+Number(!hospital)});return {state:s,transferred:true,complete:delivered===maydayTotal&&!!base};},
 rescueBonus(q){return q.delivered===maydayTotal?q.medicalPay+(q.criticalFirst?300:0)+(Number.isFinite(q.criticalTime)&&q.criticalTime<=300?450:0):0;}
};
