import {missionEndLine,integrityLabel,integrityTone} from './mission-better.mjs?v=better1';
import {missionDispatchLine,isPatientMission,patientAboardText} from './mission-polish.mjs?v=polish2';
import * as crewOps from './wildfire-crew.mjs';
import {hookCameraAvailable,cycleCameraView,restoreFlightView} from './hook-camera.mjs';
import {buildMedevacHospital,buildMedevacClinic} from './medevac-sites.mjs';
import {medevacPads,medevacHospital,medevacClinic,medevacState,medevacObjective,medevacCanPickup,medevacPickup,medevacSkipOptional,medevacCriticalTick,medevacLanding,medevacPayout,medevacGuidance} from './medevac-chain.mjs';
import {medevacThreatZones,medevacThreatState,medevacThreatStep,medevacDamagePerformance} from './medevac-threats.mjs?v=medevac-intel1';
import {buildMedevacThreatPresence,createMedevacThreatFx} from './medevac-threat-fx.mjs?v=medevac-fx2';
import {fleetAirframe,fleetRotor} from './fleet-models.mjs?v=rescue-livery1';
import {buildKestrel} from './kestrel-airframe.mjs?v=rotor70';
import {fireZones,fireLakes,fireAircraft,fireState,fireActive,fireTick,fireDrop,fireScore} from './wildfire.mjs?v=rotor67';
import {midnightHospital,midnightState,midnightPickup,midnightDepart,midnightLanding} from './midnight-rescue.mjs?v=rotor64';
import {maydayRescue,maydayTotal,maydayChoices,maydaySelect,cliffGroupRescue,cliffGroupSites,cliffGroupTotal,cliffChoices,cliffSelect,floodRescue,floodPatients,floodCapacity,floodProfile,floodNextCritical,floodDestinationLabel,floodTotal,floodRemaining,floodSiteIndex,floodBounds,floodLevel,floodTerrain,floodWet,floodSurface,roofAt,boatStops,maydayPose} from './middle-rescues.mjs?v=me9-test1';
import {expandedRegion,regionalBounds,regionalHeight,terrainHeight,outerTiles,newWater,peripheralExposure,landmarks,exteriorTrees,makeTreeIndex,nearTrees,villageLayout} from './regional-terrain.mjs?v=rotor59';
import {conditionRisk,recoverySite} from './fleet-care.mjs?v=medevac-intel1';
import {missionForwardBase,launchForwardBase,onForwardPad,forwardFuelStep,forwardReserve,forwardScenery} from './forward-bases.mjs?v=rotor58';
import {headquartersEffects,maintainedFault,headquartersPlots,headquartersScenery,refinedSearchArea} from './headquarters.mjs?v=rotor60';
import * as ridgeRescue from './broken-ridge.mjs?v=rotor55a';
import * as nightRescue from './nightfall.mjs?v=rotor55';
import {createFlightRecorder} from './flight-recorder.mjs?v=rotor58';
import {relativeOffset,forecastCargo,clearanceAbove} from './cargo-guidance.mjs?v=rotor52';
import {slingPickup} from './sling-pickup.mjs?v=rotor51b';
import * as roofContract from './rooftop-mission.mjs?v=rotor42';
import * as gridContract from './grid-mission.mjs?v=rotor49';
import {aircraftPerformance,aircraftFlightProfile} from './aircraft-upgrades.mjs?v=me9-test1';
import {radioReading} from './radio-search.mjs?v=rotor57a';
import {missionVariation as defaultVariation} from './mission-variations.mjs?v=rotor56';
import {whiteoutRoute} from './whiteout-routes.mjs?v=rotor56';
import {cableTowers,cableSegments,cableCars,cableStops,cableLinePoint,cableCarPosition,cableTargetHeight,cableHazard} from './cable-car-mission.mjs?v=rotor56';
import {weatherPlan,forecastFactor,faultPlan,faultEffects,safeAbort} from './flight-systems.mjs?v=jobs3';
import {loadContact} from './load-contact.mjs?v=rotor42';
import {difficulties,flightReport} from './contracts.js';
import {airliftPayout,airliftPhase,airliftDestination,airliftGuidance,releaseDecision} from './airlift-missions.mjs?v=rotor51b';
import {loadTension,loadedSling,rigRating,hoverReaction,cableReaction,relativeVerticalSpeed} from './sling-dynamics.mjs?v=recovery1';
import {platform,shoreCargo,shipPose,shipDeck,insideDeck,offshoreSurface,platformRelease,shipLanding,stepSling} from './rotor48-physics.mjs?v=rotor48c';
import {slingRating,overloadStep} from './sling-overload.mjs?v=rotor48a';
import {yawCommand,precisionProfile,slingStress,suspendedVelocity,flightMomentum,advanceRescueHoist} from './flight-assist.js?v=rotor58';
import {adjustCable} from './sling-cable.js?v=rotor50';
import {createDispatchRadio} from './dispatch-radio.js?v=rotor51e';
import { createRotorAudio } from './rotor-audio.js?v=rotor28';
import {showSpeaker} from './speaker.js?v=fold-polish2';
import {flightControls} from './controls.js?v=calibration1';
import {selectEngine} from './engine.js?v=rotor19';
import {thinAirFlight,thinAirRoute,thinAirElevationFt} from './thin-air-physics.mjs?v=20k4';
import {thinAirSites,thinAirPeak,thinAirTerrain,thinAirState,thinAirAdvance,thinAirPickup,thinAirObjective,thinAirGuide,thinAirGuideReveal,thinAirGuideStep} from './thin-air-mission.mjs?v=20k4';
function searchlightLeadStep(previous,vx,vz,heading,dt,grounded){
 const mph=grounded?0:Math.max(0,-(vx*Math.sin(heading)+vz*Math.cos(heading)))*2.2369362920544;
 const t=Math.max(0,Math.min(1,(mph-4)/31));
 const target=t*t*(3-2*t);
 return previous+(target-previous)*(1-Math.exp(-Math.max(0,dt)*3.5));
}
function coordinatedFlight(vx,vz,heading,roll,pitch,dx,dz,manualYaw,dt,speed,blend,moving,precision=false,softCruise=false){
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
 const smooth=(v,min,max)=>{const t=clamp((v-min)/(max-min),0,1);return t*t*(3-2*t)};
 const norm=Math.max(1,Math.hypot(dx,dz));
 const lateral=moving?clamp(dx,-1,1):0, longitudinal=moving?clamp(-dz,-1,1):0;
 const forward=-(vx*Math.sin(heading)+vz*Math.cos(heading));
 const coordination=moving&&!precision?smooth(forward,2.5,7):0;
 // Cyclic commands an attitude; the bank is not just a cosmetic function of sideslip.
 const attitudeBlend=1-Math.exp(-dt*4.5);
 roll+=(-lateral*((precision?6:28)*Math.PI/180)-roll)*attitudeBlend;
 // With cyclic bank held, retain forward momentum even when the pitch stick is near neutral.
 // Centering both axes still decelerates to a hover; aft cyclic overrides the hold.
 const bankHold=coordination*smooth(Math.abs(lateral),.06,.22)*(1-smooth(-longitudinal,.02,.18));
 // Blend cruise power into the upper forward range so small placement inputs stay gentle.
 const cruiseGain=precision?1:1+.45*smooth(longitudinal,.3,.9);
 const commandedForward=longitudinal*speed*cruiseGain;
 const forwardTarget=longitudinal<-.02?commandedForward:Math.max(commandedForward,Math.min(speed*1.45,Math.max(0,forward))*bankHold);
 const sideTarget=lateral*speed*(1-coordination)/norm;
 pitch+=(-clamp(forwardTarget/speed,-1,1)*((precision?5:18)*Math.PI/180)-pitch)*attitudeBlend;
 // Coordinated turn: omega = g*tan(bank)/airspeed. Fade out near hover and limit rate.
 const turn=moving?clamp(9.81*Math.tan(roll)/Math.max(3,forward),-.9,.9)*coordination*dt:0;
 const ct=Math.cos(turn),st=Math.sin(turn);
 const nextVx=vx*ct+vz*st,nextVz=-vx*st+vz*ct;
 heading+=turn-(moving?manualYaw*.85*dt:0);
 const ch=Math.cos(heading),sh=Math.sin(heading);
 const worldX=sideTarget*ch-forwardTarget*sh,worldZ=-sideTarget*sh-forwardTarget*ch;
 // Ease out of fast cruise; deliberate reverse input and precision hover retain braking authority.
 const easing=softCruise&&!precision&&moving&&longitudinal>=-.02&&forward>forwardTarget;
 const brakingBlend=easing?1-Math.pow(1-blend,1-.68*smooth(forward,4,15)):blend;
 vx=nextVx+(worldX-nextVx)*brakingBlend;
 vz=nextVz+(worldZ-nextVz)*brakingBlend;
 return {vx,vz,heading,roll,pitch,brakingBlend,turnRate:dt>0?turn/dt:0,command:{x:lateral*ch-longitudinal*sh,z:-lateral*sh-longitudinal*ch,strength:Math.min(1,Math.hypot(lateral,longitudinal)),precision}};
}
import * as goldenContract from './medevac-mission.mjs?v=jobs3';
import * as shoalContract from './shoal-mission.mjs?v=jobs3';
import * as avalancheContract from './avalanche-mission.mjs?v=jobs3';
import * as smokeContract from './smoke-mission.mjs?v=jobs3';
export async function fly(id,level,air,s,events,forceClassic=false,missionOptions={}){
 const practice=events.practice===true,recoveryMission=id===15&&!!missionOptions.recoveryJob,recoveryPoint=recoveryMission?recoverySite(missionOptions.recoveryJob,level[3]):null;
 const crewMission=id===17;
 let crew=crewMission?crewOps.crewState(floodProfile(s.craft,air[2])):null;
 const crewSites=crewMission?[crewOps.crewCamp,crewOps.crewSafePad,crewOps.crewOptional]:[];
 const medevacMission=id===16;let medevacThreatFx=null;
 let medevac=medevacMission?medevacState(floodProfile(s.craft,air[2])):null,threat=medevacThreatState(),threatZone=null,medevacWheelsUp=false;
 const medevacSites=medevacMission?[...medevacPads,medevacHospital,medevacClinic]:[];
 const nearMedevacPad=(x,z,r=32)=>crewSites.some(p=>Math.hypot(x-p.x,z-p.z)<r)||medevacSites.some(p=>Math.hypot(x-p.x,z-p.z)<r);
 const goldenHour=id===18,shoalMission=id===19,avalancheMission=id===20,smokeLine=id===21;
 let goldenStage=0,shoalStage=0,avalancheStage=0,chargesLeft=avalancheContract.avalanchePlan.charges,pendingCharge=null,avalancheSlides=[],avalancheRings=[],shoalKeeper=null,smokeStage=0,lastFireWarn=-100;
 const thinAirMission=id===15&&!recoveryMission;let thinAir=thinAirState(),thinAirWarned=false,thinAirTerrainWarning=false,thinGuide=thinAirGuide();
 const industrial=id===9,gridMission=id===11,roofMission=id===3||gridMission,offshore=id===10,cableMission=id===14,nightSearch=id===2,whiteout=id===8,routeChoice=missionOptions.route==='valley'?'valley':'ridge',variation=missionOptions.variation||defaultVariation(id,1),nightRescueMission=id===13,cliffMission=id===4,floodMission=id===7,maydayMission=id===6,rescueMission=id===12||nightRescueMission||cliffMission||floodMission||maydayMission;
 const groupRescue=cliffMission||floodMission||maydayMission;
 const rescueContract=maydayMission?maydayRescue:cliffMission?cliffGroupRescue:floodMission?floodRescue:nightRescueMission?nightRescue:ridgeRescue;let floodY=floodLevel(0);
 const {rescueHospital,rescueState,rescueDestination,rescueScan,rescueHoisted,rescueLanding,rescueBonus,rescuePatient}=rescueContract;
 const allowHandoff=rescueMission&&['Casual','Normal'].includes(s.difficulty);
 let handoff=allowHandoff?events.handoff:null;
 let rescue=handoff?{...handoff.rescue}:rescueMission?rescueState(Math.random,groupRescue?floodProfile(s.craft,air[2]):undefined):null;
 if(groupRescue&&handoff)rescue={...rescue,...floodProfile(s.craft,air[2])};
 const rescueTotal=floodMission?floodTotal:cliffMission?cliffGroupTotal:maydayMission?maydayTotal:3;
 const rescueSites=floodMission?floodPatients:cliffMission?cliffGroupSites(rescue):maydayMission?boatStops:rescueMission?Array.from({length:3},(_,delivered)=>rescuePatient({...rescue,delivered})):[];
 const searchArea=()=>refinedSearchArea(nightRescueMission?nightRescue.searchAreas[rescue.delivered]:rescueContract.lastKnown,rescuePatient(rescue),s.headquarters);
 const broadSearch=()=>rescueMission&&rescue.phase==='search'&&(nightRescueMission||cliffMission||!floodMission&&rescue.delivered===2);
 const {rooftopJobs,rooftopState,rooftopAttach,rooftopRelease,rooftopSettlement,roofSurface}=gridMission?{rooftopJobs:gridContract.gridJobs,rooftopState:gridContract.gridState,rooftopAttach:gridContract.gridAttach,rooftopRelease:gridContract.gridRelease,rooftopSettlement:gridContract.gridSettlement,roofSurface:gridContract.gridSurface}:roofContract;let offshoreStage=0,ship=offshore?shipPose(0):null;
 let roofState=roofMission?rooftopState():null;const roofErrors=[];
 const difficulty=({Casual:{wind:.55,pickup:10,placement:6,damping:2.5,burn:.75,load:.65,reward:1,landing:4.5},Normal:{wind:1,pickup:6,placement:4,damping:1.35,burn:1,load:1,reward:1.25,landing:3.5},Advanced:{wind:1.45,pickup:3,placement:2,damping:.7,burn:1.15,load:1.2,reward:1.5,landing:2.8},Simulation:{wind:1.8,pickup:1.5,placement:1,damping:.35,burn:1.3,load:1.35,reward:2,landing:2.2}})[s.difficulty]||{wind:1,pickup:6,placement:4,damping:1.35,burn:1,load:1,reward:1.25,landing:3.5};
 const region=['mountain','forest','coast','city'].indexOf(level[3]),expanded=expandedRegion(region,industrial)&&!recoveryMission&&!thinAirMission;
 const field=document.querySelector('#flight');field.hidden=false;field.className=s.swapped?'swapped':'';
 field.innerHTML='<div class="hud"><div class="flight-mission"><b>'+level[0].toUpperCase()+'</b> <span id="stage"></span></div><div id="instruments"><span id="flightHeading">HDG 000°</span><span id="flightWind">WIND —</span><span id="flightSignal" hidden>SIG —</span></div><button id="cameraView" aria-label="Change camera view">📷</button><button id="flightSoundToggle"></button><button id="flightOptions" aria-label="Flight options">Options</button><button id="pause" aria-label="Pause flight">Ⅱ</button></div><div class="flight-readouts" role="group" aria-label="Flight speed, height and fuel"><div><span>GROUND SPEED</span><strong id="flightGroundSpeed">0 mph</strong></div><div><span>ALTITUDE AGL</span><strong id="flightAltitude">0 ft</strong></div><div class="flight-fuel"><span>FUEL</span><strong id="flightFuel">— gal</strong></div></div><div id="winchStatus" class="winch-status" role="group" aria-label="Winch pickup status" hidden></div><div class="flighttip"></div><div class="pad">'+[['↑','w'],['←','a'],['↓','s'],['→','d']].map(([n,k])=>'<button aria-label="Move '+({w:'forward',a:'left',s:'back',d:'right'})[k]+'" data-key="'+k+'">'+n+'</button>').join('')+'</div><div class="flightactions">'+[['Lift +','e'],['Descend −','q'],['Winch','r'],['Winch','c']].map(([n,k])=>'<button data-key="'+k+'" class="'+(k==='r'||k==='c'?'accent':'')+'">'+n+'</button>').join('')+'</div>';
 const loading=document.createElement('div');loading.style.cssText='position:absolute;inset:0;display:grid;place-items:center;background:#15232a;color:white;z-index:100;font:600 16px system-ui';loading.textContent='Starting flight graphics…';field.append(loading);
 let engine;try{engine=await selectEngine(forceClassic?'Classic WebGL':s.engine||'Auto')}catch{field.innerHTML='<div class="modalback"><section class="modal" style="color:#253029"><h2>3D graphics unavailable</h2><p class="copy">Open this game in a browser with WebGL enabled to fly.</p><button class="secondary">Operations deck</button></section></div>';field.querySelector('button').onclick=()=>{field.hidden=true;field.innerHTML=''};return}
 loading.remove();const {T,renderer}=engine;
 const qualityLevels={Low:{pixel:.8,shadow:0,detail:0},Medium:{pixel:1.15,shadow:0,detail:1},High:{pixel:1.65,shadow:1024,detail:2},Ultra:{pixel:2,shadow:2048,detail:3}};
 let quality=qualityLevels[s.graphics]||qualityLevels.High;
 renderer.setPixelRatio(Math.min(devicePixelRatio,quality.pixel));if(renderer.shadowMap)renderer.shadowMap.type=engine.modern?T.PCFShadowMap:T.PCFSoftShadowMap;field.prepend(renderer.domElement);
 if(T.ACESFilmicToneMapping!==undefined){renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;}
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.1,thinAirMission?5200:industrial?4000:expanded?3000:1800);let weather=avalancheMission?'Snow':(missionOptions.contractWeather||(s.weather==='Regional'?level[4]:s.weather));let forecast=weatherPlan(id,weather,s.difficulty);const hq=headquartersEffects(s.headquarters),hqPlots=headquartersPlots(s.headquarters);let plannedFault=practice||recoveryMission||thinAirMission||medevacMission?null:maintainedFault(faultPlan(s.difficulty,Math.random,missionOptions.trackCondition===false?1:conditionRisk(s.fleetCare,s.craft)),s.headquarters);let activeFault=null,airborneSeconds=0;
 const sky=weather==='Storm'?0x788798:weather==='Fog'?0xb8c8c3:weather==='Smoke'?0xb59a7f:region===2?0xb3d7e0:0xbbd8e4;
 scene.background=new T.Color(sky);scene.fog=new T.FogExp2(sky,(weather==='Fog'?.014:weather==='Storm'?.009:weather==='Smoke'?.0125:avalancheMission?.0045:thinAirMission?.00045:expanded&&!nightSearch&&!nightRescueMission?.00135:.0022)*(1+(variation.visibilityPenalty||0)));
 const hemi=new T.HemisphereLight(0xfff8e5,0x869985,2.0);scene.add(hemi);const sun=new T.DirectionalLight(0xffedcd,2.5);sun.position.set(-35,72,30);scene.add(sun,sun.target);
 sun.shadow.camera.left=-48;sun.shadow.camera.right=48;sun.shadow.camera.top=48;sun.shadow.camera.bottom=-48;sun.shadow.camera.near=.5;sun.shadow.camera.far=200;sun.shadow.bias=-.00015;sun.shadow.normalBias=.045;
 const detail=new T.Group(),ultraDetail=new T.Group();scene.add(detail,ultraDetail);
 let visualSeed=291+id*113;function vr(){visualSeed=(Math.imul(visualSeed,1664525)+1013904223)>>>0;return visualSeed/4294967296}
 const textures=[];
 function canvasTexture(w,h,paint){const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d');if(!ctx)return null;paint(ctx,w,h);const tex=new T.CanvasTexture(canvas);if(T.SRGBColorSpace)tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,(renderer.capabilities?.getMaxAnisotropy?.()??renderer.getMaxAnisotropy?.()??1));textures.push(tex);return tex}
 const groundTex=canvasTexture(256,256,(g,w,h)=>{g.fillStyle='#bdbdbd';g.fillRect(0,0,w,h);for(let i=0;i<11000;i++){const shade=Math.round(120+vr()*105);g.fillStyle='rgb('+shade+','+shade+','+shade+')';g.fillRect(vr()*w,vr()*h,1+vr()*3,1+vr()*3)}for(let i=0;i<260;i++){g.strokeStyle='rgba(45,48,39,.13)';g.beginPath();const x=vr()*w,y=vr()*h;g.moveTo(x,y);g.lineTo(x+(vr()-.5)*8,y+vr()*8);g.stroke()}});
 if(groundTex){groundTex.wrapS=groundTex.wrapT=T.RepeatWrapping;groundTex.repeat.set(105,105)}
 const waterTex=canvasTexture(256,256,(g,w,h)=>{g.fillStyle='#9aaeb5';g.fillRect(0,0,w,h);for(let i=0;i<450;i++){g.strokeStyle=i%4===0?'rgba(241,255,255,.4)':'rgba(33,83,100,.2)';g.lineWidth=.5+vr()*1.8;const x=vr()*w,y=vr()*h;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+7,y-3,x+15+vr()*16,y);g.stroke()}});
 if(waterTex){waterTex.wrapS=waterTex.wrapT=T.RepeatWrapping;waterTex.repeat.set(14,18)}
 const cloudTex=canvasTexture(128,128,(g,w,h)=>{const d=g.createRadialGradient(64,64,5,64,64,64);d.addColorStop(0,'rgba(255,255,255,.82)');d.addColorStop(.45,'rgba(255,255,255,.47)');d.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=d;g.fillRect(0,0,w,h)});
 const clouds=new T.Group();scene.add(clouds);if(cloudTex){const cm=new T.SpriteMaterial({map:cloudTex,transparent:true,depthWrite:false,opacity:.62,fog:true});for(let j=0;j<30;j++){const cloud=new T.Sprite(cm);cloud.position.set((vr()-.5)*(thinAirMission?2600:1100),thinAirMission?560+vr()*300:90+vr()*65,(vr()-.5)*1100);cloud.scale.set(70+vr()*100,20+vr()*34,1);clouds.add(cloud)}}
 const lightning=new T.PointLight(0xc6dcff,0,300);lightning.position.set(0,110,-80);scene.add(lightning);
 const mats=new Map();function mat(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,flatShading:true}));return mats.get(c)}
 function mesh(g,c,x,y,z,p=scene){let m=new T.Mesh(g,mat(c));m.position.set(x,y,z);p.add(m);return m}
 const cube=new T.BoxGeometry(1,1,1),orb=new T.SphereGeometry(1,16,12),pine=new T.ConeGeometry(1,1,6);
 function box(c,x,y,z,w,h,d,p){let m=mesh(cube,c,x,y,z,p);m.scale.set(w,h,d);return m}
 function ell(c,x,y,z,w,h,d,p){let m=mesh(orb,c,x,y,z,p);m.scale.set(w,h,d);return m}
 function tube(p,a,b,r,c){let v=new T.Vector3(...a),w=new T.Vector3(...b),d=w.clone().sub(v);let m=mesh(new T.CylinderGeometry(r,r,d.length(),8),c,0,0,0,p);m.position.copy(v.addScaledVector(d,.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m}
 let seed=152+id;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 const forwardBase=missionForwardBase(s.forwardBases,id),forwardStart=launchForwardBase(s.forwardBases,id,missionOptions.forwardLaunch);
 const world=thinAirMission?{minX:-1500,maxX:1500,minZ:-1500,maxZ:1200,scale:.4}:industrial?{minX:-1520,maxX:1520,minZ:-1520,maxZ:1520,scale:.4}:expanded?regionalBounds:{minX:-440,maxX:440,minZ:id===0?-625:-535,maxZ:280,scale:.4};
 const plant={x:600,z:-650},pumpSite={x:622,z:-650},pumpDrop={x:27,z:0};
 const routes=[[-10,-86],[28,-96],[-80,-300],[110,-235],[-158,-340],[148,-345],[172,-340],[205,-385],[-410,-495],[350,-650]];
 const [tx0,tz0]=crewMission?[crewOps.crewCamp.x,crewOps.crewCamp.z]:medevacMission?[medevacPads[0].x,medevacPads[0].z]:thinAirMission?[thinAirSites.lower.x,thinAirSites.lower.z]:recoveryMission?[recoveryPoint.x,recoveryPoint.z]:maydayMission?[rescuePatient(rescue).x,rescuePatient(rescue).z]:rescueMission?[rescueSites[0].x,rescueSites[0].z]:cableMission?[cableStops[0].x,cableStops[0].z]:offshore?[shoreCargo.x,shoreCargo.z]:roofMission?[roofState.destination.x,roofState.destination.z]:goldenHour?[goldenContract.crashSite.x,goldenContract.crashSite.z]:shoalMission?[shoalContract.harbor.x,shoalContract.harbor.z]:avalancheMission?[avalancheContract.slopes[0].x,avalancheContract.slopes[0].z]:smokeLine?[smokeContract.pickup.x,smokeContract.pickup.z]:routes[id]||routes[0],target={x:tx0+(nightSearch?(variation.searchOffset?.x||0):0),z:tz0+(nightSearch?(variation.searchOffset?.z||0):0)},waterSource={x:-95,z:-155};
 const routePlan=whiteout?whiteoutRoute(routeChoice,(missionOptions.contractWeather||(s.weather==='Regional'?level[4]:s.weather))):null,ridgePass=routePlan?.pass||{x:-255,z:-300},aidStation={x:230,z:40},optionalRescue={x:320,z:-420};
 const earlyRoutes=[[[tx0,tz0],[-185,-595]],[[tx0,tz0],[90,-390]],[[tx0,tz0],[-145,-110]],[[tx0,tz0],[-145,-350]]];
 const stops=id===6?boatStops.map(p=>[p.x,p.z]):cableMission?cableStops.map(({x,z})=>[x,z]):roofMission?[[tx0,tz0]]:earlyRoutes[id]||[[tx0,tz0]],multi=stops.length>1,collectTogether=id===0||id===2||id===6||cableMission;
 let midnight=nightSearch?midnightState(floodProfile(s.craft,air[2])):null;
 let stopIndex=0,delivered=0,carried=0,located=!nightSearch&&(!rescueMission||rescue.phase==='pickup'),missionStage=0,fuelWarning=false;
 const searchZone=()=>({x:target.x+19,z:target.z+18});
 const reserved=(px,pz)=>(roofMission&&rooftopJobs.some(j=>Math.hypot(px-j.pickup.x,pz-j.pickup.z)<23||Math.hypot(px-j.drop.x,pz-j.drop.z)<25))||stops.some(([sx,sz])=>Math.hypot(px-sx,pz-sz)<(id===3?24:19))||cableMission&&cableTowers.some(t=>Math.hypot(px-t.x,pz-t.z)<25);
 const fireMission=id===5,boatMission=id===6,truckMission=industrial||roofMission||offshore||smokeLine,cargoMission=id===1||roofMission||fireMission||truckMission;
 let loadKg=goldenHour||avalancheMission?0:shoalMission?shoalContract.crateKg:smokeLine?smokeContract.smokePlan.pumpKg:medevacMission?110:recoveryMission?85*missionOptions.recoveryJob.people:(rescueMission||cableMission)?110:offshore?950:roofMission?roofState.job.kg:industrial?750:([85,260,100,180,115,220,110,820][id]||85);
 const fireProfile=fireMission?fireAircraft(s.craft,air[2]):null;let fire=fireMission?fireState():crewMission?crewOps.crewFireStart():null,fireSelected=0,lakeSelected=0,fireFill=0,fireStep=0;if(fireMission)loadKg=fireProfile.kg;
 const rules=difficulties[s.difficulty]||difficulties.Normal;
 const depot={x:-150,z:-190};let depotDelivered=false,landingSpeed=0,sinkRate=0;
 let industrialStage=0,optionalDone=false,maxSwing=0,precisionError=Infinity,lastSwingWarning=-100,approachCalled=false,releaseReady=false;
 const baseGrade=region===3?0:region===2?3.3:6.6;
 const bump=(x,z,cx,cz,sx,sz,h)=>h*Math.exp(-(((x-cx)/sx)**2+((z-cz)/sz)**2));
 // Keep the apron wider than the pad plus a full terrain-grid diagonal.
 const creekX=z=>-20+(z+90)*.36+12*Math.sin((z+90)*.022);
 const timber=id===1,camp={x:-172,z:-180};const personWinch=!cargoMission&&!industrial&&!timber&&!goldenHour&&!avalancheMission;
 function naturalHeight(x,z){
  if(thinAirMission)return thinAirTerrain(x,z,baseGrade+.5);
  if(region===3)return 0;
  const broad=Math.sin(x*.012+z*.009)*5.5+Math.cos(z*.016-x*.008)*3.5;
  const rolling=Math.sin(x*.037+z*.027)*2.6+Math.cos(z*.065)*1.4;
  const hills=region===0?Math.max(0,Math.sin(x*.009-z*.014))*Math.min(16,Math.abs(x)*.055):0;
  let natural=6.8+broad+rolling+hills;
  if(id===0){
   const valley=Math.min(1,Math.max(0,(-z-95)/490));
   natural+=valley*24+bump(x,z,-174,-596,38,42,16);
   if(z<-65)natural=T.MathUtils.lerp(5+valley*21,natural,T.MathUtils.smoothstep(Math.abs(x-creekX(z)),5,23));
  }
  if(floodMission)natural=floodTerrain(x,z,natural);
  if(cliffMission)natural+=bump(x,z,-190,-340,110,125,45)+bump(x,z,350,-425,95,120,33)+bump(x,z,-350,-510,95,90,39);
  if(rescueMission&&!maydayMission){if(!nightRescueMission&&!floodMission&&!cliffMission)natural+=bump(x,z,-185,-295,95,110,32)+bump(x,z,-320,-380,85,100,43)+bump(x,z,15,-355,85,95,28);if(!floodMission)for(const p of rescueSites){const h=cliffMission?p.elevation:nightRescueMission?9:18+Math.max(0,-p.z-200)*.075;natural=T.MathUtils.lerp(h,natural,T.MathUtils.smoothstep(Math.hypot(x-p.x,z-p.z),cliffMission?8:10,cliffMission?29:24));}natural=T.MathUtils.lerp(10,natural,T.MathUtils.smoothstep(Math.hypot(x-rescueHospital.x,z-rescueHospital.z),19,35));}
  if(id===1)natural+=bump(x,z,155,-245,90,75,9)-bump(x,z,-80+22*Math.sin(z*.019),-155,24,195,19);
  if(id===4&&!cliffMission)natural+=bump(x,z,-220,-340,94,115,66)+bump(x,z,-85,-390,30,95,30)-bump(x,z,-105,-275,24,82,12);
  if(id===5||smokeLine)natural=T.MathUtils.lerp(natural,-4,1-T.MathUtils.smoothstep(Math.hypot((x-waterSource.x)/1.25,z-waterSource.z),36,58));
  if(avalancheMission)natural+=bump(x,z,0,-475,250,85,30)+bump(x,z,-200,-440,85,65,12)+bump(x,z,190,-445,85,65,10);
  if(id===6)natural+=bump(x,z,-110,-210,55,100,14);
  if(whiteout)natural+=bump(x,z,-315,-305,48,135,56)+bump(x,z,-175,-305,48,135,56)+bump(x,z,-410,-495,47,42,28);
  if(industrial){natural+=bump(x,z,-430,-790,260,170,48)+bump(x,z,320,-250,350,190,43)+bump(x,z,600,-1250,230,180,45);for(const p of [target,plant,pumpSite,pumpDrop])natural=T.MathUtils.lerp(6.6,natural,T.MathUtils.smoothstep(Math.hypot(x-p.x,z-p.z),24,55))}
  if(region===2){const coast=28+Math.sin(z*.012)*12;natural=T.MathUtils.lerp(natural*.48,-4,T.MathUtils.smoothstep(x,coast-9,coast+9))}
  if(timber)natural=T.MathUtils.lerp(9,natural,T.MathUtils.smoothstep(Math.hypot(x-camp.x,z-camp.z),20,35));
  const blend=T.MathUtils.smoothstep(Math.hypot(x,z),15,32);
  let result=T.MathUtils.lerp(baseGrade,natural,blend);for(const p of hqPlots){const d=Math.hypot(x-p.x,z-p.z);if(d<17)result=T.MathUtils.lerp(baseGrade,result,T.MathUtils.smoothstep(d,10,17));}return result;
 }
 const forwardGround=forwardBase?Math.max(baseGrade,naturalHeight(forwardBase.x,forwardBase.z)):0;
 function rawHeight(x,z){let h=naturalHeight(x,z);if(expanded)h=regionalHeight(region,x,z,h);if(medevacMission||crewMission){for(const p of (crewMission?crewSites:medevacSites)){const d=Math.hypot(x-p.x,z-p.z);if(d<32)h=T.MathUtils.lerp(8,h,T.MathUtils.smoothstep(d,17,32));}}if(fireMission){for(const p of fireZones){const d=Math.hypot(x-p.x,z-p.z);if(d<45)h=T.MathUtils.lerp(Math.max(5,h),h,T.MathUtils.smoothstep(d,25,45));}}if(maydayMission){const d=Math.hypot(x-rescueHospital.x,z-rescueHospital.z);h=T.MathUtils.lerp(6,h,T.MathUtils.smoothstep(d,20,35));}if(nightSearch){const d=Math.hypot(x-midnightHospital.x,z-midnightHospital.z);h=T.MathUtils.lerp(6,h,T.MathUtils.smoothstep(d,20,35));}if(recoveryMission){const d=Math.hypot(x-target.x,z-target.z);if(d<32)h=T.MathUtils.lerp(Math.max(baseGrade,naturalHeight(target.x,target.z)),h,T.MathUtils.smoothstep(d,20,32));}if(goldenHour){const c=goldenContract.crashSite,hp=goldenContract.hospital;h=T.MathUtils.lerp(baseGrade,h,T.MathUtils.smoothstep(Math.hypot(x-c.x,z-c.z),16,34));if(Math.abs(x-hp.x)<34&&Math.abs(z-hp.z)<30)h=baseGrade;}
 if(avalancheMission&&Math.abs(x)<=avalancheContract.road.maxX+15){const d=Math.abs(z-avalancheContract.road.z);h=T.MathUtils.lerp(baseGrade+.4,h,T.MathUtils.smoothstep(d,avalancheContract.road.halfWidth+2,avalancheContract.road.halfWidth+14));}
 if(smokeLine){const p=smokeContract.pickup,q=smokeContract.drop;h=T.MathUtils.lerp(baseGrade+1.2,h,T.MathUtils.smoothstep(Math.hypot(x-p.x,z-p.z),12,26));h=T.MathUtils.lerp(baseGrade+1.6,h,T.MathUtils.smoothstep(Math.hypot(x-q.x,z-q.z),13,30));}
 if(!forwardBase)return h;const d=Math.hypot(x-forwardBase.x,z-forwardBase.z);return d>=32?h:T.MathUtils.lerp(forwardGround,h,T.MathUtils.smoothstep(d,20,32));}
 // Match the actual triangulated ground, rather than an analytic height that can float above or below a triangle.
 function height(x,z){return terrainHeight(x,z,rawHeight,expanded,industrial||thinAirMission?8:4);}
 const waterAt=(x,z,h=height(x,z))=>((region===2||fireMission||smokeLine||id===1)&&h<-.2)||(expanded&&newWater(region,x,z,h))||(floodMission&&floodWet(x,z,h,floodY));
 const terrain=new T.PlaneGeometry(industrial||thinAirMission?3200:1280,industrial||thinAirMission?3200:1280,industrial||thinAirMission?400:320,industrial||thinAirMission?400:320);terrain.rotateX(-Math.PI/2);let pos=terrain.attributes.position,cols=[];const col=new T.Color(),alpineRock=new T.Color(0x62676e),alpineSnow=new T.Color(0xe4e9ef),alpineGrass=new T.Color(0x62765c);for(let i=0;i<pos.count;i++){let x=pos.getX(i),z=pos.getZ(i),h=height(x,z);pos.setY(i,h);col.set(avalancheMission?0xd7e1e5:id===0&&z<-65&&Math.abs(x-creekX(z))<5.5?0x4196aa:region===3?(Math.abs(x%48)<5||Math.abs(z%48)<5?0x545b60:0x96958a):waterAt(x,z,h)?0x27677d:(thinAirMission?h>baseGrade+650:id===4&&h>38||expanded&&region===0&&h>58)?0xc8d5dc:(thinAirMission?h>baseGrade+420:id===4&&h>24||expanded&&region===0&&h>36)?0x78828b:fireMission&&Math.hypot(x-target.x,z-target.z)<33?0x51463b:region===2?0xb5aa7a:region===1?0x66855a:0x8c9975);if(thinAirMission){const relief=h-baseGrade,rock=T.MathUtils.smoothstep(relief,210,450),slope=Math.hypot(rawHeight(x+8,z)-rawHeight(x-8,z),rawHeight(x,z+8)-rawHeight(x,z-8))/16,snow=T.MathUtils.smoothstep(relief+45*Math.sin(x*.027+z*.013)-Math.max(0,slope-1.4)*155,650,830);col.copy(alpineGrass).lerp(alpineRock,rock).lerp(alpineSnow,snow);}const variation=.94+.055*Math.sin(x*.045+z*.018)+.045*Math.cos(z*.071-x*.024)+rand()*.035;col.multiplyScalar(variation);cols.push(col.r,col.g,col.b)}terrain.setAttribute('color',new T.Float32BufferAttribute(cols,3));terrain.computeVertexNormals();const terrainMat=new T.MeshStandardMaterial({vertexColors:true,flatShading:false,roughness:.96,map:avalancheMission?null:groundTex});const groundMesh=new T.Mesh(terrain,terrainMat);groundMesh.receiveShadow=true;scene.add(groundMesh);
 // Eight exterior tiles keep the original four-meter grid and use 16 m spacing in each outer axis.
 if(expanded){for(const tile of outerTiles()){
  const geo=new T.PlaneGeometry(tile.maxX-tile.minX,tile.maxZ-tile.minZ,tile.nx,tile.nz);geo.rotateX(-Math.PI/2);geo.translate((tile.minX+tile.maxX)/2,0,(tile.minZ+tile.maxZ)/2);const p=geo.attributes.position,colors=[];
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=rawHeight(x,z);p.setY(i,h);col.set(avalancheMission?0xd2dfe4:waterAt(x,z,h)?0x27677d:region===0&&h>58?0xc8d5dc:region===0&&h>36?0x78828b:region===2?0xb5aa7a:region===1?0x66855a:0x8c9975);col.multiplyScalar(.95+.055*Math.sin(x*.045+z*.018)+.045*Math.cos(z*.071-x*.024));colors.push(col.r,col.g,col.b);}
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();const m=new T.Mesh(geo,terrainMat);m.receiveShadow=true;scene.add(m);
 }}
 // Irregular rock faces share a single draw call across the mountain range.
 const ridgePositions=[],ridgeColors=[];
 const ridgeClusters=thinAirMission?[]:region===0?[[-475,-330],[-460,145],[165,-520],[430,-250]]:region===1?[[-490,-260],[320,-520]]:region===2?[[-485,-300],[-460,190]]:[];
 for(let i=0;i<ridgeClusters.length*(region===0?9:7);i++){
  const cluster=ridgeClusters[Math.floor(i/(region===0?9:7))];
  let cx=cluster[0]+(rand()-.5)*145,cz=cluster[1]+(rand()-.5)*160,h=25+rand()*(region===0?86:30),w=37+rand()*48;
  let rings=[],segments=9,tipOffset=(rand()-.5)*w*.65,profile=Array.from({length:segments},()=>.7+rand()*.55);
  for(let band=0;band<5;band++){let t=[0,.36,.63,.83,1][band],ring=[];
   for(let j=0;j<segments;j++){let ang=j/segments*Math.PI*2+.11*band,rad=w*(1-t)*profile[j]*(.85+rand()*.3);
    ring.push([cx+Math.cos(ang)*rad+tipOffset*t,height(cx,cz)-5+h*t+(band>0&&band<4?(rand()-.5)*h*.13:0),cz+Math.sin(ang)*rad])}rings.push(ring)}
  for(let band=0;band<4;band++)for(let j=0;j<segments;j++){let k=(j+1)%segments;
   for(let tri of [[rings[band][j],rings[band+1][j],rings[band][k]],[rings[band][k],rings[band+1][j],rings[band+1][k]]]){
    ridgePositions.push(...tri.flat());col.set(region===0&&band>=2?(band===3?0xe2eded:rand()>.33?0xcbd8d7:0x869499):band===0?0x687f78:0x80908d).multiplyScalar(.86+rand()*.16);
    for(let q=0;q<3;q++)ridgeColors.push(col.r,col.g,col.b)
   }
  }
 }
 const ridges=new T.BufferGeometry();ridges.setAttribute('position',new T.Float32BufferAttribute(ridgePositions,3));ridges.setAttribute('color',new T.Float32BufferAttribute(ridgeColors,3));ridges.computeVertexNormals();if(!expanded)scene.add(new T.Mesh(ridges,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true})));else ridges.dispose();
 // Instance the forest canopy to keep the scene inexpensive on touch devices.
 const trees=[],blocks=[];for(let i=0;i<(region===3?1250:2500);i++){let x=(rand()-.5)*(thinAirMission?2800:780),z=(rand()-.55)*(thinAirMission?2600:770);if(thinAirMission&&(height(x,z)>baseGrade+420||Object.values(thinAirSites).some(p=>Math.hypot(x-p.x,z-p.z)<30)))continue;if(nearMedevacPad(x,z)||(fireMission&&fireZones.some(p=>Math.hypot(x-p.x,z-p.z)<27))||(nightSearch&&Math.hypot(x-midnightHospital.x,z-midnightHospital.z)<35)||(rescueMission&&(rescueSites.some(p=>Math.hypot(x-p.x,z-p.z)<22)||Math.hypot(x-rescueHospital.x,z-rescueHospital.z)<32))||(timber&&(Math.hypot(x-camp.x,z-camp.z)<28||Math.abs(z+180)<8&&x>-190&&x<40))||(id===0&&z<-65&&Math.abs(x-creekX(z))<11)||Math.hypot(x,z)<25||industrial&&Math.hypot(x-pumpDrop.x,z-pumpDrop.z)<22||Math.hypot(x-target.x,z-target.z)<(fireMission?34:roofMission||truckMission?24:id<4?17:10)||whiteout&&Math.hypot(x-aidStation.x,z-aidStation.z)<24||(multi||roofMission)&&reserved(x,z)||id<4&&Math.abs(x)<13&&z<25&&z>target.z-22||(goldenHour&&(Math.hypot(x-goldenContract.crashSite.x,z-goldenContract.crashSite.z)<34||Math.abs(z+200)<16&&x>-292&&x<-56||Math.abs(x-goldenContract.hospital.x)<34&&Math.abs(z-goldenContract.hospital.z)<30))||(avalancheMission&&(Math.abs(z-avalancheContract.road.z)<12||avalancheContract.slopes.some(p=>Math.hypot(x-p.x,z-p.z)<p.radius+14)))||(smokeLine&&(height(x,z)<1||Math.hypot(x-smokeContract.pickup.x,z-smokeContract.pickup.z)<30||Math.hypot(x-smokeContract.drop.x,z-smokeContract.drop.z)<34||Math.hypot(x-smokeContract.fire.x,z-smokeContract.fire.z)<52))||region===2&&(x>24||height(x,z)<0)||fireMission&&height(x,z)<1||floodMission&&floodWet(x,z,height(x,z),floodLevel(300)))continue;let h=3+rand()*8;if(region===3){if(!gridMission&&i%9===0){x=Math.round(x/24)*24;z=Math.round(z/24)*24;if(Math.abs(x)>20&&!(id===7&&Math.hypot(x-depot.x,z-depot.z)<25)&&!((multi||roofMission)&&reserved(x,z))&&!blocks.some(b=>b.x===x&&b.z===z))blocks.push({x,z,h:h*1.8})}}else trees.push({x,z,h})}
 // Clear installed facility plots after world generation to keep the random sequence stable.
 for(const items of [trees,blocks])for(let j=items.length-1;j>=0;j--)if(hqPlots.some(p=>Math.hypot(items[j].x-p.x,items[j].z-p.z)<15)||(forwardBase&&Math.hypot(items[j].x-forwardBase.x,items[j].z-forwardBase.z)<27)||(recoveryMission&&Math.hypot(items[j].x-target.x,items[j].z-target.z)<29))items.splice(j,1);
 if(whiteout){for(const deg of [5,90,140,190,240,285,330]){const a=deg*Math.PI/180,r=9.7+rand()*1.1,tx=target.x+Math.cos(a)*r,tz=target.z+Math.sin(a)*r;trees.push({x:tx,z:tz,h:7.5+rand()*3.5})}}
 if(expanded){let outerSeed=(id+1)*928371;const outerRandom=()=>{outerSeed=(Math.imul(outerSeed,1664525)+1013904223)>>>0;return outerSeed/4294967296;};trees.push(...exteriorTrees(region,height,outerRandom).filter(t=>!nearMedevacPad(t.x,t.z)&&(!nightSearch||Math.hypot(t.x-midnightHospital.x,t.z-midnightHospital.z)>=35)&&(!maydayMission||Math.hypot(t.x-rescueHospital.x,t.z-rescueHospital.z)>=35)&&(!fireMission||!fireZones.some(p=>Math.hypot(t.x-p.x,t.z-p.z)<32))));}
 const treeIndex=makeTreeIndex(trees);
 const dummy=new T.Object3D();for(let j=0;j<2;j++){let inst=new T.InstancedMesh(pine,mat(j?0x3e6859:0x355c4d),trees.length);trees.forEach(({x,z,h},i)=>{dummy.position.set(x,height(x,z)+h*(j?.68:.43),z);dummy.scale.set(h*(j?.23:.32),h*(j?.65:.8),h*(j?.23:.32));dummy.rotation.set(0,0,0);dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix);inst.setColorAt(i,new T.Color().setHSL(.27+vr()*.08,.13+vr()*.13,.64+vr()*.32))});scene.add(inst)}
 if(trees.length){const trunks=new T.InstancedMesh(new T.CylinderGeometry(.19,.3,1,6),mat(0x6d5240),trees.length);const third=new T.InstancedMesh(pine,mat(id===4?0xa1b5b3:0x466c49),trees.length);trees.forEach(({x,z,h},i)=>{const g=height(x,z);dummy.rotation.set(0,vr()*6.28,0);dummy.position.set(x,g+h*.24,z);dummy.scale.set(h*.45,h*.48,h*.45);dummy.updateMatrix();trunks.setMatrixAt(i,dummy.matrix);dummy.position.set(x,g+h*.83,z);dummy.scale.set(h*.14,h*.39,h*.14);dummy.updateMatrix();third.setMatrixAt(i,dummy.matrix)});detail.add(trunks,third)}
 if(region!==3){const grassCount=1800,grass=new T.InstancedMesh(new T.ConeGeometry(.23,.6,3),mat(id===4?0xb7c4b9:0x829453),grassCount);for(let i=0;i<grassCount;i++){let gx=(vr()-.5)*680,gz=(vr()-.6)*650,gh=height(gx,gz);dummy.position.set(gx,gh+.2,gz);dummy.rotation.set(0,vr()*6.28,(vr()-.5)*.4);const gs=gh<0||Math.hypot(gx,gz)<17||Math.hypot(gx-target.x,gz-target.z)<6?0:.55+vr()*1.1;dummy.scale.setScalar((forwardBase&&Math.hypot(gx-forwardBase.x,gz-forwardBase.z)<23)||(recoveryMission&&Math.hypot(gx-target.x,gz-target.z)<23)?0:gs);dummy.updateMatrix();grass.setMatrixAt(i,dummy.matrix)}ultraDetail.add(grass)}
 dummy.rotation.set(0,0,0);
 blocks.forEach(({x,z,h},j)=>{const building=box(j%3===0?0x9d8e7d:0x768b91,x,h/2,z,7,h,6);building.castShadow=true;building.receiveShadow=true;box(0xaac0c2,x,h,z,7.3,.5,6.3)});
 if(blocks.length){const entries=[];for(const b of blocks)for(let wy=2.2;wy<b.h-1;wy+=2.6)for(let k=-1;k<=1;k++){entries.push([b.x+k*1.8,wy,b.z+3.02,0]);entries.push([b.x+3.52,wy,b.z+k*1.45,Math.PI/2])}const windows=new T.InstancedMesh(cube,new T.MeshStandardMaterial({color:0x8bafbb,metalness:.25,roughness:.28}),entries.length);entries.forEach(([x,y,z,r],i)=>{dummy.position.set(x,y,z);dummy.rotation.set(0,r,0);dummy.scale.set(1.1,1.25,.045);dummy.updateMatrix();windows.setMatrixAt(i,dummy.matrix);windows.setColorAt(i,new T.Color(i%11===0?0xf3d78e:0x829ba7))});detail.add(windows)}
 dummy.rotation.set(0,0,0);
 if(region===3){for(let k=-8;k<=8;k++){box(0xd5caa2,k*48,.045,-140,.18,.03,460);box(0xd5caa2,0,.045,k*48,460,.03,.18)}}
 const waterMaterial=new T.MeshStandardMaterial({color:0x4f9bb1,map:waterTex,roughness:.28,metalness:.12});const waveMarks=[];
 if(region===2){let sea=expanded?box(0x377e97,0,-.12,0,2560,.12,2560):box(0x377e97,235,-.12,-125,430,.12,800);sea.material=waterMaterial;for(let k=0;k<30;k++){let wave=box(0x74a7b6,60+rand()*330,-.045,-505+rand()*735,2+rand()*9,.025,.18);wave.rotation.y=(rand()-.5)*.4;waveMarks.push(wave)}}
 
 if(expanded&&region!==2){const water=box(0x377e97,-915,-.12,0,730,.12,2560);water.material=waterMaterial;}
 const floodWater=floodMission?box(0x427a8b,(floodBounds.minX+floodBounds.maxX)/2,floodY-.06,(floodBounds.minZ+floodBounds.maxZ)/2,floodBounds.maxX-floodBounds.minX,.12,floodBounds.maxZ-floodBounds.minZ):null;if(floodWater)floodWater.material=waterMaterial;
 if(fireMission||smokeLine)ell(0x377e97,waterSource.x,-.12,waterSource.z,48,.12,38).material=waterMaterial;
 if(id===1){for(let rz=-420;rz<=80;rz+=8){const rx=-80+22*Math.sin(rz*.019);if(height(rx,rz)<-.2)box(0x377e97,rx,-.09,rz,13,.1,8.3).material=waterMaterial}}
 if(id===4&&!cliffMission){for(let j=0;j<15;j++){let px=target.x-6+rand()*12,pz=target.z-9+rand()*18;let rock=mesh(new T.DodecahedronGeometry(1,0),0x87949b,px,height(px,pz)-.3,pz);rock.scale.set(1.3+rand(),.7+rand(),1.2+rand())}}
 if(id===7&&!floodMission){for(let j=0;j<3;j++){const bx=target.x-30-j*12,bz=target.z+24;let tank=mesh(new T.CylinderGeometry(4,4,9,20),0xb3b6a8,bx,4.5,bz);mesh(new T.CylinderGeometry(4.2,4.2,.3,20),0x575e60,bx,9.15,bz);blocks.push({x:bx,z:bz,h:9.3})}}
 if(id===2){let lh=height(target.x+12,target.z);mesh(new T.CylinderGeometry(2.3,3,17,12),0xf0e8d6,target.x+12,lh+8.5,target.z);mesh(new T.CylinderGeometry(2.8,2.8,2,12),0xb54132,target.x+12,lh+16,target.z);ell(0xead77d,target.x+12,lh+18,target.z,2.6,1.3,2.6)}
 if(id===1){for(const [sx,sz] of stops){const bx=sx+12,g=height(bx,sz);box(0x876247,bx,g+2,sz,9,4,7);let roof=box(0x3e4b43,bx,g+4.2,sz,10,.6,8);roof.rotation.z=.05;box(0xd3c6a2,bx-4.52,g+1.8,sz,.07,2.5,1.5);box(0xeac273,bx-4.56,g+3,sz-2,.08,.6,1.1);blocks.push({x:bx,z:sz,h:g+4.6})}}
 if(id===7&&!floodMission){for(let j=0;j<6;j++){let bx=target.x+20+j*12;box(0x696e72,bx,3,target.z-16,10,6,13);box(0xe0b54b,bx,6.1,target.z-16,10.2,.2,13.2)}}
 if(region<3){
  const count=region===0?220:80,stones=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),mat(region===2?0xa89e84:0x8c918a),count);
  for(let i=0;i<count;i++){let sx=(rand()-.5)*690,sz=(rand()-.52)*660;if(Math.abs(sx)<16)sx+=sx<0?-20:20;if(Math.hypot(sx,sz)<24||Math.hypot(sx,sz-target.z)<19)sx+=sx<0?-24:24;if(region===2&&height(sx,sz)<0)sx=-Math.abs(sx)-25;let radius=.4+rand()*1.8;dummy.position.set(sx,height(sx,sz),sz);if((forwardBase&&Math.hypot(sx-forwardBase.x,sz-forwardBase.z)<24)||(recoveryMission&&Math.hypot(sx-target.x,sz-target.z)<24))dummy.scale.setScalar(0);else dummy.scale.set(radius*1.4,radius*.67,radius);dummy.rotation.set(rand()*.2,rand()*6,rand()*.2);dummy.updateMatrix();stones.setMatrixAt(i,dummy.matrix)}scene.add(stones)
 }
 // Peripheral villages on graded terrain, with roads conforming to ground.
 if(expanded){const v=villageLayout(region),p=v.center;const verts=[];for(const [dx0,dz0,dx1,dz1] of [[-4,-70,4,42],[-44,-4,44,4]]){const nx=Math.ceil((dx1-dx0)/4),nz=Math.ceil((dz1-dz0)/4);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x0=p.x+dx0+(dx1-dx0)*i/nx,x1=p.x+dx0+(dx1-dx0)*(i+1)/nx,z0=p.z+dz0+(dz1-dz0)*j/nz,z1=p.z+dz0+(dz1-dz0)*(j+1)/nz;for(const [x,z] of [[x0,z0],[x0,z1],[x1,z0],[x1,z0],[x0,z1],[x1,z1]])verts.push(x,height(x,z)+.08,z);}}const road=new T.BufferGeometry();road.setAttribute('position',new T.Float32BufferAttribute(verts,3));road.computeVertexNormals();scene.add(new T.Mesh(road,mat(0x656c65)));for(const b of v.buildings){const g=height(b.x,b.z);box(b.color,b.x,g+b.h/2,b.z,7,b.h,6);const roof=mesh(new T.CylinderGeometry(0,5.6,1.65,4),b.roof,b.x,g+b.h+.76,b.z);roof.rotation.y=Math.PI/4;for(const dx of [-2.05,2.05])box(0x4b6771,b.x+dx,g+b.h*.68,b.z+3.025,1.3,.86,.055);box(0x675d4d,b.x,g+1.02,b.z+3.04,.9,2.04,.07);blocks.push({x:b.x,z:b.z,h:g+b.h+1.6});}}
 // Scenic additions sit away from active approach paths and use the existing terrain.
 if(timber){
  const rz=-180,rx=-80+22*Math.sin(rz*.019);
  for(let side of [-1,1]){
   const edge=rx+side*29,deck=height(edge,rz)+.3;
   for(let n=0;n<9;n++){const bx=edge-side*n*2.2;box(0x866446,bx,deck,rz,2.1,.45,6);if(n%3===0)box(0x62564c,bx,deck-2,rz,1,4,4)}
   for(let x=edge+side*3;side<0?x>camp.x:x<40;x+=side*4)box(0xad9874,x,height(x,rz)+.18,rz,4.2,.35,5.5);
  }
  const g=height(camp.x,camp.z);
  const rim=mesh(new T.RingGeometry(8,8.6,40),0xffc456,camp.x,g+.08,camp.z);rim.rotation.x=-Math.PI/2;
  box(0x8d603d,camp.x-13,g+2,camp.z,7,4,8);box(0xa44229,camp.x-13,g+4.2,camp.z,8,.6,9);
  blocks.push({x:camp.x-13,z:camp.z,h:g+4.5});
  for(const offset of [-4,0,4]){const px=camp.x+offset,pz=camp.z-11;box(0xf39537,px,g+1,pz,.6,1.4,.5);ell(0xe6b38b,px,g+1.9,pz,.28,.3,.26)}
 }

 if(region===2){const dz=-94;for(let j=0;j<12;j++){const dx=20+j*3;box(0x927d5e,dx,.35,dz,3.05,.22,4.2,detail);if(j%3===0)for(let side of [-1,1])box(0x625947,dx,-.1,dz+side*1.8,.25,1.2,.25,detail)}}
 const traffic=new T.Group();scene.add(traffic);const movingScenery=[];
 function scenicVan(color){const v=new T.Group();traffic.add(v);box(color,0,.8,0,1.9,1.15,3.8,v);box(0xe5e6df,0,1.55,.12,1.86,.65,2.55,v);box(0x365463,0,1.55,-1.22,1.62,.48,.06,v);for(let bx of [-1,1])for(let bz of [-1.12,1.12]){const wheel=mesh(new T.CylinderGeometry(.36,.36,.24,10),0x242a2a,bx,.34,bz,v);wheel.rotation.z=Math.PI/2}const flash=box(0xff3b29,0,1.98,-.1,.8,.16,.23,v);flash.material=new T.MeshBasicMaterial({color:0xff4939});return {v,flash}}
 if(region===3){for(let j=0;j<6;j++){const m=scenicVan(j%2?0xf1eee1:0xc44033);movingScenery.push({...m,lane:j%2?48:-48,phase:j*73})}}
 if(region===2){for(let j=0;j<3;j++){const v=new T.Group();traffic.add(v);ell(0x3e5764,0,.05,0,1.2,.55,2.7,v);box(0xf3e9d3,0,.56,.3,1.6,.6,2.3,v);box(0x405e69,0,.88,-.86,1.4,.4,.08,v);movingScenery.push({v,lane:95+j*72,phase:j*83})}}
 if(industrial){for(const p of [target,plant,pumpSite,pumpDrop]){const g=height(p.x,p.z);box(0x697576,p.x,g+.015,p.z,14,.03,14);const m=mesh(new T.RingGeometry(4.8,5.1,40),0xffd269,p.x,g+.055,p.z);m.rotation.x=-Math.PI/2;for(let dx of [-6,6])for(let dz of [-6,6])box(0xffdf7e,p.x+dx,g+.12,p.z+dz,.4,.2,.4)}for(const p of [target,plant])for(let j=0;j<4;j++){const bx=p.x-32-j*13,bz=p.z-25,g=height(bx,bz);box(0x828f91,bx,g+5,bz,10,10,12);box(0xb4b8ac,bx,g+10.2,bz,10.4,.4,12.4);blocks.push({x:bx,z:bz,h:g+10.4})}for(let j=0;j<4;j++){const bx=-600+j*350,bz=-675,g=height(bx,bz);tube(scene,[bx,g,bz],[bx,g+16,bz],.35,0x676b67);box(0x656968,bx,g+15,bz,7,.35,.35);blocks.push({x:bx,z:bz,h:g+16})}}

 // Airlift scenery: static visual props, independent of sling and camera logic.
 function airliftYardLayout(sites, height, existingBlocks) {
 const parts=[], marks=[], structures=[], occupied=[];
 const colors={asphalt:0x555b5b,concrete:0x8c918c,white:0xe4dfcb,yellow:0xe8b743,dark:0x333b3b,glass:0x527784,steel:0x828b8b,orange:0xe88632,blue:0x547889,red:0xa55042,wood:0x987b52,skin:0xc49a76,green:0x6a8463};
 const clear=(x,z,r)=>sites.every(p=>Math.hypot(x-p.x,z-p.z)>=12+r)&&existingBlocks.every(p=>Math.abs(x-p.x)>5+r||Math.abs(z-p.z)>5+r)&&occupied.every(p=>Math.hypot(x-p.x,z-p.z)>=p.r+r);
 function place(site,dx,dz,r,draw){const x=site.x+dx,z=site.z+dz;if(!clear(x,z,r))return false;const y=height(x,z);occupied.push({x,z,r});draw(x,y,z);return true}
 const part=(c,x,y,z,w,h,d)=>parts.push({c:colors[c],x,y,z,w,h,d});
 const mark=(c,x,z,w,d)=>marks.push({c:colors[c],x,z,w,d});
 function vehicle(x,y,z,c,kind){const long=kind==='truck'?5.6:3.8;part("dark",x,y+.46,z,1.9,.48,long);part(c,x,y+.95,z+.2,1.8,.85,long-.2);part("glass",x,y+1.5,z-1,1.65,.65,1.05);part(c,x,y+1.87,z-1,1.8,.15,1.15);for(const dx of [-.95,.95])for(const dz of [-1.35,1.35])part("dark",x+dx,y+.42,z+dz,.38,.75,.75);if(kind==='truck'){part("steel",x,y+1.45,z+1.1,1.75,1.05,2.6);part("white",x,y+2.03,z+1.1,1.78,.12,2.64)}else{part("yellow",x,y+1.15,z+1.9,1.4,.15,.25);part("dark",x,y+1.08,z+2.2,.12,.12,.9);part("dark",x+.6,y+1.08,z+2.2,.12,.12,.9)}}
 function crew(x,y,z){part("dark",x-.13,y+.35,z,.18,.7,.25);part("dark",x+.13,y+.35,z,.18,.7,.25);part("orange",x,y+1.02,z,.48,.62,.32);part("yellow",x,y+1.08,z,.49,.11,.34);part("skin",x,y+1.48,z,.25,.28,.24);part("yellow",x,y+1.65,z,.34,.12,.32)}
 function rack(x,y,z,c){part("wood",x,y+.12,z,2.7,.24,1.7);for(const dx of [-.7,.7]){part(c,x+dx,y+.71,z,1.25,.95,1.45);part("dark",x+dx,y+.72,z+.74,.85,.09,.025)}}
 function cabin(x,y,z,c){part(c,x,y+1.65,z,5.6,3.3,5);part("steel",x,y+3.35,z,5.85,.18,5.25);part("dark",x-1.6,y+1.05,z+2.51,.9,2.1,.05);for(const dx of [.2,1.65])part("glass",x+dx,y+2,z+2.52,1.1,.75,.07);structures.push({x,z,h:y+3.44})}
 for(const site of sites){
  if(site.kind==="base")continue;
  const variants=site.kind==="depot"||site.kind==="plant";
  // Keep all paved markings and props outside the active lift circle.
  for(const [dx,dz] of [[0,17],[-17,0],[17,0],[0,-17]]){
   const x=site.x+dx,z=site.z+dz;
   if(sites.some(p=>p!==site&&p.kind!=="base"&&Math.hypot(x-p.x,z-p.z)<15))continue;
   mark("yellow",x,z,dx? .22:4,dz?.22:4);
  }
  place(site,0,23,4,(x,y,z)=>{mark("asphalt",x,z,7,7);for(const dx of [-2.6,2.6])mark("white",x+dx,z,.16,5.8);vehicle(x,y,z,variants?"blue":"yellow",variants?"truck":"forklift")});
  place(site,20,14,3.6,(x,y,z)=>{mark("concrete",x,z,6,5);rack(x,y,z,variants?"steel":"green")});
  place(site,-20,14,4.2,(x,y,z)=>cabin(x,y,z,variants?"blue":"steel"));
  place(site,12,17,1.5,(x,y,z)=>{crew(x-.55,y,z);crew(x+.55,y,z)});
  place(site,-12,17,1.5,(x,y,z)=>{for(const dx of [-.8,0,.8]){part("dark",x+dx,y+.08,z,.48,.16,.48);part("orange",x+dx,y+.42,z,.23,.7,.23);part("white",x+dx,y+.45,z,.25,.1,.25)}});
  place(site,21,-13,3,(x,y,z)=>{rack(x,y,z,site.kind==="pump"?"blue":"red");mark("concrete",x,z,5,4)});
 }
 return {parts,marks,structures,occupied};
}
 if(industrial){
  const sites=industrial?[{...target,kind:"generator"},{...plant,kind:"plant"},{...pumpSite,kind:"pump"},{...pumpDrop,kind:"return"},{x:0,z:0,kind:"base"}]:[{...target,kind:"recovery"},{...depot,kind:"depot"},{x:0,z:0,kind:"base"}];
  const layout=airliftYardLayout(sites,height,blocks),byColor=new Map(),markColors=new Map();
  for(const p of layout.parts){if(!byColor.has(p.c))byColor.set(p.c,[]);byColor.get(p.c).push(p)}
  for(const [c,parts] of byColor){const batch=new T.InstancedMesh(cube,mat(c),parts.length);parts.forEach((p,i)=>{dummy.position.set(p.x,p.y,p.z);dummy.scale.set(p.w,p.h,p.d);dummy.rotation.set(0,0,0);dummy.updateMatrix();batch.setMatrixAt(i,dummy.matrix)});batch.instanceMatrix.needsUpdate=true;scene.add(batch)}
  // Project markings onto terrain in small tiles; never change its physical surface.
  for(const m of layout.marks){if(!markColors.has(m.c))markColors.set(m.c,[]);const verts=markColors.get(m.c);const nx=Math.ceil(m.w/2),nz=Math.ceil(m.d/2);for(let ix=0;ix<nx;ix++)for(let iz=0;iz<nz;iz++){const x0=m.x-m.w/2+ix*m.w/nx,x1=x0+m.w/nx,z0=m.z-m.d/2+iz*m.d/nz,z1=z0+m.d/nz;for(const [x,z] of [[x0,z0],[x0,z1],[x1,z0],[x1,z0],[x0,z1],[x1,z1]])verts.push(x,height(x,z)+(m.c===0xe4dfcb||m.c===0xe8b743?.085:.055),z)}}
  for(const [c,verts] of markColors){const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(verts,3));g.computeVertexNormals();scene.add(new T.Mesh(g,mat(c)))}
  blocks.push(...layout.structures);
  dummy.rotation.set(0,0,0);
 }
 const baseY=baseGrade+.25,padTop=baseY+.25;mesh(new T.CylinderGeometry(7.5,8,.5,32),0x536360,0,baseY,0);
 const sockPivot=new T.Group();sockPivot.position.set(10,height(10,0)+4,0);scene.add(sockPivot);
 box(0x596669,10,height(10,0)+2,0,.12,4,.12);
 for(let stripe=0;stripe<4;stripe++){
  const sock=mesh(new T.CylinderGeometry(.46-stripe*.07,.39-stripe*.07,.65,10),stripe%2?0xfff3dd:0xec682e,(stripe+.5)*.65,0,0,sockPivot);
  sock.rotation.z=Math.PI/2;
 }
 const boundaryCue=document.createElement('small');boundaryCue.className='boundary-cue';field.querySelector('.hud>div').append(boundaryCue);

 let ring=mesh(new T.RingGeometry(6.2,6.55,48),0xf2e6a7,0,baseY+.27,0);ring.rotation.x=-Math.PI/2;
 for(let x of [-1.4,1.4])box(0xfff3d3,x,baseY+.29,0,.65,.05,4.4);box(0xfff3d3,0,baseY+.31,0,2.9,.05,.65);
 box(0xbaad90,-13,3+height(-13,0),0,7,5,9);box(0x5d6c65,-13,5.8+height(-13,0),0,8,.5,10);
 for(let i=0;i<12;i++){const ang=i*Math.PI/6;let lamp=mesh(new T.SphereGeometry(.12,8,6),0xffe4a1,Math.cos(ang)*6.85,padTop+.09,Math.sin(ang)*6.85);lamp.material=new T.MeshBasicMaterial({color:0xffe7a3})}
 for(let j=0;j<5;j++)box(0xd9c99a,-13,baseGrade+.08,-7-j*2,.16,.04,1.1,detail);
 for(let z of [-2.5,0,2.5])box(0x345360,-9.46,baseGrade+3.7,z,.08,.82,1.1);
 box(0x5d6c65,-9.44,baseGrade+1.4,0,.09,2.25,1.25);
 headquartersScenery(hqPlots,{height,box,ell,mesh,tube,blocks,T,scene});
 forwardScenery(forwardBase,forwardGround,{T,scene,mesh,box,ell,tube,blocks});
 const thinCampGroup=thinAirMission?new T.Group():null;if(thinCampGroup){scene.add(thinCampGroup);thinCampGroup.visible=false;const p=thinAirSites.camp,g=height(p.x,p.z);const campRing=mesh(new T.RingGeometry(6,6.4,40),0xffd36a,p.x,g+.07,p.z,thinCampGroup);campRing.rotation.x=-Math.PI/2;for(const dx of [-1.5,1.5])box(0xfff0d6,p.x+dx,g+.08,p.z,.5,.06,4,thinCampGroup);box(0xfff0d6,p.x,g+.08,p.z,3,.06,.5,thinCampGroup);for(const dx of [-9,9]){const tent=mesh(new T.ConeGeometry(2,2.4,4),0xf29535,p.x+dx,g+1.2,p.z,thinCampGroup);tent.rotation.y=Math.PI/4;} }
 function padSurface(px,pz){const h=height(px,pz);return Math.hypot(px,pz)<=7.5?padTop:onForwardPad(forwardBase,px,pz)?forwardGround+.30:floodMission?floodSurface(px,pz,h,floodY):goldenHour?goldenContract.hospitalSurface(px,pz,h):shoalMission?shoalContract.isletSurface(px,pz,h):h;}
 const shoalDeckY=height(shoalContract.harbor.x,shoalContract.harbor.z)+.5;
 let smokeFlames=null,smokeSmoke=null;
 if(goldenHour){
  const c=goldenContract.crashSite,hp=goldenContract.hospital,roadG=height(c.x,c.z);
  box(0x4c5356,c.x-9,roadG+.03,c.z,236,.06,18);
  for(const sz of [-8.2,8.2])box(0xe4e2d6,c.x-9,roadG+.07,c.z+sz,236,.02,.22);
  for(let k=-11;k<=11;k++)box(0xe8c14a,c.x+k*10-9,roadG+.08,c.z,.22,.02,2.6);
  const ring=mesh(new T.RingGeometry(c.radius-.42,c.radius,48),0xffb43b,c.x,roadG+.12,c.z);ring.rotation.x=-Math.PI/2;ring.material=new T.MeshBasicMaterial({color:0xffb43b,side:T.DoubleSide});
  for(let k=0;k<4;k++){const a=k*Math.PI/2+.55,l=ell(0xffe4a1,c.x+Math.cos(a)*(c.radius+.4),roadG+.3,c.z+Math.sin(a)*(c.radius+.4),.16,.16,.16);l.material=new T.MeshBasicMaterial({color:0xffe6a6});}
  box(0x2f3436,c.x+2.6,roadG+.09,c.z-5.6,1.1,.03,3.6);box(0x2f3436,c.x+4.4,roadG+.09,c.z-5.2,1.1,.03,3.6);
  const wreck=new T.Group();scene.add(wreck);wreck.position.set(c.x+11,roadG+.95,c.z+4.5);wreck.rotation.set(.12,.7,.32);
  ell(0xdcd9ce,0,0,0,1.0,.82,2.3,wreck);ell(0x304e5b,0,.2,-.5,.92,.6,1.35,wreck);box(0xc3c9c5,-1.6,.05,0,2.2,.2,1.4,wreck);box(0xd74a30,0,.85,1.9,.16,1.4,.65,wreck);
  const amb=new T.Group();scene.add(amb);amb.position.set(c.x-17,roadG+.9,c.z+10.5);amb.rotation.y=.25;box(0xf0eee6,0,0,0,2.2,1.9,4.6,amb);box(0xc93935,0,.35,0,2.24,.34,4.64,amb);box(0x304e5b,0,.3,-2.34,1.9,.6,.08,amb);for(const bx of [-1.1,1.1])for(const bz of [-1.4,1.4]){const w=mesh(new T.CylinderGeometry(.44,.44,.3,12),0x22292a,bx,-1.06,bz,amb);w.rotation.z=Math.PI/2}
  box(0xd9d6cb,hp.x,15.15,hp.z,30,30.3,24);box(0xcfccc0,hp.x,30.35,hp.z,30.5,.3,24.5);
  box(0x3d4c52,hp.x,3,hp.z+12.2,9,2,.9);box(0x8fb6bd,hp.x,3.55,hp.z+12.24,8.4,.9,.06);
  const pad=mesh(new T.CylinderGeometry(9.2,9.2,.08,40),0x566366,hp.x,30.54,hp.z);pad.receiveShadow=true;
  const padRing=mesh(new T.RingGeometry(hp.padRadius-.4,hp.padRadius,48),0xf2e6a7,hp.x,30.6,hp.z);padRing.rotation.x=-Math.PI/2;padRing.material=new T.MeshBasicMaterial({color:0xf2e6a7,side:T.DoubleSide});
  for(const dx of [-1.6,1.6])box(0xffffff,hp.x+dx,30.61,hp.z,.55,.02,4.4);box(0xffffff,hp.x,30.61,hp.z,3.75,.02,.55);
  for(let k=0;k<8;k++){const a=k*Math.PI/4;const l=ell(0xffe4a1,hp.x+Math.cos(a)*8.9,30.72,hp.z+Math.sin(a)*8.9,.15,.15,.15);l.material=new T.MeshBasicMaterial({color:0xffe6a6});}
  for(const dy of [24,20.5])for(const dx of [-3.4,3.4])box(0xf4f1e4,hp.x+dx,dy,hp.z-12.03,.5,4.2,.06);box(0xf4f1e4,hp.x,24,hp.z-12.03,.5,4.2,.06);box(0xf4f1e4,hp.x,20.5,hp.z-12.03,.5,4.2,.06);
  box(0xc93935,hp.x,22.4,hp.z+12.04,6.2,1.7,.08);box(0xc93935,hp.x,22.4,hp.z+12.04,1.7,6.2,.08);
  for(let row=0;row<5;row++)for(let col=-4;col<=4;col++)box(0x405c68,hp.x+col*3.1,5.5+row*4.6,hp.z+12.03,1.5,1.7,.06);
  box(0x7d8582,hp.x+7.2,31.9,hp.z-6,5,2.4,4);blocks.push({x:hp.x+7.2,z:hp.z-6,h:33.1});
 }
 if(shoalMission){
  const r=shoalContract.islet,y=r.y;
  mesh(new T.CylinderGeometry(r.radius+.3,r.radius+4.2,12.8,28),0x8b8e80,r.x,1.2,r.z);
  const top=mesh(new T.CylinderGeometry(r.radius,r.radius+.2,.5,28),0x6f8b5e,r.x,y-.25,r.z);top.receiveShadow=true;
  const foam=mesh(new T.RingGeometry(r.radius+5.3,r.radius+7.4,48),0xe8f4f4,r.x,.07,r.z);foam.rotation.x=-Math.PI/2;foam.material=new T.MeshBasicMaterial({color:0xe8f4f4,transparent:true,opacity:.4,side:T.DoubleSide,depthWrite:false});
  for(let k=0;k<14;k++){const a=k*2.4,rad=9+((k*37)%5)*1.1,bx=r.x+Math.cos(a)*rad,bz=r.z+Math.sin(a)*rad;const rock=mesh(new T.DodecahedronGeometry(1,0),k%2?0x7d8278:0x939789,bx,y+.25,bz);rock.scale.set(.9+(k%3)*.35,.6+(k%2)*.3,.8+(k%3)*.3);rock.rotation.y=k;}
  const lh=shoalContract.lighthouse,lg=y;
  mesh(new T.CylinderGeometry(2.05,2.8,20,18),0xf1ead8,lh.x,lg+10,lh.z);
  mesh(new T.CylinderGeometry(2.24,2.42,3.2,18),0xb54132,lh.x,lg+13.2,lh.z);
  mesh(new T.CylinderGeometry(3.1,3.1,.36,20),0x4d5558,lh.x,lg+20.3,lh.z);
  for(let k=0;k<10;k++){const a=k*Math.PI/5;tube(scene,[lh.x+Math.cos(a)*2.95,lg+20.5,lh.z+Math.sin(a)*2.95],[lh.x+Math.cos(a)*2.95,lg+21.4,lh.z+Math.sin(a)*2.95],.06,0x3e4648);}
  const rail=mesh(new T.TorusGeometry(2.95,.06,6,24),0x3e4648,lh.x,lg+21.4,lh.z);rail.rotation.x=Math.PI/2;
  const lampRoom=mesh(new T.CylinderGeometry(1.45,1.45,2.6,14),0xffe9a8,lh.x,lg+21.7,lh.z);lampRoom.material=new T.MeshBasicMaterial({color:0xffe6a0});
  mesh(new T.ConeGeometry(1.95,1.9,14),0xa63d30,lh.x,lg+24,lh.z);
  box(0x5a4636,lh.x-2.35,lg+1.3,lh.z,.16,2.6,1.3);
  blocks.push({x:lh.x,z:lh.z,h:lg+25.9});
  const co=shoalContract.cottage;box(0xe7dcc4,co.x,y+1.5,co.z,4.2,3,4.2);box(0xa63d30,co.x,y+3.2,co.z,4.8,.5,4.8);box(0x405c68,co.x,y+2,co.z+2.12,.9,1,.06);blocks.push({x:co.x,z:co.z,h:y+3.6});
  const yd=shoalContract.yard;const yr=mesh(new T.RingGeometry(yd.radius-.35,yd.radius,44),0xffc456,yd.x,y+.09,yd.z);yr.rotation.x=-Math.PI/2;yr.material=new T.MeshBasicMaterial({color:0xffc456,side:T.DoubleSide});
  for(let k=0;k<4;k++){const a=k*Math.PI/2+.6,l=ell(0xffe4a1,yd.x+Math.cos(a)*(yd.radius+.3),y+.28,yd.z+Math.sin(a)*(yd.radius+.3),.14,.14,.14);l.material=new T.MeshBasicMaterial({color:0xffe6a6});}
  box(0xbd8a4b,yd.x-2.6,y+.55,yd.z+5.2,1.4,1.1,1.2);box(0xa87a3f,yd.x-2.6,y+1.14,yd.z+5.2,1.46,.1,1.26);box(0xbd8a4b,yd.x-.9,y+.55,yd.z+5.6,1.3,1.1,1.2);
  const hb=shoalContract.harbor,hg=shoalDeckY;
  box(0x6d6a5c,hb.x,hg-.3,hb.z,17,.6,9);for(const sx of [-7.4,7.4])for(const sz of [-3.6,0,3.6])tube(scene,[hb.x+sx,hg-.6,hb.z+sz],[hb.x+sx,hg-3,hb.z+sz],.24,0x4d4a40);
  box(0x596669,hb.x-5.5,hg+.35,hb.z-3.4,3.4,1.6,2,scene);
  for(const [dx,dz,h] of [[-3,3.2,.9],[-1.6,3.2,.8],[-2.3,3.2,1.6]])box(0xbd8a4b,hb.x+dx,hg+h/2,hb.z+dz,1.2,h,1.1);
  box(0x8a6f4c,hb.x+6.6,hg+1.5,hb.z+3,3.6,3,3.2);box(0x4d5a55,hb.x+6.6,hg+3.4,hb.z+3,4,.35,3.6);
  for(const [bx,bz] of [[hb.x-9,hb.z-8],[hb.x+3,hb.z-13]]){const b=height(bx,bz);ell(0xe9e7df,bx,Math.max(b,.3)+.35,bz,1.3,.55,2.8);box(0x3d6f85,bx,Math.max(b,.3)+.62,bz,1.5,.15,1.4);}
  shoalKeeper=new T.Group();scene.add(shoalKeeper);shoalKeeper.position.set(shoalContract.keeper.x,y,shoalContract.keeper.z);
  box(0xf1a12f,0,1.02,0,.66,.94,.48,shoalKeeper);ell(0xf2d0b3,0,1.72,0,.3,.32,.3,shoalKeeper);ell(0xf6f3e8,0,1.94,0,.33,.24,.33,shoalKeeper);for(const dx of [-.2,.2])box(0x29434b,dx,.34,0,.22,.7,.25,shoalKeeper);
 }
 if(avalancheMission){
  const rd=avalancheContract.road;
  for(let sx=-236;sx<236;sx+=4){const x0=sx,x1=Math.min(236,sx+4);const v=[x0,height(x0,rd.z-rd.halfWidth)+.08,rd.z-rd.halfWidth,x0,height(x0,rd.z+rd.halfWidth)+.08,rd.z+rd.halfWidth,x1,height(x1,rd.z+rd.halfWidth)+.08,rd.z+rd.halfWidth,x0,height(x0,rd.z-rd.halfWidth)+.08,rd.z-rd.halfWidth,x1,height(x1,rd.z+rd.halfWidth)+.08,rd.z+rd.halfWidth,x1,height(x1,rd.z-rd.halfWidth)+.08,rd.z-rd.halfWidth];const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();scene.add(new T.Mesh(g,mat(0x465154)));}
  for(let sx=-230;sx<=230;sx+=11)box(0xe8c14a,sx,height(sx,rd.z)+.11,rd.z,3.4,.03,.24);
  for(const side of [-1,1]){const bx=side<0?rd.minX+3.5:rd.maxX-3.5;for(const dz of [-2.6,0,2.6]){box(0xd8622f,bx,height(bx,rd.z+dz)+.55,rd.z+dz,1.5,.9,.3);box(0xf3efe2,bx,height(bx,rd.z+dz)+.62,rd.z+dz,1.56,.3,.34);}}
  avalancheRings=avalancheContract.slopes.map((p,i)=>{const g=height(p.x,p.z);const ring=new T.Mesh(new T.RingGeometry(p.radius-.42,p.radius,46),new T.MeshBasicMaterial({color:i===0?0xffb52c:0xd9c99a,transparent:true,opacity:1,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(p.x,g+.14,p.z);ring.visible=i===0;scene.add(ring);const lamps=[];for(let k=0;k<4;k++){const a=k*Math.PI/2+.4;const l=ell(0xffdfa0,p.x+Math.cos(a)*p.radius,g+.3,p.z+Math.sin(a)*p.radius,.17,.17,.17);l.material=new T.MeshBasicMaterial({color:0xffdfa0});l.visible=i===0;lamps.push(l)}const fx=p.x+p.radius*.55,fz=p.z+.6,fg=height(fx,fz);box(0x7a6a52,fx,fg+2.2,fz,.12,4.4,.12);box(0xff8b2e,fx+.65,fg+4,fz,1.3,.75,.06);return {ring,lamps};});
 }
 if(smokeLine){
  const pk=smokeContract.pickup,dp=smokeContract.drop,fc=smokeContract.fire,pg=height(pk.x,pk.z),dg=height(dp.x,dp.z);
  box(0x6b5a45,pk.x,pg+.05,pk.z,13,.1,11);
  const shed=box(0x8a6f4c,pk.x+5.6,pg+1.6,pk.z+4.4,4,3.2,3.4);shed.castShadow=true;box(0x4d5a55,pk.x+5.6,pg+3.45,pk.z+4.4,4.4,.4,3.8);
  for(const [dx,dz,h] of [[-5.4,4.2,.8],[-4.2,4.2,.7],[-4.8,4.2,1.5]])box(0xbd8a4b,pk.x+dx,pg+h/2,pk.z+dz,1.1,h,1);
  for(const dx of [-2.8,2.8]){ell(0x4f5d5e,pk.x+dx,pg+.42,pk.z-3.8,.4,.5,.4);box(0xe0b54b,pk.x+dx,pg+.68,pk.z-3.8,.82,.06,.82);}
  const cabX=pk.x-11,cabZ=pk.z-8,cg=height(cabX,cabZ);box(0x8a6f4c,cabX,cg+1.8,cabZ,5.6,3.6,5);box(0x4d5a55,cabX,cg+3.75,cabZ,6,.35,5.4);box(0x405c68,cabX,cg+2,cabZ+2.52,1.2,1,.06);blocks.push({x:cabX,z:cabZ,h:cg+4});
  const ring=mesh(new T.RingGeometry(dp.radius-.42,dp.radius,48),0xffc456,dp.x,dg+.1,dp.z);ring.rotation.x=-Math.PI/2;ring.material=new T.MeshBasicMaterial({color:0xffc456,side:T.DoubleSide});
  for(let k=0;k<4;k++){const a=k*Math.PI/2+.55,l=ell(0xffe4a1,dp.x+Math.cos(a)*(dp.radius+.35),dg+.28,dp.z+Math.sin(a)*(dp.radius+.35),.14,.14,.14);l.material=new T.MeshBasicMaterial({color:0xffe6a6});}
  tube(scene,[dp.x+dp.radius+.9,dg,dp.z+1],[dp.x+dp.radius+.9,dg+4.2,dp.z+1],.08,0x7a6a52);box(0xff8b2e,dp.x+dp.radius+1.55,dg+3.9,dp.z+1,1.3,.8,.06);
  for(let k=0;k<18;k++){const a=k*2.3,rad=13+((k*29)%9)*3.1,bx=fc.x+Math.cos(a)*rad,bz=fc.z+Math.sin(a)*rad,by=height(bx,bz);mesh(new T.CylinderGeometry(.22,.38,1.1+(k%4)*.35,7),k%3?0x2f2a25:0x3d332b,bx,by+.5,bz);}
  smokeFlames=new T.Group();scene.add(smokeFlames);const fg=height(fc.x,fc.z);smokeFlames.position.set(fc.x,fg,fc.z);
  for(let j=0;j<26;j++){const fx=(rand()-.5)*28,fz=(rand()-.5)*24,fh=2.4+rand()*6;const m=mesh(new T.ConeGeometry(1.1+rand()*1.2,fh,7),j%2?0xffa329:0xf34615,fx,fh*.5+height(fc.x+fx,fc.z+fz)-fg,fz,smokeFlames);m.material=new T.MeshBasicMaterial({color:j%2?0xffa329:0xf34615});m.userData.base=fh;}
  smokeSmoke=[];if(cloudTex)for(let j=0;j<30;j++){const m=new T.SpriteMaterial({map:cloudTex,color:0x4b4944,transparent:true,opacity:.45,depthWrite:false});const sp=new T.Sprite(m);sp.userData={x:(rand()-.5)*30,z:(rand()-.5)*24,phase:rand()};scene.add(sp);smokeSmoke.push(sp);}
  const glow=new T.PointLight(0xff8a3c,18,70,2);glow.position.set(fc.x,height(fc.x,fc.z)+5,fc.z);scene.add(glow);
 }
 if(id===0){
  const sx=12,sz=-87,g=height(sx,sz);
  box(0xa46d45,sx,g+2,sz,7,4,6);
  box(0xb83c29,sx,g+4.2,sz,8,.6,7);
  for(const dx of [-2,2])box(0xb4d6dc,sx+dx,g+2.4,sz+3.05,1.3,1.1,.15);
  tube(scene,[sx+5,g,sz],[sx+5,g+10,sz],.18,0xc6c6ba);
  box(0xffa42d,sx+6.3,g+9,sz,2.7,1.2,.15);
  blocks.push({x:sx,z:sz,h:g+4.5});
 }
 if(cableMission){
  for(const [segmentIndex,[a,b]] of cableSegments.entries()){const pa=cableLinePoint(segmentIndex,0,height),pb=cableLinePoint(segmentIndex,1,height);tube(scene,[pa.x,pa.y,pa.z],[pb.x,pb.y,pb.z],.18,0x4d5350)}
  for(const [i,tower] of cableTowers.entries()){const g=height(tower.x,tower.z),top=g+tower.height;for(const dx of [-2.8,2.8])tube(scene,[tower.x+dx,g,tower.z],[tower.x+dx*.7,top,tower.z],.65,0x626f6e);box(0x485657,tower.x,top,tower.z,9,1.2,4);for(let n=0;n<4;n++)box(0xa8b4b0,tower.x-3.6+n*2.4,top+1.5,tower.z,1.3,.22,.22);}
  for(const [i,car] of cableCars.entries()){const pos=cableCarPosition(i,height),g=pos.y;const shell=box(i?0x3d7181:0x9b3f32,pos.x,g,pos.z,5.5,3.6,4.3);shell.material.roughness=.62;box(0x273b42,pos.x,g+1.6,pos.z,5.7,.25,4.5);for(const dx of [-1.6,1.6])box(0x9dc0c4,pos.x+dx,g+.25,pos.z+2.17,1.5,1.1,.08);tube(scene,[pos.x,g+1.9,pos.z],[pos.x,g+9,pos.z],.18,0x424847);ell(0xffd46a,pos.x,g+2.2,pos.z,1.2,.18,1.2).material=new T.MeshBasicMaterial({color:0xffdc78});}
  for(const [i,stop] of cableStops.entries()){const sy=height(stop.x,stop.z),pad=mesh(new T.RingGeometry(4.3,4.7,32),i===2?0xffd46a:0xf1bb5c,stop.x,sy+.12,stop.z);pad.rotation.x=-Math.PI/2;box(0x7e6b53,stop.x-7,sy+2.1,stop.z,5,.3,8);}
 }
 const patientHeight=p=>floodMission?p.roof:height(p.x,p.z);
 let gy=boatMission?(rescue.selected===1?.75:1.4):cableMission?cableTargetHeight(0,height):rescueMission?patientHeight(rescuePatient(rescue)):shoalMission?shoalDeckY:height(target.x,target.z);
 const floodCrowds=[];
 if(floodMission){for(const [i,p] of rescueSites.entries()){const g=height(p.x,p.z),wall=[0xc9bb9e,0xd3c7af,0xa7b5b4][i],roof=[0x6d5848,0x526a73,0x75584f][i];box(wall,p.x,(p.roof+g-.25)/2,p.z,10,p.roof-g-.25,10);box(roof,p.x,p.roof-.125,p.z,11,.25,11);for(const dx of [-3,3]){box(0x405c66,p.x+dx,p.roof-1.8,p.z+5.03,1.8,1.05,.06);box(0x405c66,p.x+dx,p.roof-1.8,p.z-5.03,1.8,1.05,.06);}const marker=mesh(new T.RingGeometry(2.7,2.95,36),0xffd075,p.x,p.roof+.025,p.z);marker.rotation.x=-Math.PI/2;box(0xe4a14b,p.x+3.8,p.roof+.15,p.z-3.5,1.2,.3,1.4);const people=[];for(let j=0;j<p.people;j++){const g=new T.Group();g.position.set(p.x+(j%3-1)*2.1,p.roof,p.z+2.2+Math.floor(j/3)*1.65);scene.add(g);box([0xf18a24,0x8bc2c5,0xe3c85b][j%3],0,1.02,0,.65,.9,.45,g);ell(0xe8b28a,0,1.8,0,.3,.32,.3,g);for(const dx of [-.19,.19])box(0x29434b,dx,.34,0,.22,.7,.25,g);people.push(g);}floodCrowds.push(people);}for(const [x,z] of [[185,-348],[250,-260],[365,-360],[240,-530],[385,-480]]){const g=height(x,z);if(g<0){box(0x9caa9d,x,(g+4.7)/2,z,9,4.7-g,8);box(0x76594e,x,4.8,z,9.6,.2,8.5);blocks.push({x,z,h:5});}}}
 if(cliffMission){for(const p of rescueSites)for(const [dx,dz] of [[-13,-8],[14,8],[10,-13]]){const x=p.x+dx,z=p.z+dz;let rock=mesh(new T.DodecahedronGeometry(1,0),0x839095,x,height(x,z)+.1,z);rock.scale.set(2.8,1.5,2);}}
 if(recoveryMission){const wx=target.x+14,wz=target.z,wy=height(wx,wz),stranded=new T.Group();scene.add(stranded);stranded.position.set(wx,wy+1.25,wz);stranded.rotation.y=.65;ell(0xeae6dc,0,0,0,1.15,.95,2.2,stranded);ell(0x29444f,0,.25,-1.1,1.06,.67,1.22,stranded);ell(0xd96527,0,-.52,.05,1.12,.39,1.95,stranded);tube(stranded,[0,0,1.5],[0,.5,5],.23,0xe47a35);box(0xe47a35,0,.99,4.9,.18,1.5,.78,stranded);tube(stranded,[0,.8,0],[0,1.5,0],.12,0x707876);for(const r of [0,Math.PI/2]){const blade=box(0x303b40,0,1.5,0,8.4,.06,.14,stranded);blade.rotation.y=r;}for(const dx of [-1.05,1.05]){tube(stranded,[dx,-1.16,-1.8],[dx,-1.16,1.7],.075,0x383e40);for(const dz of [-1,1])tube(stranded,[dx*.7,-.55,dz],[dx,-1.16,dz],.06,0x383e40);}blocks.push({x:wx,z:wz,h:wy+3.1});}
 if(medevacMission){
  for(const p of medevacSites){
   const g=height(p.x,p.z),transfer=p===medevacHospital||p===medevacClinic;
   const pad=mesh(new T.RingGeometry(6.6,7,40),transfer?0xe6f6f3:0xffd58c,p.x,g+.1,p.z);pad.rotation.x=-Math.PI/2;pad.material=new T.MeshBasicMaterial({color:transfer?0xb6fff2:0xffcd76,side:T.DoubleSide});
   if(transfer){const apron=mesh(new T.CircleGeometry(7.45,40),0x3d5052,p.x,g+.045,p.z);apron.rotation.x=-Math.PI/2;const marking=new T.MeshBasicMaterial({color:0xf4fff7});for(const dx of [-1.7,1.7])box(0xffffff,p.x+dx,g+.08,p.z,.5,.04,4).material=marking;box(0xffffff,p.x,g+.08,p.z,3.5,.04,.5).material=marking;}
   for(let i=0;i<8;i++){const angle=i*Math.PI/4;const lamp=ell(0xffdfa0,p.x+Math.cos(angle)*7.3,g+.22,p.z+Math.sin(angle)*7.3,.15,.15,.15);lamp.material=new T.MeshBasicMaterial({color:transfer?0xb6fff2:0xffcd76});}
  }
  const siteHelpers={scene,box,tube,height};
  buildMedevacHospital(T,siteHelpers,medevacHospital);
  buildMedevacClinic(T,siteHelpers,medevacClinic);
  buildMedevacThreatPresence(T,siteHelpers,medevacThreatZones);
  medevacThreatFx=createMedevacThreatFx(T,{scene,height});
 }
 if(rescueMission||nightSearch){
 const h=nightSearch?midnightHospital:rescueHospital,g=height(h.x,h.z);
  box(0x505e61,h.x,g+.04,h.z,17,.08,17);
  const r=mesh(new T.RingGeometry(6.4,6.8,40),0xf6eac6,h.x,g+.1,h.z);r.rotation.x=-Math.PI/2;
  for(const dx of [-1.7,1.7])box(0xffffff,h.x+dx,g+.11,h.z,.65,.04,4.5);box(0xffffff,h.x,g+.11,h.z,3.5,.04,.65);
  box(0xe9e8df,h.x+16,g+2,h.z,8,4,10);box(0x6a8b8a,h.x+16,g+4.2,h.z,8.5,.4,10.5);
  box(0xc93935,h.x+16,g+4.45,h.z,4,.1,1.1);box(0xc93935,h.x+16,g+4.46,h.z,1.1,.1,4);
  blocks.push({x:h.x+16,z:h.z,h:g+4.4});
  for(const dz of [-3,3]){box(0x3b79ac,h.x+10,g+.85,h.z+dz,.5,1.5,.4);ell(0xe5bc91,h.x+10,g+1.75,h.z+dz,.24,.27,.24);}
  if(nightRescueMission||nightSearch){
 for(let i=0;i<12;i++){const a=i*Math.PI/6;const lamp=ell(0xffdfa0,h.x+Math.cos(a)*7.2,g+.2,h.z+Math.sin(a)*7.2,.16,.16,.16);lamp.material=new T.MeshBasicMaterial({color:0xffe5a7});}
   const light=new T.PointLight(0xffe9c0,35,32,2);light.position.set(h.x,g+6,h.z);scene.add(light);
   for(const a of (nightSearch?[]:nightRescue.searchAreas)){const tx=a.x-17,tz=a.z+8,ty=height(tx,tz);const sign=box(0x795a38,tx,ty+1,tz,.16,2,.16);box(0xc5a87a,tx,ty+1.7,tz,1.8,.45,.12);}
  }else if(!cliffMission&&!floodMission&&!maydayMission){
  const p=rescueSites[0],wx=p.x+10,wz=p.z-5,wy=height(wx,wz);
  const wreck=new T.Group();scene.add(wreck);wreck.position.set(wx,wy+.8,wz);wreck.rotation.set(.1,.9,.23);
  ell(0xe2e3dc,0,0,0,.95,.85,3.2,wreck);ell(0x304e5b,0,.18,-1.7,.82,.56,1.1,wreck);
  box(0xc3c9c5,-2.8,.03,0,4.5,.18,1.5,wreck);box(0xd9ded8,1.9,.4,.8,2.7,.19,1.4,wreck);box(0xd74a30,0,.8,2.5,.18,1.5,.7,wreck);
  for(let j=0;j<5;j++){const dx=5+j*2,dz=-8+j*.7;box(0x858986,p.x+dx,height(p.x+dx,p.z+dz)+.12,p.z+dz,.8,.18,1.4);}
  }
 }
 if(whiteout){const y=height(aidStation.x,aidStation.z);const pad=mesh(new T.CylinderGeometry(8,8,.22,32),0x536360,aidStation.x,y+.11,aidStation.z);pad.receiveShadow=true;const ring=mesh(new T.RingGeometry(6.2,6.55,48),0xe6e4cc,aidStation.x,y+.24,aidStation.z);ring.rotation.x=-Math.PI/2;box(0x8a775f,aidStation.x-11,y+2,aidStation.z,5,4,7);box(0x536360,aidStation.x-11,y+4.1,aidStation.z,5.3,.3,7.3);}
 if(roofMission){
  box(0x666d6d,112,.025,-70,43,.05,24);
  for(const [i,j] of rooftopJobs.entries()){
   const {x:rx,z:rz,y:top}=j.drop;const color=[0x999c95,0x71828a,0xd0c8b5][i];
   if(gridMission){
    const steel=0x5c6b73;
    for(const sx of [-1,1])for(const sz of [-1,1]){
     tube(scene,[rx+sx*4.2,0,rz+sz*4.2],[rx+sx*2.5,top-.35,rz+sz*2.5],.23,steel);
     for(let h=0;h<top-4;h+=6){const n=Math.min(top-.5,h+6),lo=4.2-1.7*h/top,hi=4.2-1.7*n/top;
      tube(scene,[rx+sx*lo,h,rz+sz*lo],[rx-sx*hi,n,rz+sz*hi],.10,steel);
      tube(scene,[rx+sx*lo,h,rz+sz*lo],[rx+sx*hi,n,rz-sz*hi],.10,steel);}
    }
    box(0x7a8487,rx,top-.25,rz,9,.5,9);box(0x51595b,rx,top-5,rz,17,.5,1.1);
    for(const dx of [-7,7]){for(let k=0;k<4;k++)ell(0x7ea49c,rx+dx,top-5.6-k*.36,rz,.43,.15,.43);}
    for(const side of [-1,1])box(0xe8bd48,rx+side*2.6,top+.035,rz,.12,.07,5.4);
   }else{
   box(color,rx,(top-.5)/2,rz,18,top-.5,18);box(0xb7b9b4,rx,top-.25,rz,18.4,.5,18.4);
   blocks.push({x:rx,z:rz,h:top,roof:true});
   for(const side of [-1,1]){for(let k=-6;k<=6;k+=4)for(let wy=3;wy<top-2;wy+=5)box(0x405c68,rx+k,wy,rz+side*9.02,2.6,1.8,.04,detail);
    box(0x41494b,rx+side*1.65,top+.04,rz,.18,.08,3.8);
    for(const dz of [-1,1])box(0xe8bd48,rx+side*j.radius,top+.07,rz+dz*j.radius,.45,.12,.45);}
   }
   const r=mesh(new T.RingGeometry(j.radius-.12,j.radius,40),0xfac14c,rx,top+.075,rz);r.rotation.x=-Math.PI/2;
   for(const dx of [-4,4])for(const dz of [-4,4]){const lamp=ell(0xffd476,rx+dx,top+.12,rz+dz,.12,.12,.12);lamp.material=new T.MeshBasicMaterial({color:0xffd476})}
   const p=j.pickup;const ring=mesh(new T.RingGeometry(3.6,3.8,32),0xfac14c,p.x,.07,p.z);ring.rotation.x=-Math.PI/2;
  }
  for(const dx of [-21,21]){box(0xffc558,112+dx,.08,-70,.16,.07,23)}
  box(0x7a8789,112,1.5,-87,10,3,4);blocks.push({x:112,z:-87,h:3});
 }
 function supportSurface(px,pz){const ground=padSurface(px,pz);return offshore?offshoreSurface(px,pz,Math.max(0,ground),ship):roofMission?roofSurface(px,pz,ground):ground;}
 const vessel=offshore?new T.Group():null;
 if(offshore){
 for(const dx of [-10,10])for(const dz of [-10,10])box(0x59696d,platform.x+dx,5,platform.z+dz,2.3,14,2.3);
 const deck=box(0x777c72,platform.x,11.5,platform.z,28,1,28);deck.receiveShadow=true;
 for(const side of [-1,1]){box(0xffb82f,platform.x+side*13.5,12.6,platform.z,.18,1.2,28);box(0xffb82f,platform.x,12.6,platform.z+side*13.5,28,1.2,.18)}
 const circle=mesh(new T.RingGeometry(3.8,4,48),0xffd44b,platform.x,12.08,platform.z);circle.rotation.x=-Math.PI/2;
 box(0xe5a13c,platform.x-9,13.8,platform.z-9,5,3.6,5);tube(scene,[platform.x+9,12,platform.z-9],[platform.x+9,21,platform.z-9],.28,0xeab851);
 scene.add(vessel);
 // Extended forward flight deck; the bridge is aft, behind the rotor clearance area.
 box(0x21445b,0,-2,8,28,4,50,vessel);box(0x952f2b,0,-3.1,8,27,1.8,49,vessel);
 box(0x647b75,0,-.25,8,28,.5,50,vessel);
 box(0xe3e8df,0,2.4,25,17,4.8,10,vessel);box(0x385a6d,0,3.9,19.94,15,1.2,.12,vessel);
 for(const side of [-1,1]){box(0xe7e9df,side*12.8,.03,0,.16,.06,24,vessel);}
 box(0xe7e9df,0,.03,-12,25.6,.06,.16,vessel);
 box(0xe7e9df,0,.03,12,25.6,.06,.16,vessel);
 const ring=mesh(new T.RingGeometry(6.7,7,48),0xffdf77,0,.075,0,vessel);ring.rotation.x=-Math.PI/2;for(const dx of [-2,2])box(0xeaece1,dx,.05,0,.6,.06,5,vessel);box(0xeaece1,0,.055,0,4.5,.07,.6,vessel);vessel.position.set(ship.x,ship.y,ship.z);vessel.rotation.y=ship.heading;
 }
 function makeHVAC(job){const p=new T.Group();scene.add(p);const i=rooftopJobs.indexOf(job),w=1.8+i*.22,d=2.4+i*.38,h=1.15+i*.18;
  if(gridMission){box(0x49595d,0,.14,0,w+.35,.28,d+.4,p);for(const dx of [-w*.4,w*.4]){box(0x6c838b,dx,.7,0,.19,1.15,d,p);for(const dz of [-d*.33,d*.33]){tube(p,[dx,.3,dz],[dx,1.25+i*.18,dz],.15,0x50656e);for(let k=0;k<4;k++)ell(0x86b7ae,dx,.55+k*.18,dz,.29,.07,.29,p)}}box(0xb6a269,0,.92,0,w*.65,.6,d*.52,p);p.position.set(job.pickup.x,height(job.pickup.x,job.pickup.z),job.pickup.z);return p;}
  box(0x414b4e,0,.12,0,w+.15,.24,d+.15,p);box(0xbfc5be,0,.24+h/2,0,w,h,d,p);
  for(let k=0;k<7;k++)box(0x596669,w/2+.015,.39+k*.11,0,.035,.045,d*.82,p);
  for(const z of [-d*.25,d*.25]){const fan=mesh(new T.CylinderGeometry(.43,.43,.06,16),0x394649,0,h+.27,z,p);for(let k=0;k<4;k++){const blade=box(0x8b9594,0,h+.315,z,.68,.025,.10,p);blade.rotation.y=k*Math.PI/4}}
  p.position.set(job.pickup.x,height(job.pickup.x,job.pickup.z),job.pickup.z);return p;
 }
 if(id===0||nightSearch){for(const [sx,sz] of stops){const bx=sx-9,bz=sz+5,g=height(bx,bz);const tent=mesh(new T.ConeGeometry(1.7,1.5,3),id===0?0xff8c37:0x7a5943,bx,g+.75,bz);tent.rotation.y=.5;for(let j=0;j<3;j++)box(0x706955,bx+j*.45,g+.17,bz+2,.35,.34,.6)}}
 let boat=null;const maydayVessels=[];if(boatMission){boat=new T.Group();scene.add(boat);ell(0x243e54,0,.1,0,2.9,1,6,boat);box(0xf3eee0,0,.8,0,4.2,.5,8.4,boat);box(0xca4d31,0,1.8,2.5,2.7,1.6,2.5,boat);box(0x244955,0,2.0,1.21,2.3,.65,.08,boat);tube(boat,[0,2.5,2.5],[0,5.1,2.5],.065,0xbcc7ca);ell(0xffc663,0,5.1,2.5,.14,.14,.14,boat).material=new T.MeshBasicMaterial({color:0xffb45c});const raft=new T.Group();scene.add(raft);ell(0xf3a132,0,.12,0,2.4,.6,3.15,raft);ell(0x343d3f,0,.50,0,1.92,.16,2.62,raft);const rim=mesh(new T.TorusGeometry(1.95,.35,12,36),0xe98424,0,.55,0,raft);rim.rotation.x=-Math.PI/2;rim.scale.y=1.28;box(0xffd366,0,.82,-1.75,2.3,.6,.75,raft);ell(0xffb55b,0,1.65,-1.8,.17,.17,.17,raft).material=new T.MeshBasicMaterial({color:0xffbf69});maydayVessels.push(boat,raft);for(let j=0;j<2;j++){const p=maydayPose(j,0,variation.boatSpeedMultiplier);maydayVessels[j].position.set(p.x,p.y,p.z);}}
 let payload=roofMission?makeHVAC(roofState.job):new T.Group();if(!roofMission){scene.add(payload);payload.position.set(target.x,gy,target.z);}
 if(roofMission){}else if(offshore){box(0x394b50,0,.15,0,2.8,.3,3.6,payload);box(0xe4aa45,0,.95,0,2.5,1.6,3.3,payload);for(const dx of [-1,1])box(0x575b51,dx,.95,0,.12,1.6,3.4,payload);}else if(fireMission){payload.visible=false}
 else if(industrial){box(0xb3a45d,0,.9,0,2.6,1.8,3.8,payload);box(0x333f41,0,.15,0,2.8,.3,4,payload);for(let j=-1.1;j<=1.2;j+=.35)box(0x555c4a,1.31,.9,j,.05,1.1,.14,payload);box(0x263c40,0,1.1,-1.91,1.6,.8,.05,payload)}
 else if(smokeLine){box(0xb5452f,0,.45,0,2.6,.9,1.9,payload);box(0x3a4648,0,1.15,0,1.5,1.1,1.5,payload);tube(payload,[-.6,1.7,.7],[.7,1.7,.7],.12,0x8a9494);box(0xe8b743,1.0,.75,-.85,.5,.12,.5,payload);}else if(shoalMission){box(0xbd8a4b,0,.75,0,2.1,1.5,1.7,payload);for(const sx of [-.65,.65])box(0x5b4a35,sx,.76,0,.18,1.54,1.74,payload);box(0xc9a25f,0,1.52,0,2.14,.08,1.74,payload);}else if(truckMission){box(0xeee1bf,0,.8,0,2.5,1.15,4.6,payload);box(0xc44e32,0,1.4,-1.0,2.5,1.25,2.2,payload);box(0x243f4e,0,1.6,-2.12,2.2,.75,.08,payload);for(let bx of [-1.22,1.22])for(let bz of [-1.45,1.45]){let wheel=mesh(new T.CylinderGeometry(.5,.5,.34,12),0x22292a,bx,.48,bz,payload);wheel.rotation.z=Math.PI/2}}
 else if(cargoMission){box(0xbd7837,0,.75,0,2.1,1.5,1.7,payload);for(let x of [-.65,.65])box(0x403f35,x,.76,0,.18,1.54,1.74,payload)}else{ell(0xe8b28a,0,1.85,0,.33,.35,.32,payload);box(0xf18a24,0,1.05,0,.7,.94,.48,payload);for(let x of [-.22,.22])box(0x29434b,x,.34,0,.23,.72,.27,payload);tube(payload,[-.3,1.4,0],[-.75,1.95,0],.13,0xe18a37);tube(payload,[.3,1.4,0],[.76,1.77,0],.13,0xe18a37)}
 if(medevacMission){const vest=payload.children[1];if(vest?.isMesh)vest.material=new T.MeshStandardMaterial({color:0xffb75b,emissive:0xd87916,emissiveIntensity:.42});}
 if(nightSearch)payload.visible=false;
 const maydayCrowds=[];if(maydayMission){for(let i=0;i<5;i++){const g=new T.Group();maydayVessels[i===4?1:0].add(g);g.position.set(i===4?0:(i%2?1.1:-1.1),i===4?.75:1.4,i===4?0:-2.8+Math.floor(i/2)*1.8);box(i===4?0xe84131:0xe3ad50,0,1,0,.55,.94,.42,g);ell(0xe8b28a,0,1.8,0,.28,.3,.28,g);for(const dx of [-.18,.18])box(0x29434b,dx,.34,0,.2,.7,.22,g);maydayCrowds.push(g);}}
 function refreshMaydayCrowds(){if(!maydayMission)return;maydayCrowds.forEach((g,i)=>g.visible=i===4?!rescue.raftPicked&&!(rescue.phase==='pickup'&&rescue.selected===1):i>=rescue.boatPicked+Number(rescue.phase==='pickup'&&rescue.selected===0));}
 const cliffCrowds=[];if(cliffMission){for(const p of rescueSites.slice(0,3)){const g=new T.Group();scene.add(g);g.position.set(p.x,height(p.x,p.z),p.z);box(p.critical?0xe84131:0xe3ad50,0,1,0,.65,.94,.48,g);ell(0xe8b28a,0,1.8,0,.31,.32,.3,g);for(const dx of [-.2,.2])box(0x29434b,dx,.34,0,.22,.7,.25,g);cliffCrowds.push(g);}}
 function refreshCliffCrowds(){if(!cliffMission)return;cliffCrowds.forEach((g,i)=>g.visible=!rescue.picked[i]&&!(rescue.phase==='pickup'&&rescue.selected===i));}
 function refreshFloodCrowds(){if(!floodMission)return;const site=floodSiteIndex(rescue);for(let i=0;i<floodCrowds.length;i++){const n=floodRemaining(rescue,i)-(i===site&&rescue.phase==='pickup'?1:0);for(let j=0;j<floodCrowds[i].length;j++)floodCrowds[i][j].visible=j<Math.max(0,n);}}
 if(recoveryMission){for(let j=1;j<missionOptions.recoveryJob.people;j++){const px=1.2*j,pz=.9;box(0xf2a33b,px,.95,pz,.55,1.45,.45,payload);ell(0xe8b28a,px,1.85,pz,.27,.3,.27,payload);}}
 const visualSignal=(nightRescueMission||nightSearch)?new T.Group():null;
 if(visualSignal){scene.add(visualSignal);const core=ell(0xffffff,0,0,0,.24,.24,.24,visualSignal);core.material=new T.MeshBasicMaterial({color:0xffffff});const glow=new T.Sprite(new T.SpriteMaterial({map:cloudTex,color:0xffffff,transparent:true,opacity:.85,depthWrite:false,blending:T.AdditiveBlending}));visualSignal.add(glow);glow.scale.set(5,5,1);visualSignal.userData={core,glow};visualSignal.visible=false;payload.visible=false;}
 const beacon=new T.Group();scene.add(beacon);let marker=mesh(new T.TorusGeometry(3.5,.13,6,44),0xff8b2e,0,.18,0,beacon);marker.rotation.x=Math.PI/2;let beaconTop=mesh(new T.OctahedronGeometry(1),0xff8428,0,6,0,beacon);beacon.position.set(whiteout?ridgePass.x:target.x,whiteout?height(ridgePass.x,ridgePass.z):gy,whiteout?ridgePass.z:target.z);if(medevacMission){const cue=new T.MeshBasicMaterial({color:0xffd180});marker.material=cue;beaconTop.material=cue;}if(nightSearch)beacon.visible=false;
 const thinFlare=thinAirMission?new T.Group():null;if(thinFlare){const p=thinAirSites.upper;thinFlare.position.set(p.x,height(p.x,p.z)+3,p.z);const flare=ell(0xff592c,0,0,0,.45,.45,.45,thinFlare);flare.material=new T.MeshBasicMaterial({color:0xff592c});const glow=new T.Sprite(new T.SpriteMaterial({map:cloudTex,color:0xff5c30,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));glow.scale.set(12,12,1);thinFlare.add(glow);scene.add(thinFlare);thinFlare.visible=false;}
 const craft=new T.Group();scene.add(craft);const orange=[0xec752b,0xf2c343,0xd45332,0x687b54,0xf07920,0xe64a2e,0xe64a2e][s.craft]||0xec752b,ivory=s.craft===3?0x9caa80:0xf0ead3,glass=0x244955,black=0x363c3a;
 if(s.craft===4){} // Dedicated Skycrane airframe below.
 else if(s.craft===3){} // Dedicated Chinook airframe below.
 else if(s.craft===2){} // Dedicated Atlas airframe below.
 else if(s.craft===1){} // Kestrel has its own visual-only airframe below.
 else if(s.craft===0||s.craft===5||s.craft===6||s.craft===7){} // Dedicated visual models are built below.
 else{ell(ivory,0,0,0,1.16,1,2,craft);ell(glass,0,.18,-.73,1.14,.89,1.4,craft);ell(orange,0,-.54,-.02,1.17,.56,1.92,craft);ell(orange,0,.8,.3,.69,.44,1.15,craft)}
 if(s.craft===2||s.craft===3||s.craft===4||(s.craft===5||s.craft===6||s.craft===7)){}else if(s.craft>=2){for(let bx of [-1.05,1.05])for(let bz of (s.craft===3?[-2.5,2.5]:[-1.1,1.3])){tube(craft,[bx,-.5,bz],[bx*1.2,-1.02,bz],.11,black);let wheel=mesh(new T.CylinderGeometry(.34,.34,.25,12),black,bx*1.2,-1.03,bz,craft);wheel.rotation.z=Math.PI/2}}
 else for(let x of [-1,1]){tube(craft,[x*.8,-.56,-.8],[x*1.1,-1.35,-.8],.08,black);tube(craft,[x*.8,-.5,.85],[x*1.1,-1.35,.85],.08,black);tube(craft,[x*1.1,-1.35,-1.65],[x*1.1,-1.35,1.5],.09,black);tube(craft,[x*1.1,-1.35,-1.65],[x*1.1,-1.1,-1.9],.09,black)}
 const craftDetails=new T.Group();craft.add(craftDetails);const rotorDiscs=[];
 const discMat=new T.MeshBasicMaterial({color:0xaab6b8,transparent:true,opacity:.11,side:T.DoubleSide,depthWrite:false});
 // Sculpted procedural airframes: continuous lofted cross sections rather than rectangular body shells.
 // Atlas no longer uses the shared loft.
 const rotors=[];function rotor(x,y,z,r){
  const group=fleetRotor(T,craft,s.craft,{mesh,box,tube},x,y,z,r);
  rotors.push(group);const disc=new T.Mesh(new T.CircleGeometry(r,48),discMat);
  disc.rotation.x=-Math.PI/2;disc.position.set(x,y+.035,z);craft.add(disc);rotorDiscs.push(disc);
 }
 const side=s.craft===3?1.3:s.craft===2?1.23:1.07,doorZ=s.craft===3?.15:s.craft===2?.4:.45;
 if(s.craft!==0&&s.craft!==1&&s.craft!==2&&s.craft!==3&&s.craft!==4&&(s.craft!==5&&s.craft!==6&&s.craft!==7))for(let sign of [-1,1]){const bx=sign*side;box(0x34444a,bx,.08,doorZ,.045,.96,s.craft===3?1.5:1.05,craftDetails);
  box(ivory,bx+sign*.026,-.23,doorZ,.055,.36,s.craft===3?1.41:.96,craftDetails);
  box(glass,bx+sign*.03,.29,doorZ,.056,.43,.78,craftDetails);
  box(0xa6aa9e,bx+sign*.07,-.15,doorZ+.3,.065,.055,.2,craftDetails);
  for(let j=0;j<3;j++)box(0x4b5551,bx+sign*.02,.59,.96+j*.14,.045,.1,.055,craftDetails);
  let nav=ell(sign<0?0xff3f32:0x39ff81,bx+sign*.12,-.12,.85,.095,.09,.12,craftDetails);nav.material=new T.MeshBasicMaterial({color:sign<0?0xff3f32:0x39ff81});
 }
 if(s.craft!==0&&s.craft!==1&&s.craft!==2&&s.craft!==3&&s.craft!==4&&(s.craft!==5&&s.craft!==6&&s.craft!==7)){for(let sign of [-1,1]){let exhaust=mesh(new T.CylinderGeometry(.15,.18,.46,10),0x545650,sign*.52,.65,s.craft===3?2.25:1.25,craftDetails);exhaust.rotation.x=Math.PI/2;}}
 if(s.craft!==0&&s.craft!==1&&s.craft!==2&&s.craft!==3&&s.craft!==4&&(s.craft!==5&&s.craft!==6&&s.craft!==7)){let antenna=box(0x3b4545,0,.85,s.craft===3?-1.1:1.25,.055,.58,.055,craftDetails);antenna.rotation.z=.16;}
 const strobe=ell(0xffdfc9,0,(s.craft===5||s.craft===6||s.craft===7)?2.05:1.16,(s.craft===5||s.craft===6||s.craft===7)?4.93:s.craft===3?2.4:.7,.12,.07,.12,craftDetails);strobe.material=new T.MeshBasicMaterial({color:0xff4636});
 const searchlight=new T.SpotLight(0xfff0cc,0,nightSearch?120:90,.55,.55,1.3);searchlight.position.set(0,-.8,-.7);searchlight.target.position.set(0,-30,nightSearch?-13:-5);craft.add(searchlight,searchlight.target);let searchlightLead=0;const searchlightDirection=new T.Vector3(),searchlightInverse=new T.Quaternion();const lampHousing=ell(0x303a3e,0,-.92,-.9,.22,.22,.25,craft);const lampLens=ell(0xfff1bb,0,-1.08,-.93,.15,.07,.17,craft);lampLens.material=new T.MeshBasicMaterial({color:0xfff1bb});
 let ravenTailRotor=null;
 if(s.craft===1){buildKestrel(T,craft,craftDetails,{mesh,box,ell,tube,rotor});}
 else{ravenTailRotor=fleetAirframe(T,craft,craftDetails,s.craft,{mesh,box,ell,tube,rotor})||null;}
 craft.traverse(o=>{if(o.isMesh&&!rotorDiscs.includes(o))o.castShadow=true});
 const wake=new T.Group();scene.add(wake);const wakeMaterial=new T.MeshBasicMaterial({color:0xd3f5f6,transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide});if(boatMission){for(let j=0;j<9;j++){const w=new T.Mesh(new T.RingGeometry(1.5+j*.55,1.65+j*.55,32,1,Math.PI*.1,Math.PI*.8),wakeMaterial);w.rotation.x=-Math.PI/2;w.position.set(0,.04,j*.75);wake.add(w)}}
 const wash=new T.Group();scene.add(wash);const washMat=new T.MeshBasicMaterial({color:0xe5eff0,transparent:true,opacity:.25,depthWrite:false,side:T.DoubleSide});for(let j=0;j<3;j++){const w=new T.Mesh(new T.RingGeometry(.91,1,48),washMat);w.rotation.x=-Math.PI/2;wash.add(w)}
 // The hoist cable lives in world space so it hangs independently of aircraft attitude.
 const hoistMount=new T.Vector3(0,s.craft===4?.25:-.85,s.craft===4?.6:0),anchor=new T.Vector3(),hook=new T.Vector3(),cableDelta=new T.Vector3(),upAxis=new T.Vector3(0,1,0),pickupStart=new T.Vector3(),rescueHoistOffset=new T.Vector3();
 if(id===7&&!floodMission){for(const side of [-1,1]){box(0xfac14c,depot.x+side*7,.08,depot.z,.35,.12,14);box(0xfac14c,depot.x,.08,depot.z+side*7,14,.12,.35)}}
 let harnessHeight=roofMission?1.65:industrial?1.8:truckMission?1.9:cargoMission?1.48:1.42;let slingLength=0,slingX=0,slingZ=0,swingVx=0,swingVz=0,slingLifted=false,cableCommand=0,cablePointer=null,cableKey=null,cableRate=0;let loadSupported=false,contactTime=0,loadClearance=0,contactSurface=0,pumpGap=0,pumpAirSpeed=0,pumpVerticalSpeed=0;let emptyLength=0,emptyGoal=null,emptySwing={x:0,z:0,vx:0,vz:0},emergencyUntil=0;let recoveringAircraft=false;let overloadSeconds=0,brokenDrop=null,lastCriticalWarning=-100;
 let waterLoaded=false,drops=0,dropFx=0;const requiredDrops=2;
 const spray=new T.Group();scene.add(spray);if(fireMission){for(let j=0;j<36;j++){const d=mesh(orb,0x8ed9eb,0,0,0,spray);d.scale.set(.12,.35,.12)}spray.visible=false}
 const fireVisuals=[];if((crewMission||fireMission)){for(const [i,p] of fireZones.entries()){const g=height(p.x,p.z),flameGroup=new T.Group(),smokeGroup=new T.Group();scene.add(flameGroup,smokeGroup);flameGroup.position.set(p.x,g,p.z);for(let j=0;j<15;j++){const fx=(rand()-.5)*32,fz=(rand()-.5)*28,fh=2+rand()*5;const m=mesh(new T.ConeGeometry(.9+rand(),fh,7),j%2?0xffa329:0xf34615,fx,fh*.5+height(p.x+fx,p.z+fz)-g,fz,flameGroup);m.material=new T.MeshBasicMaterial({color:j%2?0xffa329:0xf34615});}if(cloudTex)for(let j=0;j<10;j++){const m=new T.SpriteMaterial({map:cloudTex,color:0x4b4944,transparent:true,opacity:.45,depthWrite:false}),sp=new T.Sprite(m);sp.userData={x:(vr()-.5)*24,z:(vr()-.5)*19,phase:vr()};smokeGroup.add(sp);}const geo=new T.PlaneGeometry(56,56,14,14);geo.rotateX(-Math.PI/2);const ap=geo.attributes.position;for(let j=0;j<ap.count;j++)ap.setY(j,height(p.x+ap.getX(j),p.z+ap.getZ(j))+.075);geo.computeVertexNormals();const scar=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x322920,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));scar.position.set(p.x,0,p.z);scene.add(scar);const asset=new T.Group();scene.add(asset);if(p.asset){const ax=p.x+39,az=p.z+14,ag=height(ax,az);asset.position.set(ax,ag,az);box(i===3?0xdecf8b:0xc5ad8a,0,2,0,7,4,5,asset);box(0x754c38,0,4.2,0,7.5,.5,5.5,asset);if(i===3){for(let j=0;j<3;j++){box(0xe8a42e,-3+j*2,.8,4,.55,1.4,.45,asset);ell(0xf0d4ad,-3+j*2,1.75,4,.25,.25,.25,asset);}}}fireVisuals.push({flameGroup,smokeGroup,scar,asset});}}
 const bucket=new T.Group();craft.add(bucket);if(fireMission){tube(bucket,[0,-.8,0],[0,-2.4,0],.035,black);mesh(new T.CylinderGeometry(.42,.65,.8,12),0xe96c26,0,-2.75,0,bucket);bucket.visible=false}
 function currentAirliftPhase(){if(!truckMission)return null;if(smokeLine)return [{marker:'Lake camp',action:'Attach pump',radio:'Dispatch: the pump module waits at the lake staging camp. Lower the hook, hover over it and attach.'},{marker:'Ridge drop',action:'Release pump',radio:'Dispatch: pump slung. Keep clear of the fire edge and lower it into the marked ridge clearing.'},{marker:'Base',action:'Land at base',returning:true,radio:'Dispatch: pump set down at the ridge clearing. Return to base and land.'}][smokeStage===1?2:aboard?1:0];if(offshore)return [{marker:'Shore staging yard',action:'Attach equipment',radio:'Dispatch: collect the equipment at the shore staging yard.'},{marker:'Offshore platform',action:'Release equipment',radio:'Dispatch: lower the equipment onto the yellow offshore platform circle.'},{marker:'Moving supply ship',action:'Land on ship',returning:true,radio:'Dispatch: delivery confirmed. Match the moving ship and land on its marked deck.'}][offshoreStage];if(roofMission)return {...roofState,returning:roofState.phase==='return'};return airliftPhase({mission:id,stage:industrialStage,aboard,depotDelivered})}
 function objective(){if(goldenHour)return goldenStage===0?{x:goldenContract.crashSite.x,z:goldenContract.crashSite.z,name:'Crash scene'}:{x:goldenContract.hospital.x,z:goldenContract.hospital.z,name:'Hospital pad'};if(shoalMission)return shoalStage===0?{x:shoalContract.harbor.x,z:shoalContract.harbor.z}:shoalStage===1?{x:shoalContract.yard.x,z:shoalContract.yard.z}:shoalStage===2?{x:shoalContract.keeper.x,z:shoalContract.keeper.z}:{x:0,z:0};if(avalancheMission)return avalancheStage<avalancheContract.slopes.length?{x:avalancheContract.slopes[avalancheStage].x,z:avalancheContract.slopes[avalancheStage].z}:{x:0,z:0};if(smokeLine)return smokeStage===1?{x:0,z:0}:aboard?{x:smokeContract.drop.x,z:smokeContract.drop.z}:target;if(crewMission)return crewOps.crewGuidance(crew);if(medevacMission)return medevacObjective(medevac);if(thinAirMission)return thinAirObjective(thinAir,thinGuide);if(fireMission)return fire.done?{x:0,z:0}:waterLoaded?fireZones[fireSelected]:fireLakes[lakeSelected];if(nightSearch&&midnight.phase!=='search')return midnight.phase==='transfer'&&midnight.critical?midnightHospital:{x:0,z:0};if(maydayMission&&rescue.phase==='pickup')return target;if(recoveryMission)return aboard?{x:0,z:0}:target;if(recoveringAircraft)return {x:0,z:0};if(rescueMission)return broadSearch()?searchArea():rescueDestination(rescue);if(cableMission)return carried>=stops.length?{x:0,z:0}:target;if(offshore)return offshoreStage===0?target:offshoreStage===1?platform:ship;if(roofMission)return roofState.destination;if(timber)return delivered===2?{x:0,z:0}:aboard?camp:target;const phase=currentAirliftPhase();if(phase)return airliftDestination(phase,{target,depot,plant,pumpSite,pumpDrop,base:{x:0,z:0}});return whiteout?(missionStage===0?ridgePass:missionStage===2?aidStation:missionStage===4?{x:0,z:0}:target):fireMission&&!waterLoaded&&!aboard?waterSource:nightSearch&&!located&&!aboard?searchZone():target}
 function nextStop(){stopIndex++;[target.x,target.z]=stops[stopIndex];gy=cableMission?cableTargetHeight(stopIndex,height):roofMission?22.5:height(target.x,target.z);located=!nightSearch;payload.position.set(target.x,gy,target.z);payload.visible=true;beacon.position.set(target.x,gy,target.z);beacon.visible=located;aboard=false;rope.visible=false;}
 let rope=box(0x383f38,0,0,0,.055,1,.055,scene);rope.visible=false;const winchHook=mesh(new T.SphereGeometry(.24,10,8),0xd5d7d0,0,0,0,scene);winchHook.visible=false;if(medevacMission){rope.material=new T.MeshBasicMaterial({color:0xfce2a9});winchHook.material=new T.MeshBasicMaterial({color:0xffdc9b});}if(truckMission){winchHook.material=new T.MeshBasicMaterial({color:0xffb52b});winchHook.scale.setScalar(1.6)}craft.rotation.order='YXZ';let rain=null;function applyWeather(){weather=avalancheMission?'Snow':(missionOptions.contractWeather||(s.weather==='Regional'?level[4]:s.weather));forecast=weatherPlan(id,weather,s.difficulty);const sky=weather==='Storm'?0x788798:weather==='Fog'?0xb8c8c3:weather==='Smoke'?0xb59a7f:region===2?0xb3d7e0:0xbbd8e4;scene.background.set(sky);scene.fog.color.set(sky);scene.fog.density=(weather==='Fog'?.014:weather==='Storm'?.009:weather==='Smoke'?.0125:avalancheMission?.0045:thinAirMission?.00045:expanded&&!nightSearch&&!nightRescueMission?.00135:.0022)*(1+(variation.visibilityPenalty||0));if(rain){scene.remove(rain);rain.geometry.dispose();rain.material.dispose();rain=null;}if(['Rain','Storm','Snow'].includes(weather)){let pts=[];for(let i=0;i<(quality.detail>=2?1000:quality.detail===1?600:300);i++)pts.push((rand()-.5)*80,rand()*45,(rand()-.5)*80);let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));rain=new T.Points(g,new T.PointsMaterial({color:0xf1f6f4,size:weather==='Snow'?(avalancheMission?.28:.17):.09}));scene.add(rain)}applyLighting()}
 function applyLighting(){const night=medevacMission||nightRescueMission||nightSearch||s.timeOfDay==='Night',gold=!night&&s.timeOfDay==='Golden hour';const shade=night?0x17253d:gold?0xe2af91:weather==='Storm'?0x788798:weather==='Fog'?0xb8c8c3:weather==='Smoke'?0xb59a7f:region===2?0xb3d7e0:0xbbd8e4;scene.background.set(shade);scene.fog.color.set(shade);hemi.color.set(night?0x7a9cdb:gold?0xffd1ac:0xfff8e5);hemi.intensity=night?.58:gold?1.4:2;sun.color.set(night?0x8ea8d5:gold?0xffad6e:0xffedcd);sun.intensity=night?.65:gold?2.8:2.5;searchlight.intensity=night?(nightSearch?8500:4500):0;clouds.children.forEach(o=>{o.material.color.set(night?0x7485a0:gold?0xffd5b1:0xffffff)});}
 function applyQuality(){quality=qualityLevels[s.graphics]||qualityLevels.High;renderer.setPixelRatio(Math.min(devicePixelRatio,quality.pixel));const useShadow=quality.shadow>0;if(renderer.shadowMap)renderer.shadowMap.enabled=useShadow;sun.castShadow=useShadow;if(useShadow&&sun.shadow.mapSize.x!==quality.shadow){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(quality.shadow,quality.shadow)}terrainMat.map=quality.detail&&!avalancheMission?groundTex:null;terrainMat.needsUpdate=true;detail.visible=quality.detail>=1;ultraDetail.visible=quality.detail>=3;craftDetails.visible=quality.detail>=1||s.craft===3;rotorDiscs.forEach(o=>o.visible=quality.detail>=1);clouds.visible=quality.detail>=1&&!thinAirMission;scene.traverse(o=>{if(o.isMesh&&o.material)o.material.needsUpdate=true});applyWeather()}
 applyQuality();
 const hoistDuration=medevacMission?4.5:rescueMission?6:([3.5,4,4.5,4,6,1,6,7][id]||4), pickupRadius=(rescueMission?6:([7,7,6,5,4,11,5,6][id]||6))*rules.tolerance;
 const equipment=aircraftPerformance(s.aircraftUpgrades,s.craft),fuelCapacity=(thinAirMission?Math.max(1400,air[1]*3.5):goldenHour?air[1]*1.6:shoalMission?air[1]*1.8:avalancheMission?air[1]*1.5:smokeLine?air[1]*2:medevacMission||recoveryMission||rescueMission||nightSearch||boatMission||fireMission||offshore||roofMission||whiteout||cableMission?air[1]*(cableMission?2.7:2.5):industrial?air[1]*3.5:air[1])+equipment.fuelLitres+hq.fuelLitres,fuelBurnScale=fireMission?.62:smokeLine?.85:rescueMission?.8:timber?.55:id===0?.58:industrial?difficulty.burn:whiteout?.85:cableMission?.72:1;let forwardFuel=forwardReserve,forwardRefueling=false;let x=forwardStart?.x??0,z=forwardStart?.z??0,y=(forwardStart?forwardGround+.30:padTop)+1.36,vx=0,vz=0,vy=0,fuel=fuelCapacity,grounded=true,aboard=false,hoist=0,cableDeploy=0,cableDown=false,landing=false,paused=false,ended=false,clock=0,last=performance.now(),notice='',noticeUntil=0,raf;
 const checkpointKey='rotor-rescue-flight-v1-'+id;let checkpointAt=-5,checkpointPhase='';
 function clearCheckpoint(){if(roofMission&&!practice)try{localStorage.removeItem(checkpointKey)}catch{}}
 function saveCheckpoint(force=false){
 if(practice||recoveringAircraft||!roofMission||ended||brokenDrop||(!force&&clock-checkpointAt<5)||clock<10&&roofState.index===0&&!aboard)return;
 try{localStorage.setItem(checkpointKey,JSON.stringify({v:1,id,craft:s.craft,difficulty:s.difficulty,index:roofState.index,carrying:roofState.carrying,errors:roofErrors.slice(),x,y,z,vx,vy,vz,grounded,fuel,clock,airborneSeconds,activeFault,plannedFault,heading:craft.rotation.y,pitch:craft.rotation.x,roll:craft.rotation.z,precisionHover,slingLength,slingX,slingZ,swingVx,swingVz,slingLifted,emptyLength,emptySwing,payload:[payload.position.x,payload.position.y,payload.position.z],overloadSeconds}));checkpointAt=clock;checkpointPhase=roofState.index+':'+roofState.phase;saveIndicator.textContent='FLIGHT SAVED'}catch{saveIndicator.textContent='SAVE UNAVAILABLE'}
 }
 function restoreCheckpoint(){
 if(!roofMission)return false;let q;try{q=JSON.parse(localStorage.getItem(checkpointKey)||'null')}catch{return false}
 if(!q||q.v!==1||q.id!==id||q.craft!==s.craft||q.difficulty!==s.difficulty||!Number.isInteger(q.index)||q.index<0||q.index>rooftopJobs.length||typeof q.carrying!=='boolean'||q.carrying&&q.index===rooftopJobs.length||!Array.isArray(q.payload)||q.payload.length!==3||!Array.isArray(q.errors)||q.errors.length!==q.index||!q.errors.every(Number.isFinite)||![q.x,q.y,q.z,q.vx,q.vy,q.vz,q.fuel,q.clock,q.airborneSeconds,q.heading,q.pitch,q.roll,q.slingLength,q.slingX,q.slingZ,q.swingVx,q.swingVz,q.emptyLength,q.overloadSeconds,...q.payload].every(Number.isFinite)||q.fuel<=0||q.clock<0||q.y<height(q.x,q.z)||q.y>121||q.x<world.minX||q.x>world.maxX||q.z<world.minZ||q.z>world.maxZ||q.slingLength<0||q.slingLength>35||q.emptyLength<0||q.emptyLength>30)return false;
 roofState=rooftopState(q.index,q.carrying);roofErrors.push(...q.errors);scene.remove(payload);
 for(let j=0;j<q.index;j++){const job=rooftopJobs[j],installed=makeHVAC(job);installed.position.set(job.drop.x,job.drop.y,job.drop.z);if(j===q.index-1&&roofState.phase==='return')payload=installed;}
 if(roofState.job){payload=makeHVAC(roofState.job);payload.position.set(...q.payload);loadKg=roofState.job.kg;harnessHeight=1.65+roofState.index*.18;target.x=roofState.job.pickup.x;target.z=roofState.job.pickup.z;gy=height(target.x,target.z)}
 x=q.x;y=q.y;z=q.z;vx=q.vx;vy=q.vy;vz=q.vz;grounded=q.grounded===true;fuel=Math.min(fuelCapacity,q.fuel);clock=q.clock;airborneSeconds=q.airborneSeconds;aboard=q.carrying;craft.position.set(x,y,z);craft.rotation.set(q.pitch,q.heading,q.roll,'YXZ');craft.updateMatrixWorld(true);
 slingLength=q.slingLength;slingX=q.slingX;slingZ=q.slingZ;swingVx=q.swingVx;swingVz=q.swingVz;slingLifted=q.slingLifted===true;emptyLength=q.emptyLength;emptyGoal=null;emptySwing=q.emptySwing&&[q.emptySwing.x,q.emptySwing.z,q.emptySwing.vx,q.emptySwing.vz].every(Number.isFinite)?q.emptySwing:{x:0,z:0,vx:0,vz:0};overloadSeconds=q.overloadSeconds;precisionHover=q.precisionHover===true;hoverButton.textContent='Hover assist: '+(precisionHover?'ON':'OFF');hoverButton.setAttribute('aria-pressed',String(precisionHover));rope.visible=aboard||emptyLength>.001;activeFault=['power','hydraulics'].includes(q.activeFault)?q.activeFault:null;plannedFault=q.plannedFault&&['power','hydraulics'].includes(q.plannedFault.type)&&Number.isFinite(q.plannedFault.at)?q.plannedFault:null;
 if(activeFault){faultNotice.hidden=false;faultNotice.textContent=activeFault==='power'?'ENGINE POWER REDUCED · LAND SAFELY':'HYDRAULIC RESPONSE REDUCED · LAND SAFELY'}
 checkpointAt=clock;checkpointPhase=roofState.index+':'+roofState.phase;saveIndicator.textContent='FLIGHT RESTORED';return true;
 }
 const pageHideCheckpoint=()=>saveCheckpoint(true);
 const keys=new Set(),tip=field.querySelector('.flighttip'),winchStatus=field.querySelector('#winchStatus'),speedReadout=field.querySelector('#flightGroundSpeed'),altReadout=field.querySelector('#flightAltitude'),fuelReadout=field.querySelector('#flightFuel'),headingReadout=field.querySelector('#flightHeading'),windReadout=field.querySelector('#flightWind'),signalReadout=field.querySelector('#flightSignal');const patientCue=document.createElement('div');patientCue.className='patient-aboard';patientCue.hidden=true;patientCue.setAttribute('role','status');field.append(patientCue);let signalReading={active:false,strength:'SILENT',heading:null};if(signalReadout)signalReadout.hidden=!nightSearch;const faultNotice=document.createElement('div');faultNotice.hidden=true;faultNotice.style.cssText='position:absolute;left:50%;top:64px;transform:translateX(-50%);z-index:6;background:#702d25ee;color:white;border-radius:6px;padding:6px 9px;max-width:70%;text-align:center;font:600 12px system-ui;pointer-events:none';field.append(faultNotice);const audio=createRotorAudio(s.craft),setWinchStatus=(state,html)=>{if(winchStatus.dataset.state!==state)winchStatus.dataset.state=state;if(winchStatus.innerHTML!==html)winchStatus.innerHTML=html};const radio=createDispatchRadio(()=>s.audio&&s.radioVoice!==false&&!paused&&!ended,globalThis,()=>s.dispatchVoice||'');if(!practice){const _open=missionDispatchLine(id);msg('Dispatch: '+_open);}
 const hud=field.querySelector('.hud');
 const hudObserver=new ResizeObserver(()=>{
  field.style.setProperty('--hud-bottom',(hud.offsetTop+hud.offsetHeight+4)+'px');
 });
 hudObserver.observe(hud);
 const saveIndicator=document.createElement('small');saveIndicator.style.cssText='display:block;font-size:10px;color:#b7f0c5';saveIndicator.textContent='AUTOSAVE READY';if(roofMission&&!practice)field.querySelector('.hud>div').append(saveIndicator);
 const thinMSL=document.createElement('small');if(thinAirMission){thinMSL.style.cssText='display:block;font-size:11px;color:#e3f4ff';altReadout.after(thinMSL);}
 const towerReadout=document.createElement('div');if(roofMission){towerReadout.innerHTML='<span id="towerLabel">TARGET HEIGHT</span><strong id="towerHeight">— ft</strong><span id="towerRelative" style="display:block;font-size:10px">—</span>';field.querySelector('.flight-readouts').append(towerReadout);}
 const runReadout=document.createElement('div');runReadout.className='flight-run';runReadout.hidden=!(goldenHour||shoalMission||avalancheMission);runReadout.innerHTML='<span></span><strong></strong><small></small>';field.querySelector('.flight-readouts').append(runReadout);
 const speaker=field.querySelector('#flightSoundToggle');
 function syncAudio(){radio.sync();
  showSpeaker(speaker,s.audio);
  if(!s.audio||paused||ended){audio.pause();return}
  audio.play();
 }
 speaker.onclick=()=>{s.audio=!s.audio;events.save();syncAudio()};
 function unlockRadio(){radio.unlock()}
 const winch=field.querySelector(cargoMission?'[data-key=c]':'[data-key=r]');field.querySelector(cargoMission?'[data-key=r]':'[data-key=c]').remove();if(fireMission)winch.textContent='Fill bucket';if(avalancheMission)winch.textContent='Drop charge';if(goldenHour)winch.hidden=true;if(truckMission)winch.textContent=currentAirliftPhase().action;winch.classList.add('winch-control');const winchStack=document.createElement('div');
 winchStack.className='winch-control winch-stack';winch.classList.remove('winch-control');
 const hookShortcut=document.createElement('button');hookShortcut.type='button';hookShortcut.textContent='Hook view';hookShortcut.id='hookCameraView';hookShortcut.setAttribute('aria-label','Switch to hook view');hookShortcut.hidden=true;hookShortcut.setAttribute('aria-pressed','false');
 const manualWinch=document.createElement('button');manualWinch.type='button';if(truckMission)manualWinch.dataset.key='r';manualWinch.textContent='Lower hook';manualWinch.setAttribute('aria-label','Deploy or stow empty sling hook');manualWinch.hidden=!truckMission;
 const emergency=document.createElement('button');emergency.type='button';emergency.textContent='Emergency release';emergency.hidden=true;emergency.style.background='#8f3529';emergency.onclick=()=>{if(paused||ended||!aboard||brokenDrop)return;if(emergencyUntil<=clock){emergencyUntil=clock+3;emergency.textContent='Confirm DROP';msg('Tap Confirm DROP to jettison cargo.');return}beginCargoDrop('Emergency release',vx+swingVx,vz+swingVz,vy+relativeVerticalSpeed({x:slingX,z:slingZ,vx:swingVx,vz:swingVz},slingLength,cableRate),true);};const floodDepartButton=document.createElement('button');floodDepartButton.type='button';floodDepartButton.textContent='Evacuate now';floodDepartButton.hidden=true;floodDepartButton.onclick=()=>{if(paused||ended||hoist||cableDeploy||cableDown)return;if(nightSearch){if(midnight.phase==='search'&&midnight.onboard){midnight=midnightDepart(midnight);sendMidnightTransfer();}return}if(!groupRescue||!['pickup','search'].includes(rescue.phase)||rescue.onboard===0)return;rescue=rescueContract.rescueDepart(rescue);sendFloodHospital('Dispatch: Early evacuation.');};winchStack.append(manualWinch,emergency,winch);
 const medevacSkip=document.createElement('button');medevacSkip.type='button';medevacSkip.textContent='Skip optional pickup';medevacSkip.hidden=true;
 if(medevacMission)winchStack.append(medevacSkip);
 medevacSkip.onclick=()=>{if(paused||ended||hoist||cableDeploy||cableDown)return;const next=medevacSkipOptional(medevac);if(next===medevac)return;medevac=next;syncMedevacTarget();msg('Dispatch: Optional pickup skipped. Return to base.');};
 const medevacStatus=document.createElement('span');medevacStatus.id='medevacIntegrity';medevacStatus.textContent='Airframe 100%';medevacStatus.dataset.underFire='false';field.querySelector('#instruments').append(medevacStatus);medevacStatus.id='airframeIntegrity';const _baseIntegrity=(s.fleetCare&&s.fleetCare[s.craft]&&Number.isFinite(s.fleetCare[s.craft].condition))?s.fleetCare[s.craft].condition:100;let flightIntegrity=_baseIntegrity;medevacStatus.textContent=integrityLabel(flightIntegrity);medevacStatus.dataset.tone=integrityTone(flightIntegrity);
 function syncCrewTarget(){
  const p=crewOps.crewGuidance(crew);
  target.x=p.x;target.z=p.z;gy=height(p.x,p.z);
  carried=crew.crewOnboard;aboard=carried>0;
  located=['scramble','extract','optional'].includes(crew.phase);
  payload.position.set(p.x,gy,p.z);payload.visible=located;
  beacon.position.set(p.x,gy+.2,p.z);beacon.visible=true;
  winch.disabled=!located;updateMap();
 }
 function syncMedevacTarget(){
  const p=medevacObjective(medevac),pickup=medevacCanPickup(medevac);
  located=pickup;payload.visible=pickup;
  if(pickup){target.x=p.x;target.z=p.z;gy=height(p.x,p.z);payload.position.set(p.x,gy,p.z);}
  beacon.position.set(p.x,medevac.phase==='return'?baseY+.3:height(p.x,p.z)+.15,p.z);beacon.visible=true;
  medevacSkip.hidden=medevac.phase!=='optionalC';winch.textContent='Winch';winch.disabled=!pickup;
  updateMap();
 }
if(groupRescue||nightSearch)winchStack.append(floodDepartButton);field.append(winchStack);
 const cliffPick=document.createElement('button');cliffPick.type='button';cliffPick.hidden=true;cliffPick.onclick=()=>{if(paused||ended||hoist||cableDeploy||cableDown||!(cliffMission||maydayMission)||rescue.phase!=='pickup')return;const ids=maydayMission?maydayChoices(rescue):cliffChoices(rescue);if(ids.length<2)return;rescue=(maydayMission?maydaySelect:cliffSelect)(rescue,ids[(ids.indexOf(rescue.selected)+1)%ids.length]);if(maydayMission)syncMaydayTarget();else syncCliffTarget();msg('Selected: '+rescuePatient(rescue).name);};if(cliffMission||maydayMission)winchStack.append(cliffPick);
 const firePick=document.createElement('button');firePick.type='button';firePick.hidden=!fireMission;firePick.onclick=()=>{if(paused||ended||!fireMission||fire.done||fireFill)return;if(waterLoaded){const ids=fireActive(fire);fireSelected=ids[(ids.indexOf(fireSelected)+1)%ids.length];}else lakeSelected=(lakeSelected+1)%fireLakes.length;syncFireTarget();};if(fireMission)winchStack.append(firePick);
 const actionCue=document.createElement('small');actionCue.className='action-cue';winchStack.prepend(actionCue);
 function sendMidnightTransfer(){aboard=true;payload.visible=false;const d=objective();beacon.position.set(d.x,height(d.x,d.z)+.1,d.z);beacon.visible=true;msg('Dispatch: '+midnight.onboard+' aboard. Land at '+(midnight.critical?'hospital H':'headquarters')+'.');updateMap();}
 function syncMaydayTarget(){const p=maydayPose(rescue.selected,clock,variation.boatSpeedMultiplier);target.x=p.x;target.z=p.z;gy=(rescue.selected===0?1.4:.75)+p.y;located=rescue.phase==='pickup';payload.position.set(target.x,gy,target.z);payload.visible=located;beacon.position.set(target.x,gy,target.z);beacon.visible=located;refreshMaydayCrowds();updateMap();}
 function syncCliffTarget(){const p=rescuePatient(rescue);target.x=p.x;target.z=p.z;gy=patientHeight(p);located=rescue.phase==='pickup';payload.position.set(p.x,gy,p.z);payload.visible=located;beacon.position.set(p.x,gy,p.z);beacon.visible=located;refreshCliffCrowds();updateMap();}
 function sendFloodHospital(prefix){aboard=true;payload.visible=false;refreshFloodCrowds();refreshCliffCrowds();refreshMaydayCrowds();const d=rescueDestination(rescue);beacon.position.set(d.x,height(d.x,d.z)+.1,d.z);beacon.visible=true;msg(prefix+' '+rescue.onboard+' aboard ('+rescue.criticalOnboard+' critical). Land at '+floodDestinationLabel(rescue)+'.');updateMap();}
 function syncFireTarget(){const p=objective();beacon.position.set(p.x,fire.done?baseY+.3:waterLoaded?height(p.x,p.z)+.2:0,p.z);beacon.visible=true;firePick.textContent=(waterLoaded?'Zone: ':'Lake: ')+p.name+' ▸';firePick.hidden=fire.done;updateMap();}
 function groundRescueStage(){
  if(recoveringAircraft||aboard||hoist||!located||!personWinch||(carried+1)*loadKg>air[2])return false;
  if(crewMission)return crewOps.crewCanPickup(crew,x,z)||crewOps.crewCanOptional(crew,x,z);
  if(medevacMission)return medevacCanPickup(medevac);if(id===0||recoveryMission)return true;
  if(nightSearch)return midnight.phase==='search'&&midnight.picked<2&&midnight.onboard<midnight.capacity;
  if(whiteout)return missionStage===1||missionStage===3;
  if(rescueMission)return rescue.phase==='pickup'&&(!groupRescue||cliffMission&&rescue.selected===3&&cliffChoices(rescue).includes(3));
  return false;
 }
 function canGroundBoard(px,pz,floor){
  if(!groundRescueStage()||Math.hypot(px-target.x,pz-target.z)>12||Math.abs(floor-gy)>2.5||Math.hypot(px,pz)<=7.5||onForwardPad(forwardBase,px,pz))return false;
  if(waterAt(px,pz)||waterAt(target.x,target.z)||nearTrees(treeIndex,px,pz).some(t=>Math.hypot(t.x-px,t.z-pz)<7+t.h*.15)||blocks.some(b=>Math.hypot(b.x-px,b.z-pz)<10))return false;
  for(let j=0;j<8;j++){const angle=j*Math.PI/4,sx=px+4*Math.cos(angle),sz=pz+4*Math.sin(angle),h=height(sx,sz);if(waterAt(sx,sz,h)||Math.abs(h-floor)>1.3)return false;}
  for(let j=1;j<5;j++){const f=j/5,sx=px+(target.x-px)*f,sz=pz+(target.z-pz)*f,h=height(sx,sz);if(waterAt(sx,sz,h)||Math.abs(h-(floor+(gy-floor)*f))>1.5)return false;}
  return true;
 }
 function completeWinchPickup(){winchHook.visible=false;cableDown=false;winch.textContent=timber?'Lower crate':'Winch';if(multi)carried++;payload.visible=rope.visible=false;if(shoalMission){if(shoalStage===0){aboard=true;shoalStage=1;loadKg=shoalContract.crateKg;harnessHeight=1.5;crateLine=3;winch.textContent='Lower crate';beacon.position.set(shoalContract.yard.x,7.85,shoalContract.yard.z);beacon.visible=true;msg('Dispatch: Crate secured. Fly to Shoal Light and lower it in the marked yard.');noticeUntil=clock+7;}else{aboard=true;shoalStage=3;loadKg=shoalContract.keeperKg;harnessHeight=1.42;winch.textContent='Winch';shoalKeeper.visible=false;beacon.position.set(0,baseY+.3,0);beacon.visible=true;msg('Dispatch: Keeper aboard. Return to base and land.');noticeUntil=clock+7;}updateMap();return;}if(crewMission){crew=crew.phase==='optional'?crewOps.crewOptionalPickup(crew):crewOps.crewPickup(crew);syncCrewTarget();msg('Dispatch: '+crewOps.crewObjective(crew));}else if(medevacMission){medevac=medevacPickup(medevac);aboard=true;carried=medevac.onboard;syncMedevacTarget();msg('Dispatch: Patient aboard. Proceed to '+medevacObjective(medevac).name+'.');}else if(thinAirMission){thinAir=thinAirAdvance(thinAir,'pickup');aboard=true;carried=1;beacon.position.set(0,baseY+.3,0);beacon.visible=true;msg(thinAir.phase==='upperReturn'?'Dispatch: Upper climber secured. Expect a gentle sink; fly west away from the summit and descend through the valley to base.':'Dispatch: Lower climber aboard. Return to base for transfer.');noticeUntil=clock+6;updateMap();}else if(nightSearch){midnight=midnightPickup(midnight);carried=midnight.onboard;if(midnight.picked===1){nextStop();payload.visible=false;}if(midnight.phase==='transfer')sendMidnightTransfer();else{msg('Dispatch: Critical patient aboard. Tap Evacuate now for hospital H, or locate the second survivor first.');updateMap();}}else if(rescueMission){rescue=rescueHoisted(rescue);if(maydayMission){carried=rescue.onboard;if(rescue.phase==='medical')sendFloodHospital('Dispatch: Evacuation required.');else{aboard=false;syncMaydayTarget();msg('Dispatch: '+rescue.onboard+'/'+rescue.capacity+' aboard. '+(4-rescue.boatPicked)+' crew and '+Number(!rescue.raftPicked)+' raft patient waiting. Select next target or evacuate now.');}}else if(cliffMission){carried=rescue.onboard;if(rescue.phase==='medical'){sendFloodHospital('Dispatch: Evacuate now.');}else{aboard=false;syncCliffTarget();msg('Dispatch: '+rescue.onboard+'/'+rescue.capacity+' aboard. '+(rescue.phase==='search'?'Search for the missing climber or evacuate now.':'Select the next climber or evacuate now.'));}}else if(floodMission){carried=rescue.onboard;if(rescue.phase==='medical'){sendFloodHospital(rescue.onboard>=rescue.capacity?'Dispatch: Cabin full.':'Dispatch: No eligible cabin space or survivors remaining.');}else{aboard=false;const p=rescuePatient(rescue);target.x=p.x;target.z=p.z;gy=patientHeight(p);payload.position.set(p.x,gy,p.z);payload.visible=true;beacon.position.set(p.x,gy,p.z);beacon.visible=true;refreshFloodCrowds();msg('Dispatch: '+rescue.onboard+'/'+rescue.capacity+' aboard. '+floodRemaining(rescue,floodSiteIndex(rescue))+' waiting at '+p.name+'. Continue winching or evacuate now.');updateMap();}}else{aboard=true;beacon.position.set(rescueHospital.x,height(rescueHospital.x,rescueHospital.z)+.1,rescueHospital.z);beacon.visible=true;msg('Dispatch: Survivor aboard. Full flight control restored. Proceed to the field hospital for medical transfer.');updateMap();}}else if(whiteout){aboard=true;if(missionStage===1){missionStage=2;beacon.position.set(aidStation.x,height(aidStation.x,aidStation.z)+.3,aidStation.z);msg('Climber aboard. Deliver them to the marked mountain aid station.')}else{missionStage=4;beacon.position.set(0,baseY+.3,0);msg('Ranger aboard. Return to base through the storm.')}}else if(collectTogether&&stopIndex+1<stops.length){nextStop();msg(cableMission?'Dispatch: Passenger '+carried+' aboard. Proceed to the next marked cableway rescue stop.':id===0?'Dispatch: First hiker aboard. Return home, or rescue the second hiker for 150 extra credits.':'Survivor '+carried+'/'+stops.length+' aboard. Proceed to the next site.');if(id===0)noticeUntil=clock+8}else{aboard=true;beacon.visible=true;if(timber){beacon.position.set(camp.x,height(camp.x,camp.z),camp.z);msg('Dispatch: Crate secured. Cross the washed-out road bridge and lower the crate into the yellow circle at the ranger hut.');noticeUntil=clock+7}else{beacon.position.set(0,baseY+.3,0);msg('Pickup secured. Return to base.')}}}
 function nextHookAction(){
  if(goldenHour)return goldenStage===0?'Land beside the wreck':'Land on the roof pad';
  if(shoalMission)return '';
  if(avalancheMission)return pendingCharge?'Charge falling':avalancheStage>=avalancheContract.slopes.length?'Land at base':chargesLeft<=0?'Out of charges':'Drop charge (R)';
  if(medevacMission)return medevacCanPickup(medevac)?'Land nearby or use winch':'Land at '+medevacObjective(medevac).name;
  if(thinAirMission)return thinAir.phase==='supplies'?(thinGuide.revealed?'Land at high camp to unload supplies':'Approach the upper climber'):thinAir.phase==='upper'?'Upper ledge: land nearby or use winch':aboard?'Return to base': ''; 
  if(recoveringAircraft||brokenDrop)return '';if(fireMission)return fire.done?'Return to base':fireFill?'Filling bucket · hold hover':waterLoaded?'Select fire zone · drop from 26–79 ft':'Select lake · fill from 10–52 ft';
  if(timber&&aboard){
   if(loweringCrate)return 'Hold over the circle';
   if(Math.hypot(x-camp.x,z-camp.z)>9)return 'Fly to the ranger hut';
   return y-height(x,z)>25?'Descend below 82 ft':'Lower crate or land here';
  }
  if(rescueMission&&aboard)return 'Land on hospital H';
  if(!truckMission||currentAirliftPhase().returning)return '';
  if(!aboard){
   if(!emptyLength)return grounded?'Take off to deploy hook':'Lower hook at cargo';
   const p=pickupCheck();
   if(p.ready)return 'Tap Attach now';
   if(p.reason==='Move hook closer to cargo')return 'Move hook '+Math.ceil(p.horizontal/.3048)+' ft toward cargo';
   if(Math.abs(p.vertical)>2.5&&['Lower hook toward cargo','Reel hook toward cargo'].includes(p.reason))return (p.vertical>0?'Lower':'Reel in')+' hook '+Math.round(Math.abs(p.vertical)/.3048)+' ft';
   return p.reason;
  }
  if(!slingLifted)return 'Climb to lift load';
  const drop=id===7?depot:objective();
  const offset=Math.hypot(payload.position.x-drop.x,payload.position.z-drop.z);
  const radius=id===7?6*rules.tolerance:roofMission?roofState.job.radius:offshore?4:smokeLine?smokeContract.drop.radius:difficulty.placement;
  if(id===7?loadSupported&&offset<=radius:releaseReady)return 'Load supported · Tap release';
  if(offset>radius)return id===7?'Base or optional depot':'Align load with '+(roofMission?roofState.marker:'platform');
  return loadClearance>.2?'Lower load '+Math.ceil(loadClearance/.3048)+' ft':'Hold load steady';
 }
 const cameraButton=field.querySelector('#cameraView'),cameraTools=document.createElement('div');cameraTools.className='camera-tools';cameraTools.append(cameraButton,hookShortcut);field.append(cameraTools);
 const hasThermal=Boolean(s.aircraftUpgrades?.[s.craft]?.thermal);
 let thermalActive=false;
 const thermalTarget=hasThermal&&(nightSearch||nightRescueMission)?new T.Group():null;
 if(thermalTarget){scene.add(thermalTarget);const hot=new T.MeshBasicMaterial({color:0xffffff,fog:false});const torso=new T.Mesh(new T.SphereGeometry(1,12,8),hot);torso.scale.set(.42,.68,.28);torso.position.y=.86;thermalTarget.add(torso);const head=new T.Mesh(new T.SphereGeometry(.24,12,8),hot);head.position.y=1.62;thermalTarget.add(head);const glow=new T.Sprite(new T.SpriteMaterial({map:cloudTex,color:0xffffff,fog:false,transparent:true,opacity:.65,depthWrite:false,blending:T.AdditiveBlending}));glow.scale.set(3.5,3.5,1);glow.position.y=.9;thermalTarget.add(glow);thermalTarget.visible=false;}
 if(hasThermal){const thermalButton=document.createElement('button');thermalButton.type='button';thermalButton.textContent='FLIR OFF';thermalButton.setAttribute('aria-pressed','false');thermalButton.style.cssText='position:absolute;z-index:4;right:max(12px,env(safe-area-inset-right));top:calc(43% - 76px);min-height:44px;width:58px;padding:3px;border-radius:8px;border:1px solid #ffffff66;background:#21342fea;color:white;font-size:11px;font-weight:700;touch-action:manipulation';field.append(thermalButton);thermalButton.onclick=()=>{if(paused||ended)return;thermalActive=!thermalActive;thermalButton.textContent=thermalActive?'FLIR ON':'FLIR OFF';thermalButton.setAttribute('aria-pressed',String(thermalActive));thermalButton.style.background=thermalActive?'#495c48':'#21342fea';renderer.domElement.style.filter=thermalActive?'grayscale(1) contrast(1.35) brightness(1.15)':'';if(!thermalActive&&thermalTarget)thermalTarget.visible=false;msg(thermalActive?'FLIR white-hot · sweep for bright heat signatures':'Normal camera restored');};}
 const cablePanel=document.createElement('div');cablePanel.className='sling-panel';cablePanel.hidden=true;let cableDisplay=null,stressBar=null,stressText=null,clearanceText=null,stressSmooth=0,lastStressWarning=-100;let precisionHover=false,yawFiltered=0;
 function stopCable(){cableCommand=0;cablePointer=null;cableKey=null;}
 if(truckMission){cablePanel.setAttribute('role','group');cablePanel.setAttribute('aria-label','Sling cable length');cablePanel.innerHTML='<section class="sling-stress"><span>CABLE TENSION</span><b>0%</b><meter min="0" max="100" low="70" high="90" optimum="0" value="0" aria-label="Estimated cable tension as percent of simulated sling rating"></meter></section><small>SLING CABLE</small><output aria-label="Cable length">— ft</output><small class="load-clearance" aria-live="off">Clearance — ft</small><div><button type="button" data-reel="-1" aria-label="Hold to reel cable in">↑ Reel in</button><button type="button" data-reel="1" aria-label="Hold to lower cable">↓ Lower</button></div>';field.append(cablePanel);cableDisplay=cablePanel.querySelector('output');clearanceText=cablePanel.querySelector('.load-clearance');stressBar=cablePanel.querySelector('meter');stressText=cablePanel.querySelector('.sling-stress b');for(const b of cablePanel.querySelectorAll('button')){const command=Number(b.dataset.reel);b.onpointerdown=e=>{if(paused||ended||(!aboard&&grounded)||cablePointer!==null)return;e.preventDefault();cablePointer=e.pointerId;cableKey=null;b.setPointerCapture(e.pointerId);cableCommand=command;};b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{if(e.pointerId===cablePointer)stopCable()};b.onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&(aboard||!grounded)&&!paused&&!ended){e.preventDefault();e.stopPropagation();cableKey=e.key;cableCommand=command;}};b.onkeyup=e=>{if(e.key===cableKey){e.preventDefault();stopCable()}};b.onblur=()=>{if(cableKey!==null)stopCable()};}}

 const skipPump=document.createElement('button');if(industrial){skipPump.textContent='Skip pump';skipPump.hidden=true;skipPump.style.cssText='position:absolute;z-index:5;right:12px;top:172px;background:#233b35;color:white;border-radius:8px;padding:10px;min-height:40px';field.append(skipPump);skipPump.onclick=()=>{if(paused||ended||industrialStage!==2)return;industrialStage=4;syncAirliftHandoff('Dispatch: optional pump skipped. Return to the helipad and land.')}}
 const map=document.createElement('div');map.className='flightmap';map.innerHTML='<button type="button" aria-expanded="false" aria-controls="flightMapBody">Map ▾</button><div id="flightMapBody" hidden><svg viewBox="0 0 240 255" style="width:100%;height:auto;aspect-ratio:240 / 255;stroke:none" role="img" aria-label="Flight map showing base, pickup and aircraft"><rect width="240" height="255" fill="#253a33"/><g id="mapTerrain"></g><path d="M120 165V105" stroke="#f3e2b4" stroke-dasharray="4 5" opacity=".6"/><circle cx="120" cy="165" r="8" fill="#e9dfab" stroke="#fff"/><text x="120" y="168" text-anchor="middle" font-size="9" fill="#21332b">H</text><text x="132" y="169" font-size="10" fill="white">Base</text><g id="mapPickup"><circle cx="120" cy="105" r="6" fill="#ff8c39"/><text x="130" y="108" font-size="10" fill="white">Pickup</text></g><path id="mapAircraft" d="M0 -8L6 6 0 3 -6 6Z" fill="#8fe9ff" stroke="#10222b" stroke-width="1.4"/><text x="8" y="15" fill="white" font-size="10">N ↑</text></svg><small>▲ Aircraft · H Base · ● Pickup</small></div>';field.append(map);const mapBody=map.querySelector('#flightMapBody'),mapButton=map.querySelector('button'),mapAircraft=map.querySelector('#mapAircraft'),mapPickup=map.querySelector('#mapPickup');const mapScale=Math.min(220/(world.maxX-world.minX),235/(world.maxZ-world.minZ));
 const mapX=wx=>10+(wx-world.minX)*mapScale,mapZ=wz=>10+(wz-world.minZ)*mapScale;
 const baseMX=mapX(0),baseMZ=mapZ(0);
 let pickupMX=mapX(target.x),pickupMZ=mapZ(target.z);
 mapPickup.setAttribute('transform','translate('+(pickupMX-120)+' '+(pickupMZ-105)+')');
 const mapSvg=map.querySelector('svg');
 const baseCircle=mapSvg.querySelector('circle');
 baseCircle.setAttribute('cx',baseMX);baseCircle.setAttribute('cy',baseMZ);
 const baseTexts=mapSvg.querySelectorAll('text');
 baseTexts[0].setAttribute('x',baseMX);baseTexts[0].setAttribute('y',baseMZ+3);
 baseTexts[1].setAttribute('x',baseMX+12);baseTexts[1].setAttribute('y',baseMZ+4);
 const mapRoute=map.querySelector('path[stroke-dasharray]');
 let terrainMarkup='';
 for(let mz=0;mz<255;mz+=10){for(let mx=0;mx<240;mx+=10){
  const wx=world.minX+(mx+5-10)/mapScale,wz=world.minZ+(mz+5-10)/mapScale;
  const h=height(wx,wz),light=Math.round(Math.max(19,Math.min(53,24+h*1.1)));
  const tint=thinAirMission?'hsl(205 12% '+Math.round(24+48*Math.min(1,Math.max(0,(h-padTop)/thinAirRoute.summit)))+'%)':waterAt(wx,wz,h)?'hsl(190 35% 37%)':region===3?'hsl(145 7% 39%)':(id===4&&h>35||expanded&&region===0&&h>42)?'hsl(205 12% 70%)':'hsl(125 18% '+light+'%)';
  terrainMarkup+='<rect x="'+mx+'" y="'+mz+'" width="10" height="10" fill="'+tint+'"/>';
 }}
 map.querySelector('#mapTerrain').innerHTML=terrainMarkup;
 let mapFocus=false;
 if(expanded){const markup=landmarks(region).map(p=>{const mx=mapX(p.x),mz=mapZ(p.z),color=p.kind==='water'?'#a4dbed':'#eee1b5';return '<g><circle cx="'+mx+'" cy="'+mz+'" r="2.6" fill="'+color+'"/><text x="'+(mx+4)+'" y="'+(mz-3)+'" font-size="7" fill="'+color+'">'+p.name+'</text></g>';}).join('');map.querySelector('#mapTerrain').insertAdjacentHTML('afterend','<g>'+markup+'</g>');const zoomMap=document.createElement('button');zoomMap.type='button';zoomMap.textContent='Focus aircraft';zoomMap.setAttribute('aria-pressed','false');zoomMap.onclick=()=>{mapFocus=!mapFocus;zoomMap.textContent=mapFocus?'Show region':'Focus aircraft';zoomMap.setAttribute('aria-pressed',String(mapFocus));updateMap()};mapBody.append(zoomMap);}

 if(forwardBase){const mx=mapX(forwardBase.x),mz=mapZ(forwardBase.z);mapAircraft.insertAdjacentHTML('beforebegin','<g id="forwardMapMarker"><circle cx="'+mx+'" cy="'+mz+'" r="7" fill="#a1fff0" stroke="#173c41" stroke-width="1.2"/><text x="'+mx+'" y="'+(mz+3)+'" text-anchor="middle" font-size="8" fill="#173c41">F</text><text x="'+(mx+9)+'" y="'+(mz+3)+'" font-size="9" fill="#b9fff5">FUEL</text></g>');map.querySelector('small').textContent='▲ Aircraft · H Base · F Outpost fuel · ● Pickup';}
 if(medevacMission){
  for(const [p,label] of [[medevacHospital,'Hospital'],[medevacClinic,'Clinic']]){mapAircraft.insertAdjacentHTML('beforebegin','<g><circle cx="'+mapX(p.x)+'" cy="'+mapZ(p.z)+'" r="4" fill="#b6fff2"/><text x="'+(mapX(p.x)+6)+'" y="'+(mapZ(p.z)+3)+'" font-size="8" fill="white">'+label+'</text></g>');}
  map.querySelector('small').textContent='▲ Aircraft · H Base · ● Objective';
 }
 if(nightSearch){const mx=mapX(midnightHospital.x),mz=mapZ(midnightHospital.z);mapAircraft.insertAdjacentHTML('beforebegin','<g><circle cx="'+mx+'" cy="'+mz+'" r="7" fill="#ffddd5"/><text x="'+mx+'" y="'+(mz+3)+'" text-anchor="middle" font-size="9" fill="#8c2424">H</text><text x="'+(mx+9)+'" y="'+(mz+3)+'" font-size="9" fill="white">Hospital</text></g>');}
 const fireMapMarkers=[];if(fireMission){for(const [i,p] of fireZones.entries()){mapAircraft.insertAdjacentHTML('beforebegin','<g id="fireMap'+i+'"><circle cx="'+mapX(p.x)+'" cy="'+mapZ(p.z)+'" r="5" fill="#ff7a35"/><text x="'+(mapX(p.x)+6)+'" y="'+(mapZ(p.z)+2)+'" font-size="8" fill="white">'+p.name+'</text></g>');fireMapMarkers.push(mapSvg.querySelector('#fireMap'+i));}for(const p of fireLakes){mapAircraft.insertAdjacentHTML('beforebegin','<circle cx="'+mapX(p.x)+'" cy="'+mapZ(p.z)+'" r="5" fill="#68d4ef"/>');}}
 if(thinAirMission)mapAircraft.insertAdjacentHTML('beforebegin','<g id="thinAlternate" visibility="hidden"><path fill="none" stroke="#ffe09b" stroke-width="1.5" stroke-dasharray="4 4"/><circle r="4" fill="#ffe09b"/><text font-size="8" fill="white"></text></g>');
 function updateMap(){
  const mx=mapX(x),mz=mapZ(z),obj=objective();if(thinAirMission){const a=mapSvg.querySelector('#thinAlternate'),visible=thinAir.phase==='supplies'&&thinGuide.revealed&&thinGuide.showBoth,p=thinGuide.primary==='camp'?thinAirSites.upper:thinAirSites.camp,ax=mapX(p.x),az=mapZ(p.z);a.setAttribute('visibility',visible?'visible':'hidden');a.querySelector('path').setAttribute('d','M'+mx+' '+mz+' L'+ax+' '+az);a.querySelector('circle').setAttribute('cx',ax);a.querySelector('circle').setAttribute('cy',az);const label=a.querySelector('text');label.setAttribute('x',ax+6);label.setAttribute('y',az-4);label.textContent=p===thinAirSites.camp?'High camp':'Upper climber';}if(expanded){const w=150,h=159.375;mapSvg.setAttribute('viewBox',mapFocus?Math.max(0,Math.min(240-w,mx-w/2))+' '+Math.max(0,Math.min(255-h,mz-h/2))+' '+w+' '+h:'0 0 240 255');}pickupMX=mapX(obj.x);pickupMZ=mapZ(obj.z);
  mapPickup.setAttribute('transform','translate('+(pickupMX-120)+' '+(pickupMZ-105)+')');
  mapPickup.querySelector('text').textContent=crewMission||medevacMission?obj.name:thinAirMission?(thinAir.phase==='lower'?'Lower climber':thinAir.phase==='supplies'&&thinGuide.primary==='camp'?'High camp':thinAir.phase==='supplies'||thinAir.phase==='upper'?'Upper climber':'Base'):nightSearch?(midnight.phase==='search'?(located?'Survivor':'Search area'):midnight.phase==='transfer'&&midnight.critical?'Hospital H':'Headquarters'):recoveryMission?(aboard?'Home base':'Stranded crew'):recoveringAircraft?'Base':cableMission?(carried>=stops.length?'Base':cableStops[stopIndex].name):rescueMission?(rescue.phase==='medical'?(groupRescue&&!rescue.criticalOnboard?'Headquarters':'Field hospital'):rescue.phase==='return'?'Base':rescue.phase==='search'?(broadSearch()?(hq.radioSupport?'Refined search area':'Last known location'):'Search area'):rescuePatient(rescue).name):goldenHour?(goldenStage===0?'Crash scene':'Hospital pad'):shoalMission?['Harbor dock','Lighthouse yard','Keeper','Base'][shoalStage]:avalancheMission?(avalancheStage>=avalancheContract.slopes.length?'Base':avalancheContract.slopes[avalancheStage].name):timber?(delivered===2?'Base':aboard?'Ranger hut':delivered?'Upstream cache':'Trail depot'):truckMission?currentAirliftPhase().marker:whiteout?(missionStage===0?routePlan.label:missionStage===1?'Climber':missionStage===2?'Aid station':missionStage===3?'Optional rescue':'Base'):fireMission?(fire.done?'Base':waterLoaded?fireZones[fireSelected].name:fireLakes[lakeSelected].name):boatMission?(aboard?'Base':boatStops[stopIndex].name):nightSearch&&!located?'Search area':multi?'Site '+(stopIndex+1):'Pickup';
  mapAircraft.setAttribute('transform','translate('+mx+' '+mz+') rotate('+(-craft.rotation.y*180/Math.PI)+')');
  mapPickup.style.opacity=(crewMission||medevacMission||thinAirMission||rescueMission||whiteout||truckMission||timber||cableMission||recoveryMission||goldenHour||shoalMission||avalancheMission)?'1':aboard?'.25':'1';mapPickup.querySelector('circle').setAttribute('r',(rescueMission&&rescue.phase==='search'||nightSearch&&!located&&!aboard)?'13':'6');
  if(fireMission)fireMapMarkers.forEach((g,i)=>{const z=fire.zones[i];g.querySelector('circle').setAttribute('fill',z.contained?'#7ed493':z.heat>0?'#ff7834':'#99998b');});
 const missingSearch=broadSearch(),area=missingSearch?searchArea():null;
  const searchCircle=mapPickup.querySelector('circle');
  if(missingSearch){searchCircle.setAttribute('r',area.radius*mapScale);searchCircle.setAttribute('fill','#ffb64f33');searchCircle.setAttribute('stroke','#ffce78');searchCircle.setAttribute('stroke-dasharray','3 2');}
  else {searchCircle.setAttribute('fill','#ff8c39');searchCircle.removeAttribute('stroke');searchCircle.removeAttribute('stroke-dasharray');}
  const routePoint=(crewMission||medevacMission||thinAirMission||rescueMission||nightSearch||whiteout||truckMission||timber||cableMission)?obj:aboard?{x:0,z:0}:obj;mapRoute.setAttribute('d',missingSearch&&Math.hypot(x-area.x,z-area.z)<=area.radius?'':'M'+mx+' '+mz+' L'+mapX(routePoint.x)+' '+mapZ(routePoint.z));
 }
 function syncAirliftHandoff(radioOverride){
  const phase=currentAirliftPhase();if(!phase)return;
  const dest=objective();beacon.position.set(dest.x,offshore?supportSurface(dest.x,dest.z)+.3:phase.returning?baseY+.3:roofMission&&roofState.phase==='delivery'?roofState.job.drop.y:height(dest.x,dest.z),dest.z);beacon.visible=true;
  winch.textContent=phase.action;
  if(industrial)skipPump.hidden=!phase.canSkipPump;
  updateMap();
  msg(radioOverride||phase.radio);
 }
 const hoverButton=document.createElement('button');hoverButton.type='button';hoverButton.className='hover-assist';hoverButton.textContent='Hover assist: OFF';hoverButton.setAttribute('aria-pressed','false');map.insertBefore(hoverButton,mapBody);function toggleHover(){if(paused||ended)return;precisionHover=!precisionHover;hoverButton.textContent='Hover assist: '+(precisionHover?'ON':'OFF');hoverButton.setAttribute('aria-pressed',String(precisionHover));msg(precisionHover?'Precision hover: slow movement and reduced drift':'Normal flight restored')}hoverButton.onclick=toggleHover;
 mapButton.onclick=()=>{mapBody.hidden=!mapBody.hidden;mapButton.setAttribute('aria-expanded',String(!mapBody.hidden));mapButton.textContent=mapBody.hidden?'Map ▾':'Map ▴';if(!mapBody.hidden)updateMap()};
 if(fireMission)beacon.position.set(waterSource.x,0,waterSource.z);if(nightSearch||rescueMission&&rescue.phase==='search')beacon.visible=false;
 updateMap();
 const views=[['Chase',0,5.5,15.5],['Overhead',0,24,1],['Cockpit',0,0,1]];if(thinAirMission)views.push(['Mountain overview',0,0,1]);views.push(['Hook',4,2,5]);let previousView=0;
 const cockpit=document.createElement('div');cockpit.style.cssText='display:none;position:absolute;inset:0;pointer-events:none;z-index:1';
 cockpit.innerHTML='<svg viewBox="0 0 1000 600" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%"><path d="M0 0H1000V18L900 20 920 440 1000 490V600H0V490L80 440 100 20 0 18Z" fill="#1e292e" fill-opacity=".91"/><path d="M80 440Q500 510 920 440L1000 490V600H0V490Z" fill="#273238"/><path d="M100 20L80 440M900 20L920 440" stroke="#48565c" stroke-width="9"/><path d="M447 293H479L500 306 521 293H553M500 278V290" fill="none" stroke="#a3e8d5" stroke-width="2" opacity=".85"/><g fill="#142228" stroke="#64767a" stroke-width="2"><rect x="285" y="445" width="205" height="85" rx="7"/><rect x="510" y="445" width="205" height="85" rx="7"/></g><g fill="#afe7cf" font-family="monospace" font-size="20" text-anchor="middle"><text x="388" y="470" id="cockpitSpeed">GS 0 mph</text><text x="388" y="498" id="cockpitAlt">ALT 0</text><text x="612" y="470" id="cockpitHeading">HDG 000</text><text x="612" y="498" id="cockpitFuel">FUEL 0</text></g></svg>';field.append(cockpit);
 const pilotEye=new T.Vector3(),pilotAim=new T.Vector3(),lightWorld=new T.Vector3(),lightAim=new T.Vector3(),survivorRay=new T.Vector3();let cameraFresh=true;
 let viewIndex=0,zoom=1,orbitYaw=0,orbitPitch=0,lastTap=null;
 function resetView(){zoom=1;orbitYaw=orbitPitch=0;lastTap=null;cameraFresh=true;cockpit.style.display=views[viewIndex][0]==='Cockpit'?'block':'none'}
 const hookIndex=views.length-1;
 function canUseHookCamera(){return hookCameraAvailable({personWinch,timber,truckMission,cableDeploy,cableDown,hoist,aboard,emptyLength,emptyGoal,grounded,recoveringAircraft,brokenDrop});}
 const dropView=document.createElement('button');dropView.type='button';dropView.textContent='Drop view';dropView.setAttribute('aria-pressed','false');if(avalancheMission)winchStack.prepend(dropView);let previousDropView=0;
 dropView.onclick=()=>{if(paused||ended)return;if(viewIndex===1)viewIndex=previousDropView;else{previousDropView=viewIndex;viewIndex=1}resetView()};
 hookShortcut.onclick=()=>{if(paused||ended||!canUseHookCamera())return;if(viewIndex===hookIndex)viewIndex=previousView;else{previousView=viewIndex;viewIndex=hookIndex}resetView()};
 cameraButton.onclick=()=>{if(paused||ended)return;const next=cycleCameraView(viewIndex,previousView,hookIndex,false);if(next===hookIndex)previousView=viewIndex;viewIndex=next;resetView();msg(views[viewIndex][0]+' view')};
 const canvas=renderer.domElement,points=new Map();
 canvas.style.touchAction='none';
 function spacing(){const [a,b]=points.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,time:performance.now(),moved:false});if(points.size>1){lastTap=null;for(const p of points.values())p.moved=true}};
 canvas.onpointermove=e=>{const p=points.get(e.pointerId);if(!p)return;const before=points.size===2?spacing():0,dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;if(Math.hypot(p.x-p.sx,p.y-p.sy)>8)p.moved=true;
  if(before>1){zoom=T.MathUtils.clamp(zoom*before/Math.max(1,spacing()),.55,2.4)}
  else if(points.size===1&&p.moved){orbitYaw-=dx*.008;const [,cx,cy,cz]=views[viewIndex],base=Math.atan2(cy,Math.hypot(cx,cz));orbitPitch=T.MathUtils.clamp(orbitPitch+dy*.006,.08-base,1.54-base)}
 };
 canvas.onpointerup=e=>{const p=points.get(e.pointerId);points.delete(e.pointerId);if(!p||p.moved||points.size||performance.now()-p.time>300){lastTap=null;return}const now=performance.now();if(lastTap&&now-lastTap.time<350&&Math.hypot(p.x-lastTap.x,p.y-lastTap.y)<35){resetView();msg(views[viewIndex][0]+' view reset')}else lastTap={x:p.x,y:p.y,time:now}};
 canvas.onlostpointercapture=canvas.onpointercancel=e=>points.delete(e.pointerId);
 canvas.onwheel=e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom*Math.exp(e.deltaY*.001),.55,2.4)};
 syncAudio();
 field.addEventListener('pointerdown',syncAudio,true);field.addEventListener('pointerdown',unlockRadio,true);
 function msg(t){notice=t;noticeUntil=clock+2.4;if(t.startsWith('Dispatch:'))radio.say(t.slice(10).trim(),/clear to release|fuel reserve low|load swing/i.test(t));}
 const calibration={};let controls=flightControls(field,s,msg,calibration);let controlConfig=[s.tilt,s.thrust,s.yaw,s.swapped].join(',');
 function stop(){if(medevacThreatFx){try{medevacThreatFx.dispose();}catch(_){}medevacThreatFx=null;}hudObserver.disconnect();field.style.removeProperty('--hud-bottom');window.removeEventListener('pagehide',pageHideCheckpoint);stopCable();radio.dispose();field.removeEventListener('pointerdown',unlockRadio,true);field.removeEventListener('pointerdown',syncAudio,true);controls.stop();ended=true;cancelAnimationFrame(raf);window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur);window.removeEventListener('resize',size);document.removeEventListener('visibilitychange',visibility);audio.dispose();let geos=new Set(),materials=new Set();scene.traverse(o=>{if(o.geometry)geos.add(o.geometry);if(o.material)materials.add(o.material)});geos.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());waterMaterial.dispose();discMat.dispose();wakeMaterial.dispose();sun.shadow.map?.dispose();shadowTexture.dispose();cargoShadowMat.map.dispose();renderer.dispose();renderer.forceContextLoss?.();field.innerHTML='';field.hidden=true}
 const trackReadout=document.createElement('small');
 trackReadout.title='Arrow relative to your view. Estimated distance with full opposing cyclic in still air.';
 const trackArrow=document.createElement('span');
 trackArrow.textContent='↑';trackArrow.style.display='inline-block';
 const trackDistance=document.createTextNode('');
 trackReadout.append(trackArrow,trackDistance);speedReadout.after(trackReadout);
 const viewDirection=new T.Vector3();let nextTrackUpdate=0;
 const sinkGauge=document.createElement('small');
 sinkGauge.className='sink-gauge';
 (field.querySelector('.axis-thrust')||altReadout.parentElement).append(sinkGauge);
 const recorder=createFlightRecorder();
 let recorderInput={pitch:0,roll:0,thrust:0},recorderTension=null,recorderSwing=null;
 function recorderSample(){return {t:clock,speed:Math.hypot(vx,vz)*2.2369362920544,alt:Math.max(0,(y-supportSurface(x,z)-1.36)/.3048),vertical:vy*60/.3048,fuel:Math.max(0,100*fuel/fuelCapacity),tension:recorderTension,swing:recorderSwing,cable:truckMission&&aboard?slingLength/.3048:truckMission&&emptyLength>.001?emptyLength/.3048:null,...recorderInput,hover:precisionHover,fault:activeFault};}
 function incident(){return {build:'Rotor 69',difficulty:s.difficulty,aircraft:air[0],cargo:aboard&&truckMission?loadKg+' kg suspended':aboard?'Aboard':'None',samples:recorder.capture(recorderSample())};}
 const careerStart=events.handoff?.airborneSeconds||0;
 function careerReport(outcome,emergency=null){return {mission:id,seconds:Math.max(0,airborneSeconds-careerStart),landingSpeed,sinkRate,outcome,emergency,...(medevacMission?{threatDamage:threat.damage}:{})};}
 function finish(ok,reason,bonus=0,emergency=null){
  if(ended)return;
  let report=ok&&!industrial?flightReport(clock,fuel/fuelCapacity,landingSpeed,sinkRate):null;
  if(ok&&medevacMission){const payout=medevacPayout(medevac,{baseContract:level[5],difficultyReward:difficulty.reward});report={...report,medevacPayout:payout,threatDamage:threat.damage,payout:{base:payout.base,optional:payout.optional,skill:payout.medical+payout.criticalBonus,difficulty:payout.difficulty,total:payout.total},bonus:0};bonus=0;}
  if(ok&&roofMission){const r=rooftopSettlement(roofState,{landedAtBase:true,errors:roofErrors});report={...report,payout:{base:r.base,optional:0,skill:r.skill,difficulty:0,total:r.total},bonus:0};bonus=0;}
  if(ok&&industrial){
   const payout=airliftPayout({mission:id,completed:true,optionalDone:industrial?optionalDone:depotDelivered,maxSwing,precisionError,placement:difficulty.placement,fuelFraction:fuel/fuelCapacity,landingRate:sinkRate,difficultyReward:difficulty.reward,flightSkill:report?.bonus||0});
   report={...report,seconds:Math.round(clock),fuelPercent:Math.round(100*fuel/fuelCapacity),payout,bonus:0};
   bonus=0;
  }
  if(ok&&goldenHour)bonus=goldenContract.medevacBonus(clock);
  if(!ok)report=emergency?{}:{diagnostic:incident(),handoff};
  report={...report,career:careerReport(emergency?'emergency':ok?'success':/impact|strike|collision|struck|snapped|hard landing|touchdown too fast/i.test(reason)?'impact':'standDown',emergency)};
  clearCheckpoint();stop();events.finish(ok,reason,bonus,report)
 }
 function pause(options=false){if(paused||ended)return;saveCheckpoint(true);paused=true;keys.clear();stopCable();yawFiltered=0;radio.suspend();controls.reset();audio.pause();(options===true?events.options:events.pause)((resumeOptions)=>{const next=[s.tilt,s.thrust,s.yaw,s.swapped].join(',');if(next!==controlConfig){controls.stop();field.classList.toggle('swapped',s.swapped);controls=flightControls(field,s,msg,calibration);controlConfig=next}else controls.reset();if(resumeOptions?.calibrateTilt)controls.calibrate();const nextWeather=(missionOptions.contractWeather||(s.weather==='Regional'?level[4]:s.weather));if(nextWeather!==weather||quality!==(qualityLevels[s.graphics]||qualityLevels.High))applyQuality();else applyLighting();paused=false;last=performance.now();syncAudio()},()=>{if(!roofMission&&!practice)events.standDown?.(careerReport('standDown'));stop()},()=>{clearCheckpoint();stop()})}
 function blur(){keys.clear();pause()}function visibility(){if(document.hidden){saveCheckpoint(true);blur()}}
 let crateLine=3,loweringCrate=false;
 function unloadTimber(){
  if(!aboard)return;
  rope.visible=winchHook.visible=payload.visible=false;
  loweringCrate=false;crateLine=3;winch.textContent='Winch';
   delivered++;carried=0;aboard=false;
   if(delivered===1){nextStop();msg('Dispatch: Medics have the supplies. Return home, or deliver shelter kits for 150 extra credits.')}
   else{beacon.position.set(0,baseY+.3,0);msg('Dispatch: Crew supplied. Return to base.')}
   noticeUntil=clock+7;

 }

 function shoalCrateDelivered(){
  loweringCrate=false;crateLine=3;aboard=false;hoist=0;cableDeploy=0;cableDown=false;
  const parked=payload;parked.position.set(shoalContract.yard.x,7.6,shoalContract.yard.z);parked.visible=true;
  payload=shoalKeeper;payload.visible=true;payload.position.set(shoalContract.keeper.x,7.6,shoalContract.keeper.z);
  shoalStage=2;loadKg=shoalContract.keeperKg;harnessHeight=1.42;target.x=shoalContract.keeper.x;target.z=shoalContract.keeper.z;gy=7.6;
  winch.textContent='Winch';beacon.position.set(shoalContract.keeper.x,7.9,shoalContract.keeper.z);beacon.visible=true;rope.visible=winchHook.visible=false;
  msg('Dispatch: Crate set down in the yard. Climb and winch the keeper from beside the tower.');noticeUntil=clock+7;updateMap();
 }
 function refreshAvalancheRings(){avalancheRings.forEach(({ring,lamps},idx)=>{const cur=idx===avalancheStage&&avalancheStage<avalancheContract.slopes.length,cleared=idx<avalancheStage;ring.visible=cur||cleared;ring.material.color.set(cleared?0x8fe0c2:0xffb52c);ring.material.opacity=cleared?.55:1;lamps.forEach(l=>{l.visible=cur;l.material.color.set(0xffdfa0)});});}
 function avalancheSlide(slope){
  const g=height(slope.x,slope.z);
  for(let j=0;j<26;j++){const m=mesh(orb,j%2?0xf2f6f8:0xd6dde1,0,0,0);m.material=new T.MeshStandardMaterial({color:j%2?0xf2f6f8:0xd6dde1,transparent:true,opacity:.85,roughness:.9});m.scale.setScalar(1.2+rand()*2.2);m.position.set(slope.x+(rand()-.5)*slope.radius*1.14,g+1.2+rand()*1.7,slope.z+(rand()-.5)*2);avalancheSlides.push({mesh:m,age:0,duration:4.4,vy:.7+rand()*2.2,vz:3.4+rand()*2.6,grow:1+rand()*.5});}
 }

 function recoverAircraft(){
  clearCheckpoint();stop();events.finish(false,'Cargo jettisoned. Crew and aircraft landed safely. Contract closed without payout.',0,{recovered:true,career:careerReport('standDown')});
 }
 function beginCargoDrop(reason,dx,dz,dy,recover=false){recoveringAircraft=recover;if(!recover)incident();if(predictionRing)predictionRing.visible=false;cargoData.hidden=true;cargoToggle.hidden=true;normalSpeedLabel.hidden=speedReadout.hidden=false;clearCheckpoint();brokenDrop={age:0,vx:dx,vz:dz,vy:dy,reason};aboard=false;rope.visible=winchHook.visible=false;hookShortcut.hidden=manualWinch.hidden=emergency.hidden=true;winch.disabled=true;stopCable();for(const b of cablePanel.querySelectorAll('button'))b.disabled=true;stressText.textContent=reason.toUpperCase();tip.textContent=reason.toUpperCase()+' · CARGO LOST';if(recover){
  slingLifted=false;cablePanel.hidden=winch.hidden=true;beacon.visible=true;beacon.position.set(0,baseY+.3,0);
  msg('Dispatch: Cargo jettisoned. Land on clear ground to recover the aircraft.');
  if(grounded)recoverAircraft();
 }else msg('Dispatch: '+reason+'. Cargo lost.');}
 function pickupCheck(){return slingPickup({grounded,deployed:emptyLength>.001&&emptyGoal!==0,anchor,hook,target:{x:payload.position.x,y:payload.position.y+harnessHeight,z:payload.position.z},rangeLimit:Math.min(3,pickupRadius),speed:Math.hypot(vx,vz),verticalSpeed:vy,capacity:air[2],mass:loadKg})}
 function action(k){
 if(thinAirMission&&k==='r'&&thinAir.phase==='supplies'){msg(thinGuide.revealed?'Supplies aboard. Land at high camp to unload.':'Supplies aboard. Approach the upper climber.');return;}
 if((brokenDrop&&!recoveringAircraft)||(recoveringAircraft&&['r','c'].includes(k)))return;
 if(goldenHour)return;
 if(shoalMission&&k!=='r')return;
 if(avalancheMission&&k==='r'){
  if(paused||ended)return;
  if(avalancheStage>=avalancheContract.slopes.length){msg('All slopes are released. Return to base and land.');return}
  if(pendingCharge){msg('Charge is still falling.');return}
  if(grounded){msg('Take off and climb above the drop point.');return}
  if(chargesLeft<=0){finish(false,'Out of charges with slopes still loaded. The highway stays closed.');return}
  const targetSlope=avalancheContract.slopes[avalancheStage],aglFt=(y-height(x,z)-1.36)/.3048,result=avalancheContract.avalancheDrop({x,z,aglFt,vx,vz,target:targetSlope});
  chargesLeft--;
  const bomb=new T.Group();scene.add(bomb);bomb.position.set(x,y-1.5,z);box(0x2f3436,0,0,0,.42,.72,.42,bomb);box(0xe88632,0,.12,0,.44,.18,.44,bomb);const lamp=ell(0xff4636,0,.42,0,.09,.09,.09,bomb);lamp.material=new T.MeshBasicMaterial({color:0xff4636});
  pendingCharge={age:0,duration:Math.max(.45,result.seconds+.12),result,target:targetSlope,mesh:bomb,startX:x,startZ:z,startY:y-1.5,spin:0};
  winch.textContent='Charge away';msg('Dispatch: charge away.');return;
 }
 if(rescueMission&&k==='r'){if(rescue.phase==='return')return;if(rescue.phase==='search'){msg('Locate the patient before deploying the winch.');return;}}
 if(truckMission&&k==='r'){
  if(paused||ended||aboard)return;
  if(grounded){msg('Take off before lowering the hook.');return}
  stopCable();
  if((emptyLength>.001||emptyGoal!==null)&&emptyGoal!==0){emptyGoal=0;msg('Retracting empty hook.');}
  else{emptyGoal=8;msg('Lowering empty hook. You can keep flying.');}
  return;
 }
 if(truckMission&&k==='c'&&!paused&&!ended&&!aboard&&!currentAirliftPhase().returning){
  craft.updateMatrixWorld(true);anchor.copy(hoistMount);craft.localToWorld(anchor);
  const check=pickupCheck();if(!check.ready){msg(check.reason+'.');return}
 }
 if(offshore&&k==='c'&&!paused&&!ended){
 if(offshoreStage===2)return;
 if(aboard){if(!platformRelease(loadSupported,payload.position.x,payload.position.z,contactSurface)){msg('Dispatch: settle the load inside the marked platform circle.');return}aboard=false;stopCable();stressSmooth=0;rope.visible=winchHook.visible=false;cablePanel.hidden=true;offshoreStage=2;releaseReady=false;syncAirliftHandoff();return}
 craft.updateMatrixWorld(true);anchor.copy(hoistMount);craft.localToWorld(anchor);slingX=payload.position.x-anchor.x;slingZ=payload.position.z-anchor.z;slingLength=Math.hypot(slingX,slingZ,anchor.y-payload.position.y-harnessHeight);swingVx=swingVz=0;slingLifted=false;loadSupported=false;contactTime=0;emptyLength=0;emptyGoal=null;stopCable();aboard=true;rope.visible=true;offshoreStage=1;syncAirliftHandoff();return;
 }
 if(smokeLine&&k==='c'&&!paused&&!ended){
  if(smokeStage===1)return;
  if(aboard){
   const result=smokeContract.pumpRelease({loadSupported,x:payload.position.x,z:payload.position.z,clearance:Math.max(0,pumpGap),gap:pumpGap,airSpeed:pumpAirSpeed,verticalSpeed:pumpVerticalSpeed,lifted:slingLifted});
   if(!result.ok){msg(result.reason==='airborne'?'Dispatch: lower the pump until it is supported in the clearing.':'Dispatch: align the pump inside the marked ridge clearing.');return}
   aboard=false;stopCable();stressSmooth=0;rope.visible=winchHook.visible=false;cablePanel.hidden=true;slingLifted=false;releaseReady=false;loadSupported=false;contactTime=0;
   payload.position.y=supportSurface(payload.position.x,payload.position.z);smokeStage=1;syncAirliftHandoff('Dispatch: pump set down at the ridge clearing. Return to base and land.');return;
  }
 }
 if(roofMission&&k==='c'&&!paused&&!ended){
  if(roofState.phase==='return')return;
  if(aboard){
   const result=rooftopRelease(roofState,{loadSupported,x:payload.position.x,z:payload.position.z,surfaceY:contactSurface});
   if(!result.ok){msg(result.reason==='airborne'?'Dispatch: lower the load until supported.':'Dispatch: align the load inside the marked rooftop circle.');return}
   if(practice){stop();events.finish(true,"Relay frame placed on Tower A.");return}
   roofErrors.push(result.error);roofState=result.state;aboard=false;stopCable();stressSmooth=0;cablePanel.hidden=true;rope.visible=false;winchHook.visible=false;slingLifted=false;releaseReady=false;loadSupported=false;contactTime=0;
   if(roofState.phase==='pickup'){payload=makeHVAC(roofState.job);loadKg=roofState.job.kg;harnessHeight=1.65+roofState.index*.18;target.x=roofState.job.pickup.x;target.z=roofState.job.pickup.z;gy=height(target.x,target.z)}
   syncAirliftHandoff();return;
  }
  craft.updateMatrixWorld(true);anchor.copy(hoistMount);craft.localToWorld(anchor);slingX=payload.position.x-anchor.x;slingZ=payload.position.z-anchor.z;slingLength=Math.hypot(slingX,slingZ,anchor.y-payload.position.y-harnessHeight);swingVx=swingVz=0;slingLifted=false;loadSupported=false;contactTime=0;emptyLength=0;emptyGoal=null;stopCable();aboard=true;rope.visible=true;roofState=rooftopAttach(roofState,{attached:true}).state;syncAirliftHandoff();saveCheckpoint(true);return;
 }
 if(timber&&k==='c'&&!paused&&!ended&&aboard){
  if(loweringCrate){loweringCrate=false;winch.textContent='Lower crate';msg('Retracting cargo cable.');return}
  if(Math.hypot(x-camp.x,z-camp.z)>9){msg('Fly to the yellow camp circle before lowering the crate.');return}
  if(y-height(x,z)>25){msg('Descend below 82 ft so the cable can reach the camp.');return}
  loweringCrate=true;winch.textContent='Retract';msg('Lowering crate. Hold over the yellow circle until it touches down.');return
 }
 if(timber&&delivered===2)return;
 if(industrial&&k==='c'&&!paused&&!ended){
 if(aboard){const p=objective(),error=Math.hypot(payload.position.x-p.x,payload.position.z-p.z);if(!releaseReady||!releaseDecision({loadSupported,x:payload.position.x,z:payload.position.z,zones:[{x:p.x,z:p.z,radius:difficulty.placement,id:'objective'}]}).ok){msg('Dispatch: steady the load on the marked platform before release.');return}aboard=false;stopCable();stressSmooth=0;cablePanel.hidden=true;rope.visible=false;slingLifted=false;releaseReady=false;approachCalled=false;payload.position.y=height(payload.position.x,payload.position.z);if(industrialStage===1){precisionError=error;industrialStage=2;loadKg=280;harnessHeight=1.15;payload=new T.Group();scene.add(payload);payload.position.set(pumpSite.x,height(pumpSite.x,pumpSite.z),pumpSite.z);box(0x53605b,0,.14,0,2.2,.28,2.6,payload);ell(0x388785,0,.67,0,.8,.56,1,payload);box(0x777b70,0,.65,1,1,.75,.65,payload);gy=height(pumpSite.x,pumpSite.z);syncAirliftHandoff()}else{industrialStage=4;optionalDone=true;syncAirliftHandoff('Dispatch: pump received. Return to the helipad and land.')}return}
 if(industrialStage!==0&&industrialStage!==2)return;craft.updateMatrixWorld(true);anchor.copy(hoistMount);craft.localToWorld(anchor);slingX=payload.position.x-anchor.x;slingZ=payload.position.z-anchor.z;slingLength=Math.hypot(slingX,slingZ,anchor.y-payload.position.y-harnessHeight);swingVx=swingVz=0;slingLifted=false;emptyLength=0;emptyGoal=null;stopCable();aboard=true;rope.visible=true;skipPump.hidden=true;industrialStage=industrialStage===0?1:3;syncAirliftHandoff();return
 }

 if(paused||ended)return;
 if(id===7&&!floodMission&&k==='c'&&aboard){
  const p=payload.position;
  if(!slingLifted||!loadSupported||Math.hypot(p.x-depot.x,p.z-depot.z)>6*rules.tolerance){msg('Lower the vehicle into the depot bay and steady it before release.');return}
  aboard=false;stopCable();stressSmooth=0;cablePanel.hidden=true;depotDelivered=true;rope.visible=false;payload.position.y=height(p.x,p.z);syncAirliftHandoff('Dispatch: depot confirms delivery. Return to the helipad and land for your bonus.');return
 }
 if(shoalMission&&k==='r'&&aboard){
  if(shoalStage!==1)return;
  if(loweringCrate){loweringCrate=false;winch.textContent='Lower crate';msg('Retracting cargo cable.');return}
  if(Math.hypot(x-shoalContract.yard.x,z-shoalContract.yard.z)>shoalContract.yard.radius+1.5){msg('Fly over the marked lighthouse yard before lowering the crate.');return}
  if(y-7.6>26){msg('Descend below 85 ft so the crate line can reach the yard.');return}
  loweringCrate=true;winch.textContent='Retract';msg('Lowering crate. Hold steady over the yard until it touches down.');return;
 }
 if(depotDelivered||aboard||hoist||cableDeploy||k!==(cargoMission?'c':'r'))return;if(cableDown){cableDown=false;rope.visible=false;winchHook.visible=false;winch.textContent='Winch';msg('Winch retracted.');return}
 if(fireMission){
 const obj=objective(),above=y-(waterLoaded?height(x,z):0),range=Math.hypot(x-obj.x,z-obj.z);
 if(fireFill){msg('Filling bucket. Hold over the lake.');return}
 if(range>(waterLoaded?20:32)){msg(waterLoaded?'Fly over the selected fire zone.':'Fly over the selected lake.');return}
 if(above>(waterLoaded?24:16)||above<(waterLoaded?8:3)){msg(waterLoaded?'Drop from 26–79 ft above the fire.':'Hover 10–52 ft above the lake.');return}
 if(Math.hypot(vx,vz)>5||Math.abs(vy)>2){msg('Slow to a steady hover.');return}
 if(!waterLoaded){fireFill=fireProfile.refill;winch.textContent='Filling…';msg('Hold a steady hover while the bucket fills.');}
 else{waterLoaded=false;bucket.visible=false;dropFx=1.35;spray.position.set(x,y-3,z);spray.visible=true;fire=fireDrop(fire,fireSelected,fireProfile,1-range/80);drops=fire.drops;if(fire.done){aboard=true;winch.textContent='Fire contained';msg('Dispatch: All active fires contained. Return to base.');}else{const ids=fireActive(fire);if(!ids.includes(fireSelected))fireSelected=ids[0];winch.textContent='Fill bucket';msg('Dispatch: Water delivered. Refill and attack remaining fronts.');}syncFireTarget();}return
 }
 if(truckMission){
  craft.updateMatrixWorld(true);anchor.copy(hoistMount);craft.localToWorld(anchor);slingX=payload.position.x-anchor.x;slingZ=payload.position.z-anchor.z;slingLength=Math.hypot(slingX,slingZ,anchor.y-payload.position.y-harnessHeight);slingLifted=false;emptyLength=0;emptyGoal=null;stopCable();aboard=true;rope.visible=true;syncAirliftHandoff();return
 }
 if(medevacMission&&!medevacCanPickup(medevac))return;if(nightSearch&&midnight.phase!=='search')return;if(nightSearch&&!located)msg('Winch deployed. Locate the survivor with your searchlight before they can be picked up.');
 cableDeploy=0.01;rope.visible=true;winchHook.visible=true;msg(timber?'Cargo hook lowering. Hold a steady hover above the crate.':'Winch lowering. Pickup requires a steady hover close to the survivor and within the height window.');
 }
 function down(e){if(paused||ended)return;unlockRadio();if(e.key.toLowerCase()==='h'){e.preventDefault();if(!e.repeat)toggleHover();return}if(truckMission&&(aboard||!grounded)&&(e.key==='['||e.key===']')){e.preventDefault();if(cablePointer===null){cableKey=e.key;cableCommand=e.key==='['?-1:1}return}let k=({ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'})[e.key]||e.key.toLowerCase();if('wasdqerc'.split('').includes(k)){e.preventDefault();keys.add(k);if(!e.repeat)action(k)}if(k==='p'||k==='escape'){e.preventDefault();pause()}}
 function up(e){if(cableKey===e.key)stopCable();keys.delete(({ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'})[e.key]||e.key.toLowerCase())}
 window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',blur);document.addEventListener('visibilitychange',visibility);field.querySelector('#pause').onclick=()=>pause();field.querySelector('#flightOptions').onclick=()=>pause(true);
 field.querySelectorAll('[data-key]').forEach(b=>{let k=b.dataset.key;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(k);action(k)};b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>keys.delete(k)});
 function size(){renderer.setSize(field.clientWidth,field.clientHeight,false);camera.aspect=field.clientWidth/field.clientHeight;camera.updateProjectionMatrix()}size();window.addEventListener('resize',size);
 // A soft aircraft-shaped contact shadow follows the terrain even on sloped ground.
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128;const sh=shadowCanvas.getContext('2d');
 function shadowEllipse(cx,cy,rx,ry,opacity){sh.save();sh.translate(cx,cy);sh.scale(rx,ry);const g=sh.createRadialGradient(0,0,.15,0,0,1);g.addColorStop(0,'rgba(0,0,0,'+opacity+')');g.addColorStop(.68,'rgba(0,0,0,'+(opacity*.65)+')');g.addColorStop(1,'rgba(0,0,0,0)');sh.fillStyle=g;sh.fillRect(-1,-1,2,2);sh.restore()}
 shadowEllipse(64,57,56,48,.42);shadowEllipse(64,58,20,32,.95);
 if(s.craft!==1){shadowEllipse(64,93,8,28,.78)}else for(let sx of [35,93])for(let sz of [36,85])shadowEllipse(sx,sz,24,24,.55);
 const shadowTexture=new T.CanvasTexture(shadowCanvas);
 const shadowGeo=new T.PlaneGeometry(2,2,12,12);shadowGeo.rotateX(-Math.PI/2);
 const shadowPos=shadowGeo.attributes.position,shadowLocal=shadowPos.array.slice();
 const shadowMat=new T.MeshBasicMaterial({map:shadowTexture,transparent:true,opacity:.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 const shadow=new T.Mesh(shadowGeo,shadowMat);shadow.frustumCulled=false;shadow.renderOrder=1;scene.add(shadow);
 function updateShadow(ground){
  const agl=Math.max(0,y-ground-1.36),spread=(s.craft===4?7:s.craft===2?6:s.craft===1?4.8:5.3)+Math.min(agl*.045,2.4),ch=Math.cos(craft.rotation.y),sn=Math.sin(craft.rotation.y);
  shadowMat.opacity=.88/(1+agl*.022);
  for(let i=0;i<shadowPos.count;i++){const lx=shadowLocal[i*3]*spread,lz=shadowLocal[i*3+2]*spread*1.15,wx=x+lx*ch+lz*sn,wz=z-lx*sn+lz*ch;let gy=offshore?supportSurface(wx,wz):padSurface(wx,wz);shadowPos.setXYZ(i,wx,gy+.085,wz)}
  shadowPos.needsUpdate=true;
 }
 // Independent vertical load shadow: visible even with GPU shadows disabled.
 const cargoShadowCanvas=document.createElement('canvas');cargoShadowCanvas.width=cargoShadowCanvas.height=64;
 const cs=cargoShadowCanvas.getContext('2d'),cg=cs.createRadialGradient(32,32,3,32,32,32);
 cg.addColorStop(0,'rgba(0,0,0,0.98)');cg.addColorStop(.52,'rgba(0,0,0,0.90)');cg.addColorStop(.82,'rgba(0,0,0,0.43)');cg.addColorStop(1,'rgba(0,0,0,0)');
 cs.fillStyle=cg;cs.fillRect(0,0,64,64);
 const cargoShadowGeo=new T.PlaneGeometry(2,2,8,8);cargoShadowGeo.rotateX(-Math.PI/2);
 const cargoShadowPos=cargoShadowGeo.attributes.position,cargoShadowLocal=cargoShadowPos.array.slice();
 const cargoShadowMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(cargoShadowCanvas),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 const cargoShadow=new T.Mesh(cargoShadowGeo,cargoShadowMat);cargoShadow.frustumCulled=false;cargoShadow.renderOrder=2;cargoShadow.visible=false;scene.add(cargoShadow);
 function updateCargoShadow(){
  cargoShadow.visible=Boolean((truckMission||timber)&&(aboard||brokenDrop)&&payload.visible);
  if(!cargoShadow.visible)return;
  const p=payload.position;
  // Match the visible 18.4 m roof slab. Collision and mission logic remain unchanged.
  const half=gridMission?4.5:9.2,roof=roofMission?rooftopJobs.find(j=>Math.abs(p.x-j.drop.x)<=half&&Math.abs(p.z-j.drop.z)<=half):null;
  const floor=roof?roof.drop.y:supportSurface(p.x,p.z);
  const gap=Math.max(0,p.y-floor),soft=Math.min(2.6,gap*.075);
  const i=roofMission?Math.min(2,roofState.index):0;
  const w=(roofMission?1.15+i*.11:1.65)+soft,d=(roofMission?1.48+i*.19:2.3)+soft;
  const x0=roof?Math.max(p.x-w,roof.drop.x-half+.02):p.x-w,x1=roof?Math.min(p.x+w,roof.drop.x+half-.02):p.x+w;
  const z0=roof?Math.max(p.z-d,roof.drop.z-half+.02):p.z-d,z1=roof?Math.min(p.z+d,roof.drop.z+half-.02):p.z+d;
  cargoShadowMat.opacity=Math.max(.25,.94/(1+gap*.075));
  for(let k=0;k<cargoShadowPos.count;k++){
   const wx=(x0+x1)/2+cargoShadowLocal[k*3]*(x1-x0)/2,wz=(z0+z1)/2+cargoShadowLocal[k*3+2]*(z1-z0)/2;
   cargoShadowPos.setXYZ(k,wx,(roof?floor:offshore?supportSurface(wx,wz):padSurface(wx,wz))+.095,wz);
  }
  cargoShadowPos.needsUpdate=true;
 }
 // Optional compact instrument replaces the speed card contents, keeping the main view clear.
 let cargoGuidanceOpen=false;
 const speedCard=speedReadout.parentElement,normalSpeedLabel=speedCard.querySelector('span');
 const cargoToggle=document.createElement('button');cargoToggle.type='button';cargoToggle.className='cargo-instrument-toggle';cargoToggle.hidden=true;cargoToggle.textContent='Hook data';cargoToggle.setAttribute('aria-pressed','false');
 const cargoData=document.createElement('section');cargoData.className='cargo-instrument';cargoData.hidden=true;
 cargoData.innerHTML='<span class="cargo-instrument-title">HOOK GUIDANCE</span><strong class="cargo-offset">—</strong><span class="cargo-clearance">—</span><span class="cargo-relative">—</span><span class="cargo-forecast">—</span>';
 const cargoTitle=cargoData.querySelector('.cargo-instrument-title'),cargoOffset=cargoData.querySelector('.cargo-offset'),cargoClearance=cargoData.querySelector('.cargo-clearance'),cargoRelative=cargoData.querySelector('.cargo-relative'),cargoForecast=cargoData.querySelector('.cargo-forecast');
 if(truckMission){speedCard.append(cargoData,cargoToggle);cargoToggle.onclick=()=>{cargoGuidanceOpen=!cargoGuidanceOpen;updateCargoGuidance(rope.visible)};}
 const predictionRing=truckMission?new T.Mesh(new T.RingGeometry(.62,.85,32),new T.MeshBasicMaterial({color:0x67e6ff,transparent:true,opacity:.9,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})):null;
 if(predictionRing){predictionRing.rotation.x=-Math.PI/2;predictionRing.visible=false;predictionRing.renderOrder=3;scene.add(predictionRing);}
 function updateCargoGuidance(lineOut){
  const phase=currentAirliftPhase(),available=lineOut&&!phase.returning&&!brokenDrop,show=available&&cargoGuidanceOpen;
  cargoToggle.hidden=!available;cargoToggle.setAttribute('aria-pressed',String(show));cargoToggle.textContent=show?'Speed '+Math.round(Math.hypot(vx,vz)*2.2369362920544)+' mph':'Hook data';
  cargoData.hidden=!show;normalSpeedLabel.hidden=speedReadout.hidden=show;predictionRing.visible=false;
  if(!show)return;
  const p=aboard?payload.position:hook,d=aboard?objective():{x:payload.position.x,z:payload.position.z,y:payload.position.y+harnessHeight};
  const targetY=aboard?(Number.isFinite(d.y)?d.y:supportSurface(d.x,d.z)):d.y,offset=relativeOffset(p,d,craft.rotation.y),ft=m=>Math.round(m/.3048);
  const localFloor=supportSurface(p.x,p.z),vertical=p.y-targetY;
  cargoTitle.textContent=aboard?'LOAD GUIDANCE':'HOOK GUIDANCE';
  cargoOffset.textContent=ft(offset.range)+' ft '+offset.direction;
  cargoClearance.textContent='Ground '+ft(clearanceAbove(p,localFloor))+' ft';
  cargoRelative.textContent=Math.abs(vertical)<.15?'At target height':(vertical>0?'Above target ':'Below target ')+ft(Math.abs(vertical))+' ft';
  cargoForecast.hidden=!(aboard&&slingLifted&&!loadSupported);
  if(!cargoForecast.hidden){
   const predicted=forecastCargo({anchor,velocity:{x:vx,z:vz},swing:{x:slingX,z:slingZ,vx:swingVx,vz:swingVz},length:slingLength,damping:difficulty.damping,limit:.85},loadedSling);
   const estimate=relativeOffset(predicted,d,craft.rotation.y);
   cargoForecast.textContent='1s est. '+ft(estimate.range)+' ft '+estimate.direction;
   if(offset.range<=35&&estimate.range<=35){predictionRing.position.set(predicted.x,supportSurface(predicted.x,predicted.z)+.13,predicted.z);predictionRing.visible=true;}
  }
 }
 let slowFrames=0;const cameraOffset=new T.Vector3(),cameraAim=new T.Vector3(),hookFocus=new T.Vector3();function frame(now){if(ended)return;raf=requestAnimationFrame(frame);if(paused)return;let elapsed=(now-last)/1000;if(elapsed>.055){if(++slowFrames>=12&&renderer.getPixelRatio()>.65){renderer.setPixelRatio(Math.max(.65,renderer.getPixelRatio()*.83));slowFrames=0}}else slowFrames=Math.max(0,slowFrames-1);let dt=Math.min(.085,Math.max(0,elapsed));last=now;clock+=dt;if(!grounded)airborneSeconds+=dt;if(medevacMission)medevac=medevacCriticalTick(medevac,dt);if(plannedFault&&!activeFault&&airborneSeconds>=plannedFault.at&&!grounded&&!aboard&&(!nightSearch||midnight.onboard===0)&&(!groupRescue||rescue.onboard===0)&&!hoist&&!cableDeploy&&!cableDown&&y-supportSurface(x,z)>12){activeFault=plannedFault.type;faultNotice.hidden=false;faultNotice.textContent=activeFault==='power'?'ENGINE POWER REDUCED · LAND SAFELY':'HYDRAULIC RESPONSE REDUCED · LAND SAFELY';msg('Dispatch: '+(activeFault==='power'?'Engine power reduced.':'Hydraulic response reduced.')+' Find a clear landing area and land gently.');}
 if(offshore){ship=shipPose(clock);vessel.position.set(ship.x,ship.y,ship.z);vessel.rotation.y=ship.heading;if(offshoreStage===2)beacon.position.set(ship.x,ship.y+.3,ship.z);}
 if(brokenDrop){
  const d=brokenDrop,p=payload.position;d.age+=dt;d.vy-=9.81*dt;p.x+=d.vx*dt;p.z+=d.vz*dt;p.y=Math.max(supportSurface(p.x,p.z),p.y+d.vy*dt);updateCargoShadow();
  if(recoveringAircraft){
   if(p.y<=supportSurface(p.x,p.z)+.02)brokenDrop=null;
  }else{
  rotors.forEach(r=>r.rotation.y+=dt*23);if(ravenTailRotor)ravenTailRotor.rotation.y+=dt*95;cameraOffset.set(p.x+8,p.y+5,p.z+12);camera.position.lerp(cameraOffset,1-Math.exp(-dt*5));camera.lookAt(p);
  try{renderer.render(scene,camera)}catch(e){finish(false,(d.reason||'Sling cable snapped')+'. Cargo lost.');return}
  if(d.age>=3||d.age>=.65&&p.y<=supportSurface(p.x,p.z)+.02){finish(false,(d.reason||'Sling cable snapped from excessive tension')+'. Cargo lost.');}return;
  }
 }
 if(maydayMission){const selected=rescue.selected;let p;for(let j=0;j<2;j++){const q=maydayPose(j,clock,variation.boatSpeedMultiplier);maydayVessels[j].position.set(q.x,q.y,q.z);maydayVessels[j].rotation.y=q.heading;if(j===selected)p=q;}boat=maydayVessels[0];if(rescue.phase==='pickup'){target.x=p.x;target.z=p.z;gy=(selected===0?1.4:.75)+p.y;if(!hoist)payload.position.set(target.x,gy,target.z);beacon.position.set(target.x,gy,target.z);}}
 if(floodWater){floodY=floodLevel(clock);floodWater.position.y=floodY-.06;}
 if(dropFx>0){dropFx=Math.max(0,dropFx-dt);const t=1-dropFx/1.35;spray.visible=dropFx>0;spray.children.forEach((m,j)=>{const angle=j*2.399,r=(.3+(j%7)*.22)*t*5;m.position.set(Math.cos(angle)*r,-t*(5+j%9),Math.sin(angle)*r)})}
 if((crewMission||fireMission)){if(fireFill){const p=fireLakes[lakeSelected];if(Math.hypot(x-p.x,z-p.z)>32||y<3||y>16||Math.hypot(vx,vz)>5||Math.abs(vy)>2){fireFill=0;winch.textContent='Fill bucket';msg('Refill interrupted. Hold steady over the lake.');}else{fireFill=Math.max(0,fireFill-dt);if(!fireFill){waterLoaded=true;bucket.visible=true;winch.textContent='Drop water';syncFireTarget();msg('Bucket full: '+Math.round(fireProfile.kg/.45359237)+' lb. Choose a fire zone.');}}}fireVisuals.forEach((v,i)=>{const z=fire.zones[i];v.flameGroup.visible=z.heat>0&&!z.contained;v.flameGroup.children.forEach((m,j)=>{m.scale.y=(.55+z.heat*.9)*(.85+.2*Math.sin(clock*4+j));});v.scar.material.opacity=Math.min(.85,z.burn*.85+(z.heat>0?.12:0));if(fireZones[i].asset){v.asset.visible=true;v.asset.scale.y=z.asset<.35?.35:1;}});}
 recorderTension=null;recorderSwing=null;
 const floor=padSurface(x,z),alt=y-floor-1.36;
 if((keys.has('e')||controls.thrust>0)&&!landing)grounded=false;const moving=!grounded&&!landing;
 if(crewMission){
  if(crew.phase==='scramble'&&Math.hypot(x-target.x,z-target.z)<36)crew=crewOps.crewLanding(crew,'camp');
  crew=crewOps.crewFirePressure(crew,fire,grounded?0:dt);
  if(crewOps.crewFailed(crew)){finish(false,'The camp was overrun before the crew could board.');return;}
 }
 if(medevacMission&&!medevacWheelsUp&&!grounded){medevacWheelsUp=true;msg('Dispatch: Hostile activity reported at Ridge LZ and on the hospital run. Stay high when you can.');}
 const loadFraction=(aboard||waterLoaded||carried)?Math.min(1,Math.max(1,carried)*loadKg/air[2]):0;
 const handlingLoad=industrial&&aboard?Math.min(1,loadFraction*2.8*difficulty.load):loadFraction;
 const profile=aircraftFlightProfile(s.craft),fault=faultEffects(activeFault);const damagePerformance=medevacMission?medevacDamagePerformance(threat.damage):null,damageResponse=damagePerformance?.response??1;const response=damageResponse*fault.response*(industrial?1:rules.response)*(s.craft===4?1.8:s.craft===1?4.4:s.craft>=2?2.1:3.2)*profile.response/(1+.85*handlingLoad);
 const assist=precisionProfile(precisionHover),blend=1-Math.exp(-dt*(precisionHover?Math.max(response,assist.response*damageResponse):response)),speed=Math.min(assist.speed,air[3]/12*profile.speed*(1-.25*handlingLoad))*(damagePerformance?.speed??1);
 const previousVx=vx,previousVz=vz,previousVy=vy;const desiredYaw=s.yaw&&moving?yawCommand(controls.yaw,s.yawGain,precisionHover)*profile.yaw:0;yawFiltered+=(desiredYaw-yawFiltered)*(1-Math.exp(-dt*9));
 let dx=(controls.x+(Number(keys.has('d'))-Number(keys.has('a')))*s.rollGain)*(s.invertX?-1:1),dz=(controls.z+(Number(keys.has('s'))-Number(keys.has('w')))*s.pitchGain)*(s.invertZ?-1:1);
 recorderInput={pitch:dz,roll:dx,thrust:controls.thrust+Number(keys.has('e'))-Number(keys.has('q'))};
 const hoistingRescue=(rescueMission||thinAirMission)&&hoist>0,suspendedCargo=moving&&aboard&&truckMission&&slingLifted;
 const motion=coordinatedFlight(vx,vz,craft.rotation.y,craft.rotation.z,craft.rotation.x,dx,dz,yawFiltered,dt,hoistingRescue?Math.min(speed,2.4):speed,blend,moving,precisionHover,suspendedCargo||hoistingRescue);
 vx=motion.vx;vz=motion.vz;craft.rotation.y=motion.heading;craft.rotation.z=motion.roll;craft.rotation.x=motion.pitch;if(nightSearch&&midnight.critical&&moving){midnight.rough+=dt*(Math.max(0,Math.abs(motion.roll)-.30)*2+Math.max(0,Math.abs(motion.turnRate)-.32)*.8+Math.max(0,-vy-2.2)*.12);}if(medevacMission&&medevac.onboard&&moving){medevac.rough+=dt*(Math.max(0,Math.abs(motion.roll)-.30)*2+Math.max(0,Math.abs(motion.turnRate)-.32)*.8+Math.max(0,-vy-2.2)*.12);}if(groupRescue&&rescue.criticalOnboard&&moving){rescue.rough+=dt*(Math.max(0,Math.abs(motion.roll)-.30)*2+Math.max(0,Math.abs(motion.turnRate)-.32)*.8+Math.max(0,-vy-2.2)*.12);}
 let climb=(controls.thrust+Number(keys.has('e'))-Number(keys.has('q')))*7*s.thrustGain*(1-.25*handlingLoad);if(climb>0)climb*=fault.power;climb=T.MathUtils.clamp(climb,-Math.min(assist.climb,hoistingRescue?1.3:Infinity),Math.min(assist.climb,hoistingRescue?1.3:Infinity));vy+=((landing?-2.3:moving?climb:0)-vy)*blend;
 if(moving&&!suspendedCargo){const limited=flightMomentum({vx:previousVx,vz:previousVz},{vx,vz},dt,hoistingRescue?null:motion.command);vx=limited.vx;vz=limited.vz;}
 // Normal yaw turns shed uncommanded body-side drift gradually, without changing
 // forward velocity, reverse-cyclic braking, precision hover or suspended loads.
 if(moving&&!precisionHover&&!suspendedCargo&&!hoistingRescue){
  const yawWeight=T.MathUtils.smoothstep(Math.abs(yawFiltered),.025,.25);
  const freeSide=1-T.MathUtils.smoothstep(Math.abs(dx),.04,.25);
  const c=Math.cos(motion.heading),sine=Math.sin(motion.heading);
  const side=vx*c-vz*sine;
  const correction=Math.sign(side)*Math.min(Math.abs(side)*(1-Math.exp(-dt*response*.30)),1.5*dt)*yawWeight*freeSide;
  vx-=correction*c;vz+=correction*sine;
 }
 if(landing){x*=Math.exp(-dt*2);z*=Math.exp(-dt*2)}const windStrength=({'Clear skies':.12,Rain:.65,Fog:.32,Snow:.85,Storm:1.65,Wind:.55,Smoke:.38})[weather]??.12;
 const routeExposure=routePlan?.windExposure??1,missionWind=whiteout?Math.min(.95,Math.max(0,(clock-45)/170))*routeExposure:0;
 const wind=windStrength*forecastFactor(forecast,clock)*(gridMission?2:shoalMission?shoalContract.windScale(rules.wind):id>=4?1.5:1)*(industrial?difficulty.wind:rules.wind)*(variation.windMultiplier??1)*routeExposure,windAngle=(id*.93+.7)+(cableMission?(x<0?-.17:.13):0)+(fireMission?Math.sin(clock*.018)*.85:0);
 if((crewMission||fireMission)&&!fire.done){fireStep+=dt;if(fireStep>=.5){const before=fireActive(fire).length;fire=fireTick(fire,fireStep,windAngle,Math.max(.3,wind),s.difficulty==='Casual'?.65:s.difficulty==='Simulation'?1.35:1);fireStep=0;if(fireMission&&fireActive(fire).length>before)msg('Dispatch: A new fire front has ignited. Check the map and prioritize threatened structures.');}}
 const ridgeGust=whiteout?Math.max(0,1-Math.hypot(x-ridgePass.x,z-ridgePass.z)/105)*.42*routeExposure:0;const terrainExposure=expanded?peripheralExposure(region,x,z,floor):1;const gust=(wind+missionWind+ridgeGust)*terrainExposure*(.8+.35*Math.sin(clock*.8+id)+.22*Math.sin(clock*2.1));
 sockPivot.rotation.order='YXZ';sockPivot.rotation.y=-windAngle;
 sockPivot.rotation.z=-.65/(1+gust)+.06*Math.sin(clock*5);
 const edgeTime=Math.min(vx>0?(world.maxX-x)/vx:vx<0?(world.minX-x)/vx:Infinity,vz>0?(world.maxZ-z)/vz:vz<0?(world.minZ-z)/vz:Infinity);
 boundaryCue.textContent=moving&&edgeTime<6?'Map boundary ahead · Turn back':'';
 if(moving&&!suspendedCargo){const windAcceleration=avalancheMission?.4:3;vx+=Math.cos(windAngle)*gust*dt*windAcceleration*assist.wind;vz+=Math.sin(windAngle)*gust*dt*windAcceleration*assist.wind;vy+=wind*.22*Math.sin(clock*1.8)*dt*assist.wind;}
 if(suspendedCargo){
  const drift=Math.min(4,gust)*motion.brakingBlend*assist.wind;
  vx+=Math.cos(windAngle)*drift;
  vz+=Math.sin(windAngle)*drift;
  vy+=wind*.22*Math.sin(clock*1.8)*dt*assist.wind;
  const limited=suspendedVelocity({vx:previousVx,vz:previousVz,vy:previousVy},{vx,vz,vy},dt,loadFraction,motion.command);
  vx=limited.vx;vz=limited.vz;vy=limited.vy;
  if(!loadSupported&&loadClearance>.1&&dt>0){const swing={x:slingX,z:slingZ,vx:swingVx,vz:swingVz}, invDt=1/Math.max(.016,dt);const pull=precisionHover?hoverReaction(swing,slingLength,loadKg,air[2]):cableReaction(swing,slingLength,loadKg,air[2],(vx-previousVx)*invDt,(vz-previousVz)*invDt,(vy-previousVy)*invDt,cableRate);vx+=pull.x*dt;vy+=pull.y*dt;vz+=pull.z*dt;}
 }
 if(aboard&&truckMission&&!slingLifted&&!industrial){vx=0;vz=0}
 if(suspendedCargo){
  // Start slowing before the boundary and preserve motion parallel to it.
  vx=approachEdge(x,vx,world.minX,world.maxX,dt);
  vz=approachEdge(z,vz,world.minZ,world.maxZ,dt);
 }
 let thinFuelMultiplier=1;
 if(thinAirMission){const lift=thinAirFlight({height:y-padTop,verticalSpeed:vy,thrust:recorderInput.thrust,supplies:thinAir.phase==='supplies',passenger:aboard});vy=lift.verticalSpeed;thinFuelMultiplier=lift.fuelMultiplier;if(thinAir.phase==='supplies'){if(!thinAirWarned&&lift.liftMarginMetres<=65&&recorderInput.thrust>.5){thinAirWarned=true;thinGuide=thinAirGuideReveal(thinGuide);thinCampGroup.visible=true;msg('Dispatch: You are overloaded for this altitude. A supply camp is available on the east flank. Offload there or assess your approach.');noticeUntil=clock+8;}if(thinGuide.revealed){thinGuide=thinAirGuideStep(thinGuide,{x,z,vx,vz,vy,dt});const dest=thinAirObjective(thinAir,thinGuide);beacon.position.set(dest.x,height(dest.x,dest.z),dest.z);}}}
 let nx=T.MathUtils.clamp(x+vx*dt,world.minX,world.maxX),nz=T.MathUtils.clamp(z+vz*dt,world.minZ,world.maxZ);
 // Do not allow a loaded approach to penetrate the rising ledge and snap upward on contact.
 thinAirTerrainWarning=thinAirMission&&moving&&padSurface(nx,nz)>Math.max(padSurface(x,z)+.001,y+vy*dt-1.36);
 if(thinAirTerrainWarning){nx=x;nz=z;vx=vz=0;}
 x=nx;z=nz;y=Math.min(thinAirMission?padTop+thinAirRoute.emptyCeiling+1:120,y+vy*dt);
 if(offshore&&!grounded&&shipDeck(x,z,ship)&&y<=ship.y+1.36&&vy<=ship.vy){if(recoveringAircraft&&shipLanding(ship,x,z,vx,vz,vy)){recoverAircraft();return}if(offshoreStage===2&&shipLanding(ship,x,z,vx,vz,vy)){landingSpeed=Math.hypot(vx-ship.vx,vz-ship.vz);sinkRate=Math.abs(vy-ship.vy);finish(true,'Equipment delivered and safe landing on the moving supply ship.');return}finish(false,'Unsafe ship touchdown. Match deck speed and land inside the marked circle after delivery.');return}
 if(offshore&&!grounded&&insideDeck(x,z,platform,14,14)&&y<platform.y+1.36){finish(false,'Offshore platform impact. Keep the aircraft clear.');return}
 if(floodMission&&roofAt(x,z,.2)&&y<=roofAt(x,z,.2).roof+1.36){finish(false,'Rooftop impact. Hover above the roof and use the rescue winch.');return}
 if(waterAt(x,z)&&!(floodMission&&roofAt(x,z))&&y<(floodMission&&floodWet(x,z,height(x,z),floodY)?floodY+1.4:1.4)){finish(false,'Water impact. Stay above the surface.');return}
 if(gridMission&&gridContract.towerStrike(x,y-1.36,z,6.35)){finish(false,'Transmission tower strike. Climb above the structure before approach.');return}
 if(cableMission){const hazard=cableHazard({x,y:y-1.36,z},height);if(hazard){finish(false,hazard==='cable'?'Cable strike. Stay below the cable line when approaching the gondolas.':hazard==='tower'?'Cableway tower strike. Keep clear of the support towers.':'Gondola collision. Hold a safe winch hover beside the cabin.');return}}
 if(roofMission&&!gridMission&&rooftopJobs.some(j=>Math.abs(x-j.drop.x)<10&&Math.abs(z-j.drop.z)<10&&y<j.drop.y+1.36)){finish(false,'Rooftop impact. Keep the aircraft above the roof.');return}
 if(whiteout&&missionStage===0&&Math.hypot(x-ridgePass.x,z-ridgePass.z)<36&&y>height(x,z)+routePlan.clearance){missionStage=1;beacon.position.set(target.x,gy,target.z);msg(routePlan.label+' cleared. Descend toward the climber’s narrow ledge; hold a steady hover for the winch.')}else if(whiteout&&missionStage===0&&Math.hypot(x-ridgePass.x,z-ridgePass.z)<36&&noticeUntil<=clock){msg('Climb above the route marker to clear the '+(routePlan.id==='ridge'?'exposed ridge crest':'sheltered valley pass')+'.')}
 if(smokeLine&&!grounded){
  const effect=smokeContract.fireEffect({x,z,y,ground:height(x,z)}),fdx=x-smokeContract.fire.x,fdz=z-smokeContract.fire.z,fd=Math.hypot(fdx,fdz);
  if(effect.push>0&&fd>1e-6){vx+=fdx/fd*4.5*effect.push*dt;vz+=fdz/fd*4.5*effect.push*dt;vy+=(1.2+Math.sin(clock*5.1)*1.1)*effect.push*dt;if(clock-lastFireWarn>12){lastFireWarn=clock;msg('Dispatch: fire edge ahead. Strong thermal lift and turbulence; keep clear of the flames.');}}
  if(effect.core){finish(false,'Aircraft caught in the fire core. Keep clear of the flame front.');return}
 }
 if(goldenHour&&!grounded&&goldenContract.insideHospital(x,z)&&y<goldenContract.hospital.y+1.2){finish(false,'Hospital facade impact. Climb above the rooftop pad before landing.');return}
 const sinkLimit=industrial?difficulty.landing:3.5*rules.tolerance;
 const touchdownFloor=padSurface(x,z);if(!grounded&&y<=touchdownFloor+1.36&&vy<=0){landingSpeed=Math.hypot(vx,vz);sinkRate=-vy;if(vy< -sinkLimit||landingSpeed>4*(industrial?1:rules.tolerance)){finish(false,(sinkRate>sinkLimit?'Hard landing. Descent '+Math.round(sinkRate*60/.3048)+' ft/min; limit '+Math.round(sinkLimit*60/.3048)+' ft/min.':'Touchdown too fast. Ground speed '+Math.round(landingSpeed*2.23694)+' mph.'));return}const landingV=Math.abs(vy);grounded=true;y=touchdownFloor+1.36;vx=vz=vy=0;if(recoveringAircraft){recoverAircraft();return}if(safeAbort({fault:activeFault,grounded,suspended:aboard&&truckMission,water:waterAt(x,z)})){const stranded=!(Math.hypot(x,z)<=7.5||onForwardPad(forwardBase,x,z)||rescueMission&&Math.hypot(x-rescueHospital.x,z-rescueHospital.z)<=7.5||nightSearch&&Math.hypot(x-midnightHospital.x,z-midnightHospital.z)<=7.5||whiteout&&Math.hypot(x-aidStation.x,z-aidStation.z)<=12);const people=1+Math.max(carried,aboard&&!cargoMission?1:0);finish(false,stranded&&missionOptions.trackCondition!==false?'Controlled emergency landing. Crew awaiting evacuation. Aircraft grounded until recovery.':'Controlled emergency landing. Crew safe. Contract stood down with no mission payout.',0,{x,z,people,fault:activeFault,stranded});return}if(goldenHour){
  const result=goldenContract.medevacLanding(goldenStage,{x,z,grounded:true});goldenStage=result.stage;
  if(result.action==='load'){aboard=true;payload.visible=false;target.x=goldenContract.hospital.x;target.z=goldenContract.hospital.z;beacon.position.set(goldenContract.hospital.x,30.8,goldenContract.hospital.z);beacon.visible=true;msg('Dispatch: Patient aboard. Fly to the hospital rooftop pad and land inside the roof ring.');noticeUntil=clock+6;updateMap();}
  else if(result.action==='deliver'){finish(true,'Patient delivered to the hospital in '+goldenContract.formatClock(clock)+'. The trauma team has the patient.');return}
  else if(result.action==='wrong-pad')msg('Dispatch: patient still aboard. Land inside the hospital roof pad ring.');
  else msg(goldenStage===0?'Dispatch: land inside the marked road zone beside the wreck to load the patient.':'Dispatch: fly to the hospital rooftop pad and land inside the ring.');
 }else if(shoalMission){
  const result=shoalContract.shoalLanding(shoalStage,aboard,x,z);
  if(result.action==='deliver-crate')shoalCrateDelivered();
  else if(result.action==='complete'){finish(true,'Supply crate delivered to Shoal Light and the keeper evacuated safely to base.');return}
  else if(shoalStage===0)msg('Dispatch: land at the harbor dock and winch the supply crate aboard first.');
  else if(shoalStage===1)msg('Dispatch: keep the crate over the lighthouse yard, or land inside the yard ring to set it down.');
  else if(shoalStage===2)msg('Dispatch: hover over the keeper beside the tower, lower the winch and bring them aboard.');
  else msg('Dispatch: keeper aboard. Return to the base helipad and land.');
 }else if(avalancheMission){
  if(avalancheStage>=avalancheContract.slopes.length&&Math.hypot(x,z)<=7.5){finish(true,'All four avalanche slopes released and the highway is clear. Aircraft and pilot safe at base.');return}
  msg(avalancheStage>=avalancheContract.slopes.length?'Dispatch: all slopes released. Return to the base helipad and land.':'Dispatch: release all four slopes before returning to base.');
 }else if(smokeLine){
  if(aboard)msg('Dispatch: pump still on the hook. Set it down in the ridge clearing first.');
  else if(smokeStage===1&&Math.hypot(x,z)<=7.5){finish(true,'Portable pump delivered to the ridge clearing. Fire crew resupplied and aircraft safe at base.');return}
  else msg(smokeStage===1?'Dispatch: return to the base helipad and land.':'Dispatch: collect and deliver the pump module first.');
 }else if(thinAirMission){
  const atBase=Math.hypot(x,z)<=7.5,atCamp=thinGuide.revealed&&Math.hypot(x-thinAirSites.camp.x,z-thinAirSites.camp.z)<=6;
  const canBoard=(thinAir.phase==='lower'||thinAir.phase==='upper')&&!aboard&&!hoist&&Math.hypot(x-target.x,z-target.z)<=12&&Math.abs(touchdownFloor-gy)<=2.5&&loadKg<=air[2];
  const old=thinAir;thinAir=thinAirAdvance(thinAir,atBase?'base':atCamp?'camp':canBoard?'pickup':'other');
  if(canBoard&&thinAir!==old&&(thinAir.phase==='lowerReturn'||thinAir.phase==='upperReturn')){
   aboard=true;carried=1;hoist=0;cableDeploy=0;cableDown=false;payload.visible=rope.visible=winchHook.visible=false;winch.textContent='Winch';beacon.position.set(0,baseY+.3,0);beacon.visible=true;
   msg('Dispatch: Climber boarded on the ledge. '+(thinAir.phase==='upperReturn'?'Depart toward the valley and descend to base.':'Return to base for transfer.'));noticeUntil=clock+7;
  }
  if(thinAir!==old){
   if(thinAir.phase==='complete'){finish(true,'Both climbers safely delivered to base. Thin Air Rescue complete.');return;}
   if(thinAir.phase==='supplies'){fuel=fuelCapacity;aboard=false;carried=0;hoist=0;cableDeploy=0;cableDown=false;rope.visible=winchHook.visible=false;winch.textContent='Winch';target.x=thinAirSites.upper.x;target.z=thinAirSites.upper.z;gy=height(target.x,target.z);payload.position.set(target.x,gy,target.z);payload.visible=true;beacon.position.set(target.x,gy,target.z);beacon.visible=true;msg('Dispatch: First climber safe at base. Refueled and supplies loaded. Upper climber is signaling from the high ledge.');noticeUntil=clock+7;}
   if(thinAir.phase==='upper'){beacon.position.set(target.x,gy,target.z);msg('Dispatch: Supplies unloaded. Follow the mountain flank to the upper flare. Land safely nearby or use the winch.');noticeUntil=clock+7;}
   updateMap();
  }else msg(aboard?'Return to the base helipad with the climber.':thinAir.phase==='supplies'&&thinGuide.revealed?'Land at high camp to unload supplies.':'Continue to the marked climber.');
 }else if(canGroundBoard(x,z,touchdownFloor)){
   cableDeploy=0;cableDown=false;completeWinchPickup();noticeUntil=clock+6;
  }else if(onForwardPad(forwardBase,x,z)){msg('Dispatch: '+forwardBase.name+'. Hold on the pad to refuel. Continue the assigned rescue afterward.');}else if(fireMission){if(Math.hypot(x,z)<=7.5){if(fire.done){const r=fireScore(fire);finish(true,'Wildfire contained. '+r.forest+'% forest saved, '+r.assets+'/3 protected sites saved. '+drops+' water drops.',r.bonus);return;}fuel=fuelCapacity;msg('Dispatch: Refueled at base. Continue firefighting.');}else msg('Dispatch: Return to the base helipad for refueling or mission completion.');
 }else if(crewMission){
  const near=p=>Math.hypot(x-p.x,z-p.z)<=10;
  if(crew.phase==='handoff'&&near(crewOps.crewSafePad))crew=crewOps.crewHandoff(crew);
  else if(['optional','return'].includes(crew.phase)&&near(crewOps.crewBase)){
   crew=crewOps.crewLanding(crew,'base');
   const reward=crewOps.crewPayout(crew,{difficulty:s.difficulty,baseReward:level[5]});
   finish(true,reward.detail+'.',reward.credits-level[5]);return;
  }
  syncCrewTarget();msg('Dispatch: '+crewOps.crewObjective(crew));
 }else if(medevacMission){
  const atBase=Math.hypot(x,z)<=7.5,atHospital=Math.hypot(x-medevacHospital.x,z-medevacHospital.z)<=7.5,atClinic=Math.hypot(x-medevacClinic.x,z-medevacClinic.z)<=7.5;
  if(atBase&&medevac.phase==='optionalC'&&!medevac.onboard)medevac=medevacSkipOptional(medevac);
  const result=medevacLanding(medevac,{hospital:atHospital,clinic:atClinic,base:atBase,sinkRate});medevac=result.state;
  if(result.complete){finish(true,medevac.delivered+' patients safely transferred. Night Medevac Chain complete.');return;}
  if(result.transferred){aboard=false;carried=0;hoist=0;cableDeploy=0;cableDown=false;rope.visible=winchHook.visible=false;fuel=Math.max(fuel,fuelCapacity*.55);syncMedevacTarget();msg('Dispatch: Transfer complete. Next: '+medevacObjective(medevac).name+'.');}
  else msg('Dispatch: Continue to '+medevacObjective(medevac).name+'.');
 }else if(nightSearch){
 const atHospital=Math.hypot(x-midnightHospital.x,z-midnightHospital.z)<=7.5,atBase=Math.hypot(x,z)<=7.5;
 const result=midnightLanding(midnight,{hospital:atHospital,base:atBase,sinkRate});midnight=result.state;
 if(result.complete){finish(true,'Both survivors safe. Medical transport pay '+midnight.medicalPay+' CR.',midnight.medicalPay);return}
 if(result.transferred){carried=0;aboard=false;hoist=0;cableDeploy=0;cableDown=false;rope.visible=winchHook.visible=false;payload.visible=false;winch.textContent='Winch';if(midnight.phase==='return'){beacon.position.set(0,baseY+.3,0);beacon.visible=true;msg('Dispatch: Both survivors safe. Return to headquarters.');}else{located=false;beacon.visible=false;fuel=Math.max(fuel,fuelCapacity*.65);msg('Dispatch: Critical patient transferred. Search the second area for the walking survivor.');}updateMap();}
 else if(midnight.critical&&atBase)msg('Dispatch: Critical patient requires hospital H, not headquarters.');
 else if(midnight.phase==='transfer')msg('Dispatch: Continue to '+(midnight.critical?'hospital H':'headquarters')+'.');
 else if(midnight.phase==='return')msg('Dispatch: Return to headquarters.');
 else msg('Dispatch: Continue the search.');
 }else if(rescueMission){
 const result=rescueLanding(rescue,{hospital:Math.hypot(x-rescueHospital.x,z-rescueHospital.z)<=7.5,base:Math.hypot(x,z)<=7.5,clock,sinkRate});
  rescue=result.state;
  if(result.complete){finish(true,'All '+rescueTotal+' survivors safely evacuated. Rescue crew returned to base.'+(groupRescue?' '+rescue.hospitalTrips+' hospital / '+rescue.baseTrips+' headquarters trips. Medical pay '+rescue.medicalPay+' CR.':''),rescueBonus(rescue));return;}
  if(result.transferred){
   aboard=false;carried=0;hoist=0;cableDeploy=0;cableDown=false;rope.visible=winchHook.visible=false;payload.visible=false;winch.textContent='Winch';
   if(rescue.phase==='return'){beacon.position.set(0,baseY+.3,0);beacon.visible=true;msg('Dispatch: All '+rescueTotal+' patients are safe. Return to base.');}
   else{const p=rescuePatient(rescue);target.x=p.x;target.z=p.z;gy=patientHeight(p);payload.position.set(p.x,gy,p.z);payload.visible=!nightRescueMission&&(!cliffMission||rescue.phase==='pickup');located=rescue.phase==='pickup';beacon.position.set(p.x,gy,p.z);beacon.visible=located;msg(located?(floodMission?'Dispatch: '+rescue.delivered+' of '+rescueTotal+' safe. Return to '+p.name+' for remaining occupants.':'Dispatch: Patient transferred. Proceed to '+p.name.toLowerCase()+'.'):nightRescueMission?'Dispatch: Patient transferred. Next last known area received. Watch for '+(p.cue==='flare'?'red emergency flares.':'repeating white flashlight flashes.'):rescue.delivered===2?'Dispatch: Patient transferred. Last passenger missing. We have only a last known location. Sweep the amber search area and follow the intermittent signal.':'Dispatch: Patient transferred. New emergency beacon received. Search for the '+p.name.toLowerCase()+'.');}
   if(rescue.phase!=='return'&&fuel<fuelCapacity*.65){fuel=fuelCapacity*.65;notice+=' · Refuel to 65%';noticeUntil=clock+6;}
   if(floodMission)refreshFloodCrowds();if(cliffMission)refreshCliffCrowds();if(maydayMission){refreshMaydayCrowds();if(rescue.phase==='pickup')syncMaydayTarget();}
   if(allowHandoff)handoff={rescue:{...rescue},clock,fuel,airborneSeconds,activeFault,plannedFault,heading:craft.rotation.y,x,z};
   updateMap();
  }else msg(rescue.phase==='medical'?(groupRescue?'Dispatch: Land at '+floodDestinationLabel(rescue)+' to transfer occupants.':'Dispatch: Land inside the field hospital helipad to transfer the patient.'):rescue.phase==='return'?'Dispatch: Return to home base.':'Dispatch: Lift off and continue the search.');
 }else if(timber){
  if(aboard&&Math.hypot(x-camp.x,z-camp.z)<=9){
   unloadTimber();
  }else if(delivered>=1&&!aboard&&Math.hypot(x,z)<=7.5){finish(true,delivered===2?'Medical supplies and shelter kits delivered.':'Medical supplies delivered. Crew back at base.',delivered===2?150:0);return}
  else msg(aboard?'Touch down in the yellow circle beside the ranger hut.':'Lift off and follow the marker.');
 }else if(offshore){if(aboard){finish(false,'Do not land with suspended equipment.');return}msg('Dispatch: complete the offshore delivery and land on the supply ship.');}else if(roofMission){if(aboard){finish(false,'Land only after releasing the HVAC load.');return}if(roofState.phase==='return'&&Math.hypot(x,z)<=7.5){finish(true,gridMission?'All three transmission tower modules installed. Aircraft safely returned.':'All three HVAC units installed. Aircraft safely returned.');return}msg('Dispatch: lift off and continue the rooftop contract.');}else if(industrial){if(aboard){finish(false,'Aircraft landed with a suspended load. Release cargo safely before landing.');return}if(Math.hypot(x,z)<=7.5&&(industrialStage===2||industrialStage===4)){finish(true,'Generator delivered and aircraft safely returned. '+(optionalDone?'Optional pump recovered.':'Optional pump recovery skipped.'));return}msg('Dispatch: lift off to continue the airlift.');}else if(whiteout&&missionStage===2&&Math.hypot(x-aidStation.x,z-aidStation.z)<12){missionStage=3;aboard=false;target.x=optionalRescue.x;target.z=optionalRescue.z;gy=height(target.x,target.z);payload.position.set(target.x,gy,target.z);payload.visible=true;beacon.position.set(target.x,gy,target.z);beacon.visible=true;msg('Patient transferred. Optional ranger rescue is available; return to base to stand down.')}else if(Math.hypot(x,z)<=7.5){if(id===0&&carried>0){finish(true,carried===1?'First hiker delivered safely.':'Both hikers delivered safely.',carried>1?150:0);return}if(depotDelivered){finish(true,'Utility vehicle delivered to the repair depot. Aircraft safely back at base.');return}if(whiteout&&missionStage===2&&aboard){msg('The climber needs transfer at the mountain aid station first.');return}if(whiteout&&missionStage===3&&!aboard){finish(true,'Primary rescue complete. You delivered the climber safely and chose to stand down before the storm.');return}if(aboard){if(whiteout&&missionStage===4){finish(true,'Full rescue complete. Both stranded people are safe, and you returned to base.',300);return}if(multi&&!collectTogether&&stopIndex+1<stops.length){delivered++;carried=0;nextStop();msg('Delivery '+delivered+'/'+stops.length+' complete. Lift off for the next site.')}else{finish(true,multi?'All '+stops.length+' objectives complete. Safe return to base.':'Safe delivery at base. Dispatch has cleared your aircraft for its next flight.');return}}else msg(carried?'Survivor aboard. The remaining pickup is still waiting.':'Back at base. The pickup is still waiting.')}else msg(whiteout&&missionStage===2?'Land inside the marked mountain aid station to transfer the patient.':'Landed away from base. Lift off to continue.')}
 if(moving&&nearTrees(treeIndex,x,z).some(t=>Math.abs(x-t.x)<t.h*.15&&Math.abs(z-t.z)<t.h*.15&&y<height(t.x,t.z)+t.h*.94)){finish(false,'Tree strike. Climb above the canopy or follow the open corridor to the beacon.');return}
 if(moving&&blocks.some(b=>Math.abs(x-b.x)<4.1&&Math.abs(z-b.z)<3.7&&y<b.h+1)){finish(false,'Building impact. Climb above the rooftops before crossing the city.');return}
 if(forwardBase){const service=forwardFuelStep({fuel,capacity:fuelCapacity,reserve:forwardFuel,dt,grounded,onPad:onForwardPad(forwardBase,x,z),winchBusy:Boolean(hoist||cableDeploy||cableDown)});fuel=service.fuel;forwardFuel=service.reserve;forwardRefueling=service.added>0;}
 if(medevacMission){
  const priorDamage=threat.damage;
  const effect=medevacThreatStep(threat,{phase:medevac.phase,x,z,aboveGround:y-padSurface(x,z)-1.36,dt,difficulty:s.difficulty});threat=effect.state;fuel-=effect.fuelLoss;
  if(effect.zone!==threatZone){threatZone=effect.zone;if(threatZone)msg('Dispatch: '+(threatZone.radio||('Hostile fire near '+threatZone.name+'.')));}
  if(medevacThreatFx)medevacThreatFx.update({zone:effect.zone,intensity:effect.intensity,aircraft:{x,y,z},dt,damageDelta:threat.damage-priorDamage,audioEnabled:s.audio!==false});
  if(effect.disabled){finish(false,'Airframe disabled by hostile-fire damage.');return;}
  if(!fuelWarning&&fuel<fuelCapacity*.25){fuelWarning=true;msg('Dispatch: Low fuel. Skip the optional patient if necessary.');}
 }
 if(!grounded)fuel-=dt*(.78+(((aboard&&!fireMission)||hoist||waterLoaded||carried)?.24:0)+(industrial?handlingLoad*.32:0))*fuelBurnScale*thinFuelMultiplier;if(thinAirMission&&!fuelWarning&&fuel<fuelCapacity*.25){fuelWarning=true;msg('Dispatch: Fuel reserve low. Avoid holding full power near the ceiling.');}if(industrial&&!fuelWarning&&fuel<fuelCapacity*.3){fuelWarning=true;msg('Dispatch: fuel reserve low. Consider skipping the optional pump.')}if(whiteout&&!fuelWarning&&fuel<fuelCapacity*.3){fuelWarning=true;msg(missionStage===3?'Fuel reserve is low. Stand down and return to base, or continue at your own risk.':'Fuel reserve is low. Keep a direct route to the next safe landing.')}if(fuel<=0){finish(false,'Fuel exhausted before safe delivery. Follow the beacon directly or fit an auxiliary fuel tank.');return}
 craft.position.set(x,y,z);
 // Stabilize beam against pitch/roll; look farther ahead only with positive forward ground speed.
 searchlightLead=searchlightLeadStep(searchlightLead,vx,vz,craft.rotation.y,dt,grounded);
 const beamForward=(nightSearch?12.3:4.3)+(38-(nightSearch?12.3:4.3))*searchlightLead;
 searchlightDirection.set(-Math.sin(craft.rotation.y)*beamForward,-29.2,-Math.cos(craft.rotation.y)*beamForward);
 searchlightInverse.copy(craft.quaternion).invert();
 searchlight.target.position.copy(searchlightDirection.applyQuaternion(searchlightInverse)).add(searchlight.position);
 if(thermalTarget){
  const searching=nightSearch?midnight.phase==='search'&&!located&&!aboard:rescue.phase==='search';
  let visible=false;
  if(thermalActive&&searching&&!grounded){
   const p=nightSearch?target:rescuePatient(rescue),alt=y-gy,range=Math.hypot(x-p.x,z-p.z,alt);
   if(alt>=3&&range<=150){visible=true;for(let n=1;n<20;n++){const t=n/20,px=x+(p.x-x)*t,pz=z+(p.z-z)*t;if(height(px,pz)>y+(gy+1-y)*t){visible=false;break;}}}
   thermalTarget.position.set(p.x,gy,p.z);
  }
  thermalTarget.visible=visible;
 }
 if(rescueMission&&rescue.phase==='search'&&!grounded){
  const p=rescuePatient(rescue);let illuminated=false;
  if(nightRescueMission){
   craft.updateMatrixWorld(true);searchlight.getWorldPosition(lightWorld);searchlight.target.getWorldPosition(lightAim);lightAim.sub(lightWorld).normalize();
   survivorRay.set(p.x,gy+1,p.z).sub(lightWorld);const rayLength=survivorRay.length();
   illuminated=rayLength<=48&&rayLength>0&&survivorRay.normalize().dot(lightAim)>=Math.cos(searchlight.angle);
  }
  const next=rescueScan(rescue,{range:Math.hypot(x-p.x,z-p.z),above:y-gy,speed:Math.hypot(vx,vz),dt,illuminated});
  const found=next.phase==='pickup';rescue=next;
  if(found){located=true;payload.visible=true;beacon.position.set(target.x,gy,target.z);beacon.visible=true;msg('Dispatch: '+p.name+' located. Hold a steady hover and lower the winch.');updateMap();}
 }
 if(thinFlare){thinFlare.visible=thinAir.phase==='supplies'||thinAir.phase==='upper';thinFlare.children[1].material.opacity=.45+.45*Math.sin(clock*5)**2;}
 if(visualSignal&&nightSearch){
  const active=midnight.phase==='search'&&!located&&!aboard&&!grounded,range=Math.hypot(x-target.x,z-target.z),pulse=(clock+stopIndex*1.7)%4;
  visualSignal.visible=!thermalActive&&active&&range<=150&&(pulse<.24||(pulse>.55&&pulse<.79));
  visualSignal.position.set(target.x,gy+1.8,target.z);visualSignal.userData.core.material.color.set(0xff7040);visualSignal.userData.glow.material.color.set(0xff7040);visualSignal.userData.glow.scale.set(6,6,1);
 }else if(visualSignal){
  const p=rescuePatient(rescue),active=rescue.phase==='search'&&!grounded;
  if(active){const cue=nightRescue.cueState(p.cue,clock+rescue.delivered*3),range=Math.hypot(x-p.x,z-p.z);visualSignal.visible=!thermalActive&&cue.visible&&range<=145;visualSignal.position.set(p.x,gy+cue.height,p.z);const color=p.cue==='flare'?0xff6540:0xf8faff;visualSignal.userData.core.material.color.set(color);visualSignal.userData.glow.material.color.set(color);}
  else visualSignal.visible=false;
 }
 if(nightSearch&&midnight.phase==='search'&&!located&&!aboard){const range=Math.hypot(target.x-x,target.z-z),bearing=(Math.atan2(target.x-x,-(target.z-z))*180/Math.PI+360)%360,windBearing=(Math.atan2(Math.cos(windAngle),-Math.sin(windAngle))*180/Math.PI+360)%360;let shadow=false;for(let n=1;n<6;n++){const t=n/6,px=x+(target.x-x)*t,pz=z+(target.z-z)*t,lineY=y+(gy+1-y)*t;if(height(px,pz)>lineY+1){shadow=true;break}}signalReading=radioReading({time:clock,range,bearing,windBearing,windStrength:Math.min(1,Math.abs(gust)/1.8),weather,seed:id*131+stopIndex*53+(variation.index||0)*17,quality:Math.min(1,(variation.signalQuality??1)*aircraftFlightProfile(s.craft).receiver*(shadow?.52:1)),support:hq.radioSupport});if(signalReadout){signalReadout.hidden=false;signalReadout.textContent=signalReading.active?'PING '+signalReading.strength+' '+signalReading.heading:shadow?'SIG SHADOW':'SIG LISTENING'}}else if(nightSearch&&signalReadout){signalReadout.hidden=aboard;signalReadout.textContent=aboard?'':'SIGNAL LOCKED'}
 if(nightSearch&&midnight.phase==='search'&&!located&&!aboard&&Math.hypot(x-target.x,z-target.z)<75&&y-gy>3&&y-gy<=70){craft.updateMatrixWorld(true);searchlight.getWorldPosition(lightWorld);searchlight.target.getWorldPosition(lightAim);lightAim.sub(lightWorld).normalize();survivorRay.set(target.x,gy+1,target.z).sub(lightWorld);const beamRange=survivorRay.length();let clearBeam=true;for(let n=1;n<12;n++){const t=n/12,px=lightWorld.x+(target.x-lightWorld.x)*t,pz=lightWorld.z+(target.z-lightWorld.z)*t;if(height(px,pz)>lightWorld.y+(gy+1-lightWorld.y)*t){clearBeam=false;break;}}if(clearBeam&&beamRange>0&&beamRange<=100&&survivorRay.normalize().dot(lightAim)>=Math.cos(searchlight.angle)){located=true;payload.visible=true;beacon.visible=true;msg((midnight.picked===0?'Critical patient':'Walking survivor')+' located. Hold a steady hover and use Winch.');updateMap();}}
 const hc=Math.cos(craft.rotation.y),hs=Math.sin(craft.rotation.y);
 if(cableDeploy){
  rope.visible=winchHook.visible=true;
  cableDeploy=Math.min(1.1,cableDeploy+dt);craft.updateMatrixWorld(true);anchor.copy(hoistMount);craft.localToWorld(anchor);const cableLength=Math.min(25,Math.max(1,y-(maydayMission?Math.max(0,gy):floodMission?padSurface(x,z):height(x,z))-1))*T.MathUtils.smoothstep(cableDeploy,0,1.1);hook.copy(anchor);hook.y-=cableLength;winchHook.position.copy(hook);cableDelta.subVectors(hook,anchor);rope.position.copy(anchor).addScaledVector(cableDelta,.5);rope.scale.y=Math.max(.001,cableDelta.length());if(cableDelta.lengthSq()>1e-8)rope.quaternion.setFromUnitVectors(upAxis,cableDelta.normalize());
  if(cableDeploy>=1.1){cableDeploy=0;cableDown=true;winch.textContent='Retract';msg(timber?'Cargo hook ready. Hover 10–52 ft above the crate.':shoalMission?'Winch ready. Hover within '+pickupRadius+' m of the '+(shoalStage===0?'supply crate at the harbor dock':'keeper beside the tower')+', 10–52 ft above, and hold steady.':'Winch is down and will stay down. Hover within '+pickupRadius+' m of the survivor, at a safe height, to hoist.');}
 }
 if(cableDown&&!hoist){
  rope.visible=winchHook.visible=true;
  craft.updateMatrixWorld(true);anchor.copy(hoistMount);craft.localToWorld(anchor);const cableLength=Math.min(25,Math.max(1,y-(maydayMission?Math.max(0,gy):floodMission?padSurface(x,z):height(x,z))-1));hook.copy(anchor);hook.y-=cableLength;winchHook.position.copy(hook);winchHook.visible=true;cableDelta.subVectors(hook,anchor);rope.position.copy(anchor).addScaledVector(cableDelta,.5);rope.scale.y=Math.max(.001,cableDelta.length());if(cableDelta.lengthSq()>1e-8)rope.quaternion.setFromUnitVectors(upAxis,cableDelta.normalize());
  const pickupPoint=nightSearch&&!located?searchZone():target,distToPerson=Math.hypot(x-pickupPoint.x,z-pickupPoint.z),abovePerson=y-gy,stageAllowsPickup=crewMission?(crewOps.crewCanPickup(crew,x,z)||crewOps.crewCanOptional(crew,x,z)):medevacMission?medevacCanPickup(medevac):thinAirMission?thinAirPickup(thinAir,y-padTop)&&!grounded:rescueMission?rescue.phase==='pickup':!whiteout||missionStage===1||missionStage===3,tooHigh=abovePerson>(thinAirMission&&thinAir.phase==='upper'?8:id===4?12:16),tooLow=abovePerson<(thinAirMission&&thinAir.phase==='upper'?4:3),steady=(maydayMission?Math.hypot(vx-(maydayPose(rescue.selected,clock+.1,variation.boatSpeedMultiplier).x-target.x)*10,vz-(maydayPose(rescue.selected,clock+.1,variation.boatSpeedMultiplier).z-target.z)*10):Math.hypot(vx,vz))<=2.5&&Math.abs(vy)<=2;
  if(stageAllowsPickup&&(!nightSearch||located&&midnight.phase==='search'&&midnight.onboard<midnight.capacity)&&distToPerson<=(id===0&&stopIndex===0?pickupRadius*1.65:pickupRadius)&&!tooHigh&&!tooLow&&steady&&(carried+1)*loadKg<=air[2]&&(!groupRescue||rescue.onboard<rescue.capacity)){hoist=hoistDuration;pickupStart.copy(payload.position);if(rescueMission)rescueHoistOffset.copy(pickupStart).sub(anchor);msg(rescueMission?'Dispatch: Survivor attached. Winch retracting. Maintain clearance until survivor aboard.':timber?'Crate attached. Hold position while it lifts.':shoalMission?'Dispatch: '+(shoalStage===0?'Crate attached':'Keeper attached')+'. Winch retracting. Hold position.':'Pickup zone reached. Survivor secured; winch retracting.');}
 }
 if(hoist){rope.visible=winchHook.visible=true;hoist=rescueMission?advanceRescueHoist(hoist,dt):Math.max(0,hoist-dt);const t=T.MathUtils.smoothstep(1-hoist/hoistDuration,0,1);craft.updateMatrixWorld(true);anchor.copy(hoistMount);craft.localToWorld(anchor);
  if(rescueMission){const px=anchor.x+rescueHoistOffset.x*(1-t),pz=anchor.z+rescueHoistOffset.z*(1-t);payload.position.set(px,Math.max(floodMission?padSurface(px,pz):height(px,pz),anchor.y+T.MathUtils.lerp(rescueHoistOffset.y,-harnessHeight-.15,t)),pz);}
  else payload.position.set(T.MathUtils.lerp(pickupStart.x,anchor.x,t),T.MathUtils.lerp(pickupStart.y,Math.max(pickupStart.y,anchor.y-harnessHeight-(timber?3:.15)),t),T.MathUtils.lerp(pickupStart.z,anchor.z,t));
  hook.copy(payload.position);hook.y+=harnessHeight;winchHook.position.copy(hook);winchHook.visible=true;cableDelta.subVectors(hook,anchor);rope.position.copy(anchor).addScaledVector(cableDelta,.5);rope.scale.y=Math.max(.001,cableDelta.length());if(cableDelta.lengthSq()>1e-8)rope.quaternion.setFromUnitVectors(upAxis,cableDelta.normalize());
  if(!hoist)completeWinchPickup();
 }
 if(pendingCharge){
  pendingCharge.age+=dt;pendingCharge.spin+=dt*7;const done=Math.min(1,pendingCharge.age/pendingCharge.duration),r=pendingCharge.result;
  pendingCharge.mesh.position.set(T.MathUtils.lerp(pendingCharge.startX,r.impactX,done),T.MathUtils.lerp(pendingCharge.startY,height(r.impactX,r.impactZ)+.2,done*done),T.MathUtils.lerp(pendingCharge.startZ,r.impactZ,done));
  pendingCharge.mesh.rotation.x=pendingCharge.spin;pendingCharge.mesh.rotation.z=pendingCharge.spin*.6;
  if(done>=1){const c=pendingCharge;pendingCharge=null;scene.remove(c.mesh);
   if(c.result.hit){avalancheStage++;refreshAvalancheRings();avalancheSlide(c.target);if(avalancheStage>=avalancheContract.slopes.length){winch.textContent='Land at base';beacon.position.set(0,baseY+.3,0);beacon.visible=true;msg('Dispatch: All four slopes released. Return to base and land.');noticeUntil=clock+7;}else{const next=avalancheContract.slopes[avalancheStage];beacon.position.set(next.x,height(next.x,next.z)+.2,next.z);beacon.visible=true;winch.textContent='Drop charge';msg('Dispatch: Slope '+avalancheStage+' released. Next drop point marked.');noticeUntil=clock+5.5;}}
   else{winch.textContent='Drop charge';msg((c.result.reason==='too-low'?'Released below 50 ft':c.result.reason==='too-high'?'Released above 90 ft':'Charge landed outside the drop zone')+'. '+chargesLeft+' charges left for '+(avalancheContract.slopes.length-avalancheStage)+' slopes.');if(!avalancheContract.canClearRemaining(chargesLeft,avalancheContract.slopes.length-avalancheStage)){finish(false,'Out of charges with slopes still loaded. The highway stays closed.');return}}
   updateMap();
  }
 }
 if(timber&&aboard){
  craft.updateMatrixWorld(true);anchor.copy(hoistMount);craft.localToWorld(anchor);
  crateLine=T.MathUtils.clamp(crateLine+(loweringCrate?3:-4)*dt,3,26);
  const floor=height(anchor.x,anchor.z);
  payload.visible=rope.visible=winchHook.visible=true;
  payload.position.set(anchor.x,Math.max(floor,anchor.y-crateLine-harnessHeight),anchor.z);
  hook.copy(payload.position);hook.y+=harnessHeight;winchHook.position.copy(hook);
  cableDelta.subVectors(hook,anchor);rope.position.copy(anchor).addScaledVector(cableDelta,.5);
  rope.scale.y=Math.max(.001,cableDelta.length());if(cableDelta.lengthSq()>.001)rope.quaternion.setFromUnitVectors(upAxis,cableDelta.normalize());
  if(loweringCrate&&Math.hypot(anchor.x-camp.x,anchor.z-camp.z)<=9&&payload.position.y<=floor+.05&&Math.hypot(vx,vz)<3)unloadTimber();
 }
 if(shoalMission&&aboard&&shoalStage===1){
  craft.updateMatrixWorld(true);anchor.copy(hoistMount);craft.localToWorld(anchor);
  crateLine=T.MathUtils.clamp(crateLine+(loweringCrate?3:-4)*dt,3,26);
  const floor=7.6;
  payload.visible=rope.visible=winchHook.visible=true;
  payload.position.set(anchor.x,Math.max(floor,anchor.y-crateLine-harnessHeight),anchor.z);
  hook.copy(payload.position);hook.y+=harnessHeight;winchHook.position.copy(hook);
  cableDelta.subVectors(hook,anchor);rope.position.copy(anchor).addScaledVector(cableDelta,.5);
  rope.scale.y=Math.max(.001,cableDelta.length());if(cableDelta.lengthSq()>.001)rope.quaternion.setFromUnitVectors(upAxis,cableDelta.normalize());
  const yardDist=Math.hypot(anchor.x-shoalContract.yard.x,anchor.z-shoalContract.yard.z);
  if(loweringCrate&&yardDist>shoalContract.yard.radius+2){loweringCrate=false;winch.textContent='Lower crate';msg('Crate lowering paused. Hold over the marked yard.');}
  else if(loweringCrate&&yardDist<=shoalContract.yard.radius&&payload.position.y<=floor+.06&&Math.hypot(vx,vz)<3)shoalCrateDelivered();
 }
 if(truckMission&&!aboard&&!recoveringAircraft){
   if(grounded){emptyLength=0;emptyGoal=null;stopCable();}craft.updateMatrixWorld(true);anchor.copy(hoistMount);craft.localToWorld(anchor);
   if(cableCommand&&!grounded){emptyGoal=null;emptyLength=T.MathUtils.clamp(emptyLength+Math.sign(cableCommand)*equipment.reelRate*dt,0,30)}
   else if(emptyGoal!==null&&!grounded){const delta=emptyGoal-emptyLength;emptyLength+=Math.sign(delta)*Math.min(Math.abs(delta),4*dt);if(Math.abs(emptyLength-emptyGoal)<.001){emptyLength=emptyGoal;emptyGoal=null}}
   const out=emptyLength>.001;rope.visible=winchHook.visible=out;cablePanel.hidden=!out;overloadSeconds=0;
   if(out){emptySwing=stepSling(emptySwing,emptyLength,dt,vx-previousVx,vz-previousVz,1.8,.48);hook.copy(anchor);hook.x+=emptySwing.x;hook.z+=emptySwing.z;hook.y=Math.min(anchor.y,Math.max(supportSurface(hook.x,hook.z)+.18,anchor.y-Math.sqrt(Math.max(0,emptyLength*emptyLength-emptySwing.x*emptySwing.x-emptySwing.z*emptySwing.z))));winchHook.position.copy(hook);cableDelta.subVectors(hook,anchor);rope.position.copy(anchor).addScaledVector(cableDelta,.5);rope.scale.y=Math.max(.001,cableDelta.length());if(cableDelta.lengthSq()>1e-8)rope.quaternion.setFromUnitVectors(upAxis,cableDelta.normalize());}
   if(!out)emptySwing={x:0,z:0,vx:0,vz:0};emergency.hidden=true;emergencyUntil=0;
   cableDisplay.textContent=Math.round(emptyLength/.3048)+' ft / 98 ft';clearanceText.textContent=out?'Hook clearance '+Math.max(0,Math.round((hook.y-supportSurface(hook.x,hook.z))/.3048))+' ft':'Hook stowed';stressBar.value=0;stressText.textContent='0% · No load';stressText.style.color='#b7f0c5';
   const phase=currentAirliftPhase();const pickup=out&&!phase.returning?pickupCheck():null;winch.textContent=pickup?.ready?'Attach now':phase.action;
   manualWinch.hidden=false;manualWinch.textContent=emptyGoal===0?'Lower hook':out||emptyGoal!==null?'Stow hook':'Lower hook';
   manualWinch.setAttribute('aria-label',emptyGoal===0||!out&&emptyGoal===null?'Lower empty hook':'Stow empty hook');
  }
  if(aboard&&truckMission){
  manualWinch.hidden=true;emergency.hidden=false;if(emergencyUntil<=clock)emergency.textContent='Emergency release';
 craft.updateMatrixWorld(true);anchor.copy(hoistMount);craft.localToWorld(anchor);
 cablePanel.hidden=false;const oldCable=slingLength;const loadX=anchor.x+slingX,loadZ=anchor.z+slingZ;const floorUnderLoad=supportSurface(loadX,loadZ);slingLength=adjustCable(slingLength,cableCommand,dt,anchor.y,floorUnderLoad,harnessHeight,Math.hypot(slingX,slingZ),equipment.reelRate);cableRate=dt>0?(slingLength-oldCable)/dt:0;cableDisplay.textContent=Math.round(slingLength/.3048)+' ft / 98 ft';
 if(slingLifted && dt>0){
  const next=loadedSling({x:slingX,z:slingZ,vx:swingVx,vz:swingVz},slingLength,dt,vx-previousVx,vz-previousVz,difficulty.damping,.85,(vy-previousVy)/Math.max(.016,dt),cableRate);slingX=next.x;slingZ=next.z;swingVx=next.vx;swingVz=next.vz;
 }
 const lx=anchor.x+slingX,lz=anchor.z+slingZ,vertical=Math.sqrt(Math.max(0,slingLength*slingLength-slingX*slingX-slingZ*slingZ)),ly=anchor.y-vertical-harnessHeight;
 const loadFloor=supportSurface(lx,lz);
 const loadAirSpeed=Math.hypot(vx,vz),loadSwingSpeed=Math.hypot(swingVx,swingVz),loadVerticalSpeed=vy+relativeVerticalSpeed({x:slingX,z:slingZ,vx:swingVx,vz:swingVz},slingLength,cableRate);
 pumpGap=ly-loadFloor;pumpAirSpeed=loadAirSpeed;pumpVerticalSpeed=loadVerticalSpeed;
 const contact=smokeLine?smokeContract.pumpContact({gap:pumpGap,airSpeed:loadAirSpeed,swingSpeed:loadSwingSpeed,verticalSpeed:loadVerticalSpeed,dt,previous:contactTime,lifted:slingLifted}):loadContact({rawY:ly,surfaceY:loadFloor,airSpeed:loadAirSpeed,swingSpeed:loadSwingSpeed,verticalSpeed:loadVerticalSpeed,dt,previous:contactTime,lifted:slingLifted});
 contactTime=contact.time;loadSupported=contact.supported;loadClearance=contact.clearance;contactSurface=loadFloor;
 clearanceText.textContent=(loadSupported?'Load supported · ':'Clearance ')+Math.round(loadClearance/.3048)+' ft';
 if(ly>loadFloor+.35)slingLifted=true;
 const suspended=slingLifted&&ly>loadFloor+.1;
 const swingState={x:slingX,z:slingZ,vx:swingVx,vz:swingVz},stress={lift:suspended?100*loadKg*loadTension(swingState,slingLength,(vx-previousVx)/Math.max(.016,dt),(vz-previousVz)/Math.max(.016,dt),(vy-previousVy)/Math.max(.016,dt),cableRate)/(rigRating(loadKg,air[2])*equipment.cableMultiplier):0,angle:Math.asin(Math.min(1,Math.hypot(slingX,slingZ)/Math.max(.8,slingLength)))*180/Math.PI};
 recorderTension=suspended?stress.lift:0;recorderSwing=stress.angle;
 const overload=overloadStep(overloadSeconds,stress.lift,dt,suspended);overloadSeconds=overload.seconds;
 stressSmooth+=(stress.lift-stressSmooth)*(1-Math.exp(-dt*6));const shown=Math.round(Math.max(stressSmooth,stress.lift));
 stressBar.value=Math.min(100,shown);stressText.textContent=shown+'% · '+Math.round(stress.angle)+'°';stressText.style.color=shown>=90?'#ff8a85':shown>=70?'#ffdc83':'#b7f0c5';
 if(overload.broken){payload.position.set(lx,Math.max(loadFloor,ly),lz);beginCargoDrop('Sling cable snapped from excessive tension',vx+swingVx,vz+swingVz,vy+relativeVerticalSpeed({x:slingX,z:slingZ,vx:swingVx,vz:swingVz},slingLength,cableRate));return;}
 if(stress.lift>100&&clock-lastCriticalWarning>3){lastCriticalWarning=clock;msg('Dispatch: cable overload. Ease controls immediately.');}
 else if(shown>=90&&clock-lastStressWarning>15){lastStressWarning=clock;msg('Dispatch: high cable tension. Ease the controls.');}
 if(offshore){const ready=platformRelease(loadSupported,lx,lz,loadFloor);if(ready&&!releaseReady)msg('Dispatch: equipment supported. Clear to release.');releaseReady=ready;if(slingLifted&&(ly<loadFloor-.7||loadFloor===0&&ly<.2)){finish(false,'Equipment struck the sea or platform. Climb for clearance.');return;}}
 else if(roofMission){
 if(gridMission&&slingLifted&&gridContract.towerStrike(lx,ly,lz,1.4)&&loadFloor<10){finish(false,'Suspended equipment struck a tower. Climb before approaching.');return}
 const ready=rooftopRelease(roofState,{loadSupported,x:lx,z:lz,surfaceY:loadFloor}).ok;
  if(ready&&!releaseReady)msg('Dispatch: load supported. Clear to release.');releaseReady=ready;
  if(slingLifted&&(ly<loadFloor-.7||ly<loadFloor-.15&&Math.hypot(vx,vz)>2||blocks.some(b=>!b.roof&&Math.abs(lx-b.x)<4.5&&Math.abs(lz-b.z)<4.5&&ly<b.h))){finish(false,'HVAC load struck an obstacle. Climb for clearance.');return;}
 }else if(industrial){const p=objective(),error=Math.hypot(lx-p.x,lz-p.z),swing=Math.asin(Math.min(1,Math.hypot(slingX,slingZ)/Math.max(1,slingLength)))*180/Math.PI;if(slingLifted)maxSwing=Math.max(maxSwing,swing);const near=error<=difficulty.placement,slow=Math.hypot(vx,vz)<1.6&&Math.hypot(swingVx,swingVz)<1.2&&Math.abs(vy)<1.3;const ready=releaseDecision({loadSupported,x:lx,z:lz,zones:[{x:p.x,z:p.z,radius:difficulty.placement,id:'objective'}]}).ok;if(ready&&!releaseReady)msg('Dispatch: load supported. Clear to release.');releaseReady=ready;if(error<75&&!approachCalled){approachCalled=true;msg('Dispatch: delivery platform ahead. Reduce speed and lower gently.')}if(swing>22&&clock-lastSwingWarning>12){lastSwingWarning=clock;msg('Dispatch: easy on the controls. Load swing increasing.')}if(slingLifted&&((ly<loadFloor-.7&&!near)||(!near&&ly<loadFloor-.15&&Math.hypot(vx,vz)>2)||blocks.some(b=>Math.abs(lx-b.x)<4.5&&Math.abs(lz-b.z)<4.5&&ly<b.h))){finish(false,'Sling load struck terrain or an obstacle. Climb for clearance.');return}}else if(smokeLine){const ready=smokeContract.pumpRelease({loadSupported,x:lx,z:lz,clearance:Math.max(0,pumpGap)}).ok;if(ready&&!releaseReady)msg('Dispatch: pump supported in the clearing. Clear to release.');releaseReady=ready;if(slingLifted&&((ly<loadFloor-.15&&Math.hypot(lx-smokeContract.drop.x,lz-smokeContract.drop.z)>smokeContract.drop.radius)||blocks.some(b=>Math.abs(lx-b.x)<4.5&&Math.abs(lz-b.z)<4.5&&ly<b.h))){finish(false,'Sling load struck terrain or an obstacle. Climb for clearance.');return}}else if(slingLifted&&Math.hypot(x,z)>10&&((Math.hypot(lx-depot.x,lz-depot.z)>6*rules.tolerance&&ly<loadFloor-.15)||blocks.some(b=>Math.abs(lx-b.x)<4.5&&Math.abs(lz-b.z)<4.5&&ly<b.h))){finish(false,'Sling load struck an obstacle. Climb for clearance.');return}
 payload.position.set(lx,Math.max(loadFloor,ly),lz);if(industrial||roofMission||offshore||smokeLine)winch.textContent=releaseReady?'Release now':currentAirliftPhase().action;
 hook.copy(payload.position);hook.y+=harnessHeight;
 const tiltWeight=suspended?Math.min(1,loadClearance/Math.max(.5,harnessHeight)):0;
 const tiltAxis=new T.Vector3(-slingX*tiltWeight,Math.max(.8,vertical),-slingZ*tiltWeight).normalize();
 payload.quaternion.setFromUnitVectors(upAxis,tiltAxis);payload.position.copy(hook).addScaledVector(tiltAxis,-harnessHeight);
 winchHook.position.copy(hook);winchHook.visible=true;cableDelta.subVectors(hook,anchor);rope.position.copy(anchor).addScaledVector(cableDelta,.5);rope.scale.y=Math.max(.001,cableDelta.length());if(cableDelta.lengthSq()>1e-8)rope.quaternion.setFromUnitVectors(upAxis,cableDelta.normalize());
 }rotors.forEach((r,j)=>r.rotation.y+=dt*23*(s.craft===3&&j===1?-1:1));if(ravenTailRotor)ravenTailRotor.rotation.y+=dt*95;beaconTop.rotation.y+=dt;beaconTop.position.y=5.5+Math.sin(clock*2)*.5;updateShadow(touchdownFloor);updateCargoShadow();
 const lineOut=rope.visible;
 if(truckMission&&!recoveringAircraft)updateCargoGuidance(lineOut);
 if(avalancheMission){const active=viewIndex===1;dropView.textContent=active?'Back to flight':'Drop view';dropView.setAttribute('aria-pressed',String(active));}
 const hookAvailable=canUseHookCamera();hookShortcut.hidden=!hookAvailable;
 const restoredView=restoreFlightView(viewIndex,previousView,hookIndex,hookAvailable);if(restoredView!==viewIndex){viewIndex=restoredView;resetView()}
 const hookSelected=viewIndex===hookIndex;
 if(hookShortcut.getAttribute('aria-pressed')!==String(hookSelected)){
  hookShortcut.setAttribute('aria-pressed',String(hookSelected));hookShortcut.textContent=hookSelected?'Back to flight':'Hook view';hookShortcut.setAttribute('aria-label',hookSelected?'Return to previous flight view':'Switch to hook view');
 }
 const groundSpeed=Math.round(Math.hypot(vx,vz)*2.2369362920544);const inCockpit=views[viewIndex][0]==='Cockpit';
 if(thinAirMission&&views[viewIndex][0]==='Mountain overview'){camera.position.set(0,790,1150);camera.up.set(0,1,0);camera.lookAt(thinAirPeak.x,thinAirRoute.summit*.44,thinAirPeak.z);}
 else if(inCockpit){const nose=s.craft===4?-4.65:s.craft===3?-4.6:s.craft===2?-2.55:s.craft===1?-1.85:(s.craft===5||s.craft===6||s.craft===7)?-2.50:-2.4;craft.updateMatrixWorld(true);pilotEye.set(0,.57,nose);craft.localToWorld(pilotEye);pilotAim.set(Math.sin(orbitYaw)*-35,.57+orbitPitch*22,nose-35*Math.cos(orbitYaw));craft.localToWorld(pilotAim);camera.position.copy(pilotEye);camera.up.set(Math.sin(craft.rotation.z),Math.cos(craft.rotation.z),0);camera.lookAt(pilotAim);cockpit.querySelector('#cockpitSpeed').textContent='GS '+groundSpeed+' mph';cockpit.querySelector('#cockpitAlt').textContent='ALT '+Math.max(0,Math.round((y-touchdownFloor-1.36)/.3048))+' ft';cockpit.querySelector('#cockpitHeading').textContent='HDG '+String(Math.round((-craft.rotation.y*180/Math.PI+360)%360+360)%360).padStart(3,'0')+'°';cockpit.querySelector('#cockpitFuel').textContent='FUEL '+(Math.ceil(fuel/3.785411784*10)/10).toFixed(1)+' gal';}
 else{const hookView=views[viewIndex][0]==='Hook';const rawFocus=winchHook.visible?winchHook.position:rope.visible?hook:craft.position;if(hookView){if(cameraFresh)hookFocus.copy(rawFocus);else hookFocus.lerp(rawFocus,1-Math.exp(-dt*9));}const focus=hookView?hookFocus:craft.position;const [,cx,cy,cz]=views[viewIndex],radius=Math.hypot(cx,cy,cz)*zoom,azimuth=Math.atan2(cx,cz)+craft.rotation.y+orbitYaw,elevation=T.MathUtils.clamp(Math.atan2(cy,Math.hypot(cx,cz))+orbitPitch,.08,1.54),horizontal=radius*Math.cos(elevation);
 cameraOffset.set(Math.sin(azimuth)*horizontal,radius*Math.sin(elevation),Math.cos(azimuth)*horizontal).add(focus);
 if(cameraFresh)camera.position.copy(cameraOffset);else camera.position.lerp(cameraOffset,1-Math.exp(-dt*11));camera.position.y=Math.max(camera.position.y,height(camera.position.x,camera.position.z)+.6);
 cameraAim.set(x,industrial&&views[viewIndex][0]==='Cargo'&&aboard?(y+payload.position.y)*.5:y+.65,z);if(hookView)cameraAim.copy(focus);camera.up.set(0,1,0);camera.lookAt(cameraAim)}cameraFresh=false;
 if(rain){rain.position.set(x,y-10,z);let p=rain.geometry.attributes.position;for(let i=0;i<p.count;i++){p.array[i*3]+=Math.cos(windAngle)*gust*dt*2;p.array[i*3+2]+=Math.sin(windAngle)*gust*dt*2;if(p.array[i*3]>40)p.array[i*3]-=80;if(p.array[i*3]<-40)p.array[i*3]+=80;if(p.array[i*3+2]>40)p.array[i*3+2]-=80;if(p.array[i*3+2]<-40)p.array[i*3+2]+=80;p.array[i*3+1]-=dt*(weather==='Snow'?2:15);if(p.array[i*3+1]<0)p.array[i*3+1]+=45}p.needsUpdate=true}
 if(quality.detail){clouds.children.forEach(o=>{o.position.x+=Math.cos(windAngle)*dt*(1+wind);o.position.z+=Math.sin(windAngle)*dt*(1+wind);if(o.position.x>560)o.position.x-=1120;if(o.position.x<-560)o.position.x+=1120;if(o.position.z>560)o.position.z-=1120;if(o.position.z<-560)o.position.z+=1120});if(waterTex){waterTex.offset.x=(clock*.009)%1;waterTex.offset.y=(clock*.016)%1}waveMarks.forEach((o,j)=>{o.scale.y=.02+Math.sin(clock*1.8+j)*.007;o.position.y=-.035+Math.sin(clock*1.5+j)*.015});strobe.visible=clock%1.25<.18;lightning.intensity=weather==='Storm'&&clock%13>12.65&&clock%13<12.79?34000:0}else lightning.intensity=0;
 if(boatMission){wake.visible=quality.detail>=1;wake.position.set(boat.position.x,.025,boat.position.z);wake.rotation.y=boat.rotation.y;wake.children.forEach((o,j)=>{o.scale.setScalar(1+.08*Math.sin(clock*3+j))})}
 wash.visible=quality.detail>=1&&!grounded&&y-touchdownFloor<16;wash.position.set(x,(height(x,z)<0?0:touchdownFloor)+.09,z);washMat.opacity=.23*Math.max(0,1-(y-touchdownFloor)/16);wash.children.forEach((o,j)=>{o.scale.setScalar(1.7+((clock*2.2+j*2)%6))});
 if((crewMission||fireMission)){fireVisuals.forEach((v,i)=>{const z=fire.zones[i],site=fireZones[i];v.smokeGroup.visible=quality.detail>=1&&z.heat>0;v.smokeGroup.children.forEach(p=>{const age=(p.userData.phase+clock*.12)%1;p.position.set(site.x+p.userData.x+Math.cos(windAngle)*age*wind*8,height(site.x,site.z)+2+age*24,site.z+p.userData.z+Math.sin(windAngle)*age*wind*8);p.scale.set(3+age*10,3+age*9,1);p.material.opacity=(1-age)*.6*z.heat;});});}
 if(smokeFlames){smokeFlames.children.forEach((m,j)=>{m.scale.y=1+.18*Math.sin(clock*7+j*1.7);m.scale.x=1+.08*Math.sin(clock*5+j);});}
 if(smokeSmoke){const fg=height(smokeContract.fire.x,smokeContract.fire.z);smokeSmoke.forEach(p=>{const u=p.userData,age=(u.phase+clock*.09)%1;p.position.set(smokeContract.fire.x+u.x+.5*Math.cos(windAngle)*age*22,fg+3+age*36,smokeContract.fire.z+u.z+.5*Math.sin(windAngle)*age*18);p.scale.set(6+age*22,6+age*20,1);p.material.opacity=(1-age)*.55;});}
 for(let j=avalancheSlides.length-1;j>=0;j--){const p=avalancheSlides[j];p.age+=dt;const t=Math.min(1,p.age/p.duration);p.mesh.position.z+=p.vz*dt*(.4+t*.9);p.mesh.position.y=Math.max(height(p.mesh.position.x,p.mesh.position.z)+1,p.mesh.position.y+(p.vy*(1-t)-p.grow)*dt);p.mesh.scale.multiplyScalar(1+dt*.35);p.mesh.material.opacity=.85*(1-t*t);if(p.age>=p.duration){scene.remove(p.mesh);p.mesh.material.dispose();avalancheSlides.splice(j,1);}}
 traffic.visible=quality.detail>=1;for(const m of movingScenery){m.v.position.set(m.lane,region===2?.08*Math.sin(clock*2+m.phase):.04,-400+((clock*(region===2?2.5:5)+m.phase)%530));m.v.rotation.y=Math.PI;if(m.flash)m.flash.visible=(clock*4+m.phase)%2<1}
 if(quality.shadow){sun.target.position.set(x,Math.max(touchdownFloor,y-25),z);const golden=s.timeOfDay==='Golden hour';sun.position.set(x-45,y+(golden?26:70),z+35);sun.target.updateMatrixWorld()}
 
 const nav=crewMission||medevacMission||thinAirMission||rescueMission||nightSearch||fireMission?objective():nightSearch&&!located&&!aboard?searchZone():beacon.position,tx=nav.x-x,tz=nav.z-z,dist=Math.hypot(tx,tz),dir=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(Math.atan2(tx*hc-tz*hs,-(tx*hs+tz*hc))/(Math.PI/4))+8)%8];
 const bearing=(Math.atan2(-Math.cos(windAngle),Math.sin(windAngle))*180/Math.PI+360)%360,windFrom=['N','NE','E','SE','S','SW','W','NW'][Math.round(bearing/45)%8],windArrow=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(bearing/45)+4)%8];
 if(!sinkGauge.isConnected)(field.querySelector('.axis-thrust')||altReadout.parentElement).append(sinkGauge);
 trackReadout.hidden=!s.trackAid||!moving||groundSpeed<2;
 if(!trackReadout.hidden){
  camera.getWorldDirection(viewDirection);
  const angle=Math.atan2(vx,-vz)-Math.atan2(viewDirection.x,-viewDirection.z);
  trackArrow.style.transform='rotate('+angle+'rad)';
  if(clock>=nextTrackUpdate){
  nextTrackUpdate=clock+.25;
  const distance=estimateBrakeDistance(vx,vz,speed,response,suspendedCargo,loadFraction,precisionHover);
  trackDistance.nodeValue='  ~'+Math.round(distance/.3048)+' ft to stop';
  }
 }
 const sink=Math.max(0,-vy);
 sinkGauge.textContent=!grounded&&y-touchdownFloor<26&&sink>.05
  ? (sink>sinkLimit?'FAST ↓ ': '↓ ')+Math.round(sink*60/.3048)+' ft/min' : '';
 sinkGauge.style.color=sink>sinkLimit?'#ff968c':sink>sinkLimit*.75?'#ffd278':'inherit';
 if(thinAirMission)thinMSL.textContent=thinAirElevationFt(Math.max(0,y-padTop)).toLocaleString('en-US')+' ft MSL';speedReadout.textContent=groundSpeed+' mph';altReadout.textContent=Math.max(0,Math.round((y-touchdownFloor-1.36)/.3048))+' ft';fuelReadout.textContent=(Math.ceil(fuel/3.785411784*10)/10).toFixed(1)+' gal';headingReadout.textContent='HDG '+String(Math.round((-craft.rotation.y*180/Math.PI+360)%360+360)%360).padStart(3,'0')+'°';/*better-integrity-tick*/if(typeof flightIntegrity!=='undefined'&&medevacStatus&&!medevacMission){medevacStatus.textContent=integrityLabel(flightIntegrity);medevacStatus.dataset.tone=integrityTone(flightIntegrity);}if(typeof patientCue!=='undefined'&&patientCue){const showPatient=isPatientMission(id)&&!!aboard;patientCue.hidden=!showPatient;if(showPatient){const crit=!!(typeof medevacMission!=='undefined'&&medevacMission&&typeof medevac!=='undefined'&&medevac&&medevac.critical);patientCue.dataset.critical=crit?'true':'false';patientCue.textContent=patientAboardText({count:1,critical:crit});}}if(!runReadout.hidden){const rs=runReadout.querySelector('span'),rv=runReadout.querySelector('strong'),rd=runReadout.querySelector('small');if(goldenHour){const state=clock>=goldenContract.medevacBonusTiers.silverSeconds?'warn':clock>=goldenContract.medevacBonusTiers.goldSeconds?'caution':'ok';runReadout.dataset.state=state;rs.textContent='GOLDEN HOUR · '+(goldenStage===0?'AT SCENE':'TO HOSPITAL');rv.textContent='TIME '+goldenContract.formatClock(clock);rd.textContent=state==='warn'?'Bonus expired':state==='caution'?'Silver bonus window':'Gold bonus window';}else if(shoalMission){runReadout.dataset.state='ok';rs.textContent='SHOAL LIGHT · '+shoalContract.stages[shoalStage];rv.textContent=shoalStage===0?(cableDown?'Hook down':'Collecting crate'):shoalStage===1?(loweringCrate?'Lowering crate':'Crate slung'):shoalStage===2?(cableDown?'Winch down':'Keeper waiting'):'Keeper aboard';rd.textContent=shoalStage===0?'Harbor dock':shoalStage===1?'Lighthouse yard':shoalStage===2?'Keeper at tower door':'Land at base';}else{const remaining=avalancheContract.slopes.length-avalancheStage;runReadout.dataset.state=!pendingCharge&&chargesLeft<=remaining?'caution':'ok';rs.textContent='AVALANCHE';rv.textContent=avalancheStage>=avalancheContract.slopes.length?'ALL SLOPES CLEAR':'SLOPE '+(avalancheStage+1)+' / 4';rd.textContent=avalancheStage>=avalancheContract.slopes.length?'Return to base':chargesLeft+' charges left'+(chargesLeft<=remaining?' · none to spare':'');}}windReadout.textContent='WIND '+windFrom+' '+(Math.round(bearing)%360)+'° '+windArrow+' '+Math.round(gust*7/1.609344)+' mph';
 tip.textContent=noticeUntil>clock?notice:cableMission?(!aboard&&carried<stops.length?cableStops[stopIndex].name+' · '+dir+' '+Math.round(dist/.3048)+' ft · stay below the cable and winch from the side':aboard&&carried<stops.length?'Passenger '+carried+'/'+stops.length+' aboard · '+dir+' '+Math.round(dist/.3048)+' ft · next cabin':'All passengers aboard · '+dir+' '+Math.round(dist/.3048)+' ft · return to base'):whiteout&&missionStage===0?(Math.hypot(x-ridgePass.x,z-ridgePass.z)<36?'Clear '+routePlan.label+' above '+Math.round(routePlan.clearance/.3048)+' ft AGL':dir+' '+routePlan.label+' · '+Math.round(dist/.3048)+' ft'):whiteout&&missionStage===4?'Return to base · '+dir+' '+Math.round(dist/.3048)+' ft':whiteout&&missionStage===2?(dist<12?'Land at the mountain aid station to transfer the patient':dir+' Aid station · '+Math.round(dist/.3048)+' ft · land to transfer'):whiteout&&missionStage===3&&!aboard?(dist<14?'Optional rescue · hold a steady hover and winch, or return to base to stand down':dir+' Optional rescue · '+Math.round(dist/.3048)+' ft · or return to base'):nightSearch&&!located&&!aboard&&!grounded?'Search area '+(stopIndex+1)+'/'+stops.length+' · '+dir+' '+Math.round(dist/.3048)+' ft · sweep low with searchlight':cableDeploy?'Winch lowering · hold position':cableDown?'Winch down · '+Math.round(Math.hypot(x-(nightSearch?searchZone().x:target.x),z-(nightSearch?searchZone().z:target.z)))+' m · hold steady in pickup zone':hoist?'Hoisting '+Math.round(loadKg/.45359237)+' lb · maintain clearance':grounded?(s.thrust?'Slide thrust toward + or hold E to take off':'Hold Lift (+) or E to take off'):aboard?(dist<8?'Slow down and gently descend onto the helipad':dir+' Base helipad · '+Math.round(dist/.3048)+' ft'):fireMission?(waterLoaded?'Fire '+fireActive(fire).length+' active · '+drops+' drops'+' · '+dir+' '+Math.round(dist/.3048)+' ft · Drop water at 26–79 ft':'Lake · '+dir+' '+Math.round(dist/.3048)+' ft · Fill bucket at 10–52 ft'):dist<pickupRadius?(truckMission?'Align the hook with cargo':y-gy>16?'Descend below 52 ft above target':y-gy<3?'Climb above the target':(cargoMission?'Use Cargo (C)':'Use Winch (R)')+' · '+Math.round(loadKg/.45359237)+' lb'):dir+' '+(boatMission?'Moving rescue boat':roofMission?'Rooftop pickup':truckMission?'Utility vehicle':'Pickup beacon')+' · '+Math.round(dist/.3048)+' ft';
 if(fireMission&&noticeUntil<=clock){const score=fireScore(fire),p=objective();tip.textContent=fire.done?'All fires contained · Return to base · '+dir+' '+Math.round(dist/.3048)+' ft':fireActive(fire).length+' active fronts · '+score.forest+'% forest saved · '+score.assets+'/3 sites safe · '+(fireFill?'Filling '+fireFill.toFixed(1)+'s':waterLoaded?Math.round(fireProfile.kg/.45359237)+' lb · '+p.name:'Refill at '+p.name)+' · '+dir+' '+Math.round(dist/.3048)+' ft';}
 if(offshore&&noticeUntil<=clock){const d=objective(),ft=Math.round(Math.hypot(x-d.x,z-d.z)/.3048);tip.textContent=(offshoreStage===0?'Shore equipment · lower hook and attach':offshoreStage===1?releaseReady?'Equipment supported · RELEASE now':'Offshore platform · '+Math.round(loadClearance/.3048)+' ft clearance':'Moving ship · match deck motion and land')+' · '+dir+' '+ft+' ft';}
 else if(roofMission&&noticeUntil<=clock){const d=objective(),distFt=Math.round(Math.hypot(x-d.x,z-d.z)/.3048);tip.textContent=roofState.phase==='return'?'Return to base · '+dir+' '+distFt+' ft · Land safely':roofState.phase==='pickup'?'Unit '+(roofState.index+1)+'/3 · Staging yard · '+dir+' '+distFt+' ft · Align hook · up to 98 ft cable':!slingLifted?(gridMission?'Climb vertically to lift the tower module':'Climb vertically to lift the HVAC unit'):releaseReady?'Load supported · RELEASE now':roofState.marker+' · '+dir+' '+distFt+' ft · '+Math.round(loadClearance/.3048)+' ft clearance';}
 else if(truckMission&&noticeUntil<=clock){const d=objective(),distanceFt=Math.round(Math.hypot(x-d.x,z-d.z)/.3048),swing=Math.round(Math.asin(Math.min(1,Math.hypot(slingX,slingZ)/Math.max(1,slingLength)))*180/Math.PI);tip.textContent=airliftGuidance(currentAirliftPhase(),{distanceFt,dir,aboard,lifted:slingLifted,releaseReady:industrial&&releaseReady,swing,loadLb:Math.round(loadKg/.45359237),grounded})}
 if(truckMission&&!aboard&&!currentAirliftPhase().returning&&emptyLength>.001&&noticeUntil<=clock){const p=pickupCheck();if(p.ready)tip.textContent='HOOK READY · Tap Attach now';else if(Math.hypot(x-payload.position.x,z-payload.position.z)<25)tip.textContent=p.reason+' · Hook offset '+Math.round(p.horizontal/.3048)+' ft';}
 if(smokeLine&&noticeUntil<=clock){const d=objective(),ft=Math.round(Math.hypot(x-d.x,z-d.z)/.3048),pc=pickupCheck();if(smokeStage===1)tip.textContent='Return to base · '+dir+' '+ft+' ft · land to finish';else if(!aboard){if(emptyLength>.001&&emptyGoal!==0)tip.textContent=pc.ready?'HOOK READY · Tap Attach pump (C)':Math.hypot(x-smokeContract.pickup.x,z-smokeContract.pickup.z)<25&&Number.isFinite(pc.horizontal)?pc.reason+' · Hook offset '+Math.round(pc.horizontal/.3048)+' ft':(grounded?'Lift off · ':'')+'Lake camp · '+dir+' '+ft+' ft · '+pc.reason;else tip.textContent=(grounded?'Lift off · ':'')+'Lake camp · '+dir+' '+ft+' ft · lower the hook (R) and align over the pump';}else if(!slingLifted)tip.textContent='Climb vertically to lift the pump';else tip.textContent=releaseReady?'Pump supported · RELEASE now':Math.hypot(x-smokeContract.drop.x,z-smokeContract.drop.z)<=smokeContract.drop.radius?'Hold steady over the clearing · '+Math.round(loadClearance/.3048)+' ft clearance':'Ridge clearing · '+dir+' '+ft+' ft · '+Math.round(loadClearance/.3048)+' ft clearance';}
 if(shoalMission&&noticeUntil<=clock){const dest=objective(),ft=Math.round(Math.hypot(x-dest.x,z-dest.z)/.3048);if(shoalStage===0)tip.textContent=(cableDown?(Math.hypot(x-target.x,z-target.z)<pickupRadius?'Winch down · hold steady over the crate':'Winch down · hover over the supply crate · '+Math.round(Math.hypot(x-target.x,z-target.z))+' m'):(grounded?'Lift off · ':'')+'Harbor dock · '+dir+' '+ft+' ft · deploy the winch (R)');else if(shoalStage===1)tip.textContent=loweringCrate?'Lowering crate · hold steady over the yard':'Lighthouse yard · '+dir+' '+ft+' ft · '+(Math.hypot(x-shoalContract.yard.x,z-shoalContract.yard.z)<=shoalContract.yard.radius?'tap Lower crate (R) or land inside the ring':'tap Lower crate (R) over the ring');else if(shoalStage===2)tip.textContent=cableDown?'Winch down · hover 10–52 ft above the keeper and hold steady':'Keeper at tower door · '+dir+' '+ft+' ft · deploy the winch (R)';else tip.textContent='Keeper aboard · Return to base · '+dir+' '+ft+' ft · land to finish';}
 if(avalancheMission&&noticeUntil<=clock){const done=avalancheStage>=avalancheContract.slopes.length,slope=avalancheContract.slopes[Math.min(avalancheStage,avalancheContract.slopes.length-1)],ft=Math.round(dist/.3048),aglFt=(y-height(x,z)-1.36)/.3048;if(pendingCharge)tip.textContent='Charge falling · hold your position';else if(done)tip.textContent='All slopes released · return to base · '+dir+' '+ft+' ft · land to finish';else if(Math.hypot(x-slope.x,z-slope.z)<=slope.radius)tip.textContent=aglFt<avalancheContract.avalanchePlan.minAglFt?'Climb '+Math.ceil(avalancheContract.avalanchePlan.minAglFt-aglFt)+' ft to the drop window':aglFt>avalancheContract.avalanchePlan.maxAglFt?'Descend '+Math.ceil(aglFt-avalancheContract.avalanchePlan.maxAglFt)+' ft to the drop window':'Hold steady · tap Drop charge (R) · '+Math.round(aglFt)+' ft AGL';else tip.textContent=(grounded?'Lift off · ':'')+'Slope '+(avalancheStage+1)+'/4 · '+dir+' '+ft+' ft · drop from 50–90 ft';}
 if(goldenHour&&noticeUntil<=clock)tip.textContent=(grounded?'Lift off · ':'')+(goldenStage===0?'Crash scene':'Hospital roof pad')+' · '+dir+' '+Math.round(dist/.3048)+' ft · land inside the 28 ft ring';
 if(multi&&!nightSearch&&!maydayMission&&noticeUntil<=clock)tip.textContent=(collectTogether?'Aboard '+carried: 'Delivered '+delivered)+'/'+stops.length+' · '+tip.textContent;
 if(medevacMission){
  flightIntegrity=Math.max(0,_baseIntegrity-threat.damage);medevacStatus.textContent=integrityLabel(flightIntegrity,!!threatZone);medevacStatus.dataset.tone=integrityTone(flightIntegrity,!!threatZone);
  medevacStatus.dataset.underFire=String(Boolean(threatZone));
  medevacSkip.hidden=medevac.phase!=='optionalC'||!!(hoist||cableDeploy||cableDown);winch.disabled=!medevacCanPickup(medevac)&&!cableDown;
  if(noticeUntil<=clock)tip.textContent=medevac.delivered+' safe · '+medevacGuidance(medevac,{distanceFt:Math.round(dist/.3048),dir})+(medevac.critical?' · '+Math.max(0,Math.ceil(180-medevac.criticalSeconds))+'s bonus':'');
 }
 if(nightSearch&&noticeUntil<=clock){const ft=Math.round(dist/.3048);tip.textContent=midnight.delivered+'/2 safe · '+midnight.onboard+'/'+midnight.capacity+' aboard · '+(midnight.phase==='search'?(located?'Survivor located · hover and winch':'Search area '+(midnight.picked+1)+'/2 · '+(y-gy>70?'Descend below 230 ft above search terrain':'Sweep at 80–220 ft · look for orange flashes') ):midnight.phase==='transfer'?'Land at '+(midnight.critical?'hospital H':'headquarters'):'Return to headquarters')+' · '+dir+' '+ft+' ft'+(midnight.critical?' · Medical quality '+Math.round(Math.max(0,1-midnight.rough/10)*100)+'%':'');}
 if(timber&&noticeUntil<=clock&&!hoist&&!cableDeploy&&!cableDown){
  const place=delivered===2?'Base':aboard?'Ranger hut':delivered?'Upstream cache':'Trail depot';
  tip.textContent=aboard&&dist<10?(loweringCrate?'Lowering crate · hold steady over the circle':'Tap Lower crate over the yellow circle, or land to unload'):delivered===2&&dist<8?'Land at base to finish':!aboard&&delivered<2&&dist<pickupRadius?'Hover 10–52 ft above the crate and tap Cargo':dir+' '+place+' · '+Math.round(dist/.3048)+' ft';
 }
 if(recoveryMission&&noticeUntil<=clock&&!hoist&&!cableDeploy&&!cableDown){tip.textContent=aboard?'Crew aboard · '+dir+' '+Math.round(dist/.3048)+' ft · return to home base':dir+' Stranded crew · '+Math.round(dist/.3048)+' ft · hover 10–52 ft above crew and use Winch';}
 if(rescueMission&&noticeUntil<=clock){
  const ft=Math.round(dist/.3048),p=rescuePatient(rescue);
  tip.textContent=rescue.phase==='search'?'Search '+(rescue.delivered+1)+'/3 · '+dir+' '+ft+' ft · Fly 26–131 ft above the area, below 18 mph'+(rescue.scan>0?' · scanning '+Math.round(rescue.scan/2*100)+'%':''):rescue.phase==='pickup'?(hoist?'Survivor attached · boarding in '+Math.ceil(hoist)+'s · maintain clearance':p.name+' · '+dir+' '+ft+' ft · hover 10–'+(cliffMission?'39':'52')+' ft '+(floodMission?'above roof ':'')+'and use Winch'):rescue.phase==='medical'?(groupRescue?'Evacuation · '+dir+' '+ft+' ft · land at '+floodDestinationLabel(rescue):'Medical evacuation · '+dir+' '+ft+' ft · land on hospital H'):'All patients safe · '+dir+' '+ft+' ft · land at base';
  if(broadSearch()){
   const inside=dist<=searchArea().radius,range=Math.hypot(x-p.x,z-p.z);
   tip.textContent=inside&&nightRescueMission?'Sweep area · Look for '+(p.cue==='flare'?'red flares':'white flashes')+' · Aim searchlight · 26–131 ft / below 18 mph'+(rescue.scan>0?' · confirming '+Math.round(rescue.scan/1.5*100)+'%':''):inside?'Sweep search area · '+ridgeRescue.rescueSignal(range)+' · Fly 26–131 ft above search terrain, below 18 mph'+(rescue.scan>0?' · confirming '+Math.round(rescue.scan/2*100)+'%':''):'Last known location · '+dir+' '+ft+' ft · Enter amber search zone';
  }
  if(cliffMission)tip.textContent=rescue.delivered+'/'+rescueTotal+' safe · '+rescue.onboard+'/'+rescue.capacity+' aboard · '+(rescue.phase==='pickup'?'Selected: '+rescuePatient(rescue).name+' · ':'')+tip.textContent;
 if(maydayMission)tip.textContent=rescue.delivered+'/5 safe · '+rescue.onboard+'/'+rescue.capacity+' aboard · '+(4-rescue.boatPicked)+' boat / '+Number(!rescue.raftPicked)+' raft waiting · '+tip.textContent;
 const bonusTime=maydayMission?300:cliffMission||floodMission?240:180;if(!nightRescueMission&&(cliffMission||maydayMission?rescue.criticalTime===null:rescue.delivered===0)&&clock<bonusTime)tip.textContent+=' · Critical bonus '+Math.ceil(bonusTime-clock)+'s';if(floodMission){tip.textContent=rescue.delivered+'/'+rescueTotal+' safe · '+rescue.onboard+'/'+rescue.capacity+' aboard · '+rescue.criticalOnboard+'/'+rescue.stretchers+' critical · '+(rescue.criticalOnboard?'Medical quality '+Math.round(Math.max(0,1-rescue.rough/10)*100)+'% · ':'')+(rescue.phase==='pickup'&&!hoist?(floodNextCritical(rescue)?'CRITICAL next · ':'Walking survivor next · ')+floodRemaining(rescue,floodSiteIndex(rescue))+' waiting · ':'')+tip.textContent+' · Water '+(floodY/.3048).toFixed(1)+' ft';}
 }
 if(thinAirMission&&noticeUntil<=clock){const h=thinAirElevationFt(y-padTop),ft=Math.round(dist/.3048);tip.textContent=thinAirTerrainWarning?'TERRAIN AHEAD · turn toward open valley':hoist?'Winching climber · hold steady':thinAir.phase==='supplies'?'1/2 SAFE · Supplies aboard · '+dir+' '+(thinGuide.primary==='camp'?'High camp':'Upper climber')+' '+ft+' ft'+(thinGuide.revealed&&thinGuide.showBoth?(' · '+(()=>{const p=thinGuide.primary==='camp'?thinAirSites.upper:thinAirSites.camp,dx=p.x-x,dz=p.z-z;return ['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(Math.atan2(dx*hc-dz*hs,-(dx*hs+dz*hc))/(Math.PI/4))+8)%8]+' '+(p===thinAirSites.camp?'High camp':'Upper climber')+' '+Math.round(Math.hypot(dx,dz)/.3048)+' ft';})()):'')+' · '+h.toLocaleString('en-US')+' ft MSL':thinAir.phase==='upper'?'1/2 SAFE · Upper ledge '+dir+' '+ft+' ft · land nearby or winch · now '+h.toLocaleString('en-US')+' ft MSL':aboard?thinAir.safe+'/2 SAFE · '+dir+' Base '+ft+' ft · descend through valley':'Lower climber '+dir+' '+ft+' ft · land nearby or hover 10–52 ft to winch';}
 if(noticeUntil<=clock&&groundRescueStage()&&!grounded&&!cableDown&&!cableDeploy&&Math.hypot(x-target.x,z-target.z)<40)tip.textContent+=' · Land nearby on clear ground or winch';
 if(personWinch){
  const show=Boolean(cableDown||cableDeploy||hoist||aboard||carried>0);winchStatus.hidden=!show;
  if(show){
   if(hoist){setWinchStatus('active','<div class="winch-status-heading"><span>WINCH ACTIVE</span><strong>HOISTING SURVIVOR'+(rescueMission?' · '+Math.ceil(hoist)+'s':'')+'</strong></div><div class="winch-cue">'+(rescueMission?'Patient attached. Slow flight until aboard; maintain clearance.':'Hold position while the cable retracts.')+'</div>');}
   else if(aboard||carried>0&&!cableDown&&!cableDeploy){const cue=medevacMission?'Land at '+medevacObjective(medevac).name+'.':nightSearch?(midnight.phase==='search'?'Search next area or tap Evacuate now.':midnight.phase==='return'?'Return to headquarters.':'Land at '+(midnight.critical?'hospital H':'headquarters')+'.'):groupRescue?(['pickup','search'].includes(rescue.phase)?'Continue rescue or tap Evacuate now.':'Land at '+floodDestinationLabel(rescue)+'.'):rescueMission?'Land on the field hospital helipad.':whiteout&&missionStage===2?'Land at the marked aid station to transfer.':multi&&collectTogether&&carried<stops.length?'Continue to the next marked pickup.':'Return to the marked destination.';setWinchStatus('secured','<div class="winch-status-heading"><span>PICKUP COMPLETE</span><strong>'+(groupRescue?rescue.onboard+'/'+rescue.capacity+' ABOARD':'SURVIVOR ABOARD')+'</strong></div><div class="winch-cue">'+cue+'</div>');}
   else if(cableDeploy){setWinchStatus('active','<div class="winch-status-heading"><span>WINCH</span><strong>LOWERING CABLE</strong></div><div class="winch-cue">The cable stays down until you retract it.</div>');}
   else{
    const point=nightSearch&&!located?searchZone():target,range=Math.hypot(x-point.x,z-point.z),above=y-gy,minHeight=thinAirMission&&thinAir.phase==='upper'?4:3,maxHeight=thinAirMission&&thinAir.phase==='upper'?8:id===4?12:16,rangeLimit=pickupRadius*(id===0&&stopIndex===0?1.65:1),rangeOk=range<=rangeLimit,heightOk=above>=minHeight&&above<=maxHeight,steady=(maydayMission?Math.hypot(vx-(maydayPose(rescue.selected,clock+.1,variation.boatSpeedMultiplier).x-target.x)*10,vz-(maydayPose(rescue.selected,clock+.1,variation.boatSpeedMultiplier).z-target.z)*10):Math.hypot(vx,vz))<=2.5&&Math.abs(vy)<=2,stageOk=medevacMission?medevacCanPickup(medevac):thinAirMission?thinAirPickup(thinAir,y-padTop)&&!grounded:rescueMission?rescue.phase==='pickup':!whiteout||missionStage===1||missionStage===3,locatedOk=rescueMission?located:!nightSearch||located,loadOk=(carried+1)*loadKg<=air[2]&&(!groupRescue||rescue.onboard<rescue.capacity),ready=rangeOk&&heightOk&&steady&&stageOk&&locatedOk&&loadOk;
    const reason=!stageOk?(thinAirMission?'HOVER IN THE MARKED PICKUP WINDOW':rescueMission?'LOCATE THE PATIENT FIRST':'CLEAR THE RIDGE FIRST'):!locatedOk?'LOCATE THE SURVIVOR':!rangeOk?'MOVE CLOSER TO THE PICKUP':!heightOk?(above<minHeight?'CLIMB ABOVE 10 FT':'DESCEND BELOW '+Math.round(maxHeight/.3048)+' FT'):!steady?'HOLD A STEADY HOVER':!loadOk?'LOAD LIMIT EXCEEDED':'PICKUP READY · HOLD HOVER';
    const html='<div class="winch-status-heading"><span>WINCH DOWN · MANUAL RETRACT</span><strong>'+(ready?'PICKUP READY':'PICKUP WINDOW')+'</strong></div><div class="winch-metrics"><div><span>RANGE</span><strong class="'+(rangeOk?'metric-ok':'metric-wait')+'">'+Math.round(range)+' m / '+Math.round(rangeLimit*10)/10+' m</strong></div><div><span>ABOVE TARGET</span><strong class="'+(heightOk?'metric-ok':'metric-wait')+'">'+Math.round(above/.3048)+' ft / '+Math.round(minHeight/.3048)+'–'+Math.round(maxHeight/.3048)+' ft</strong></div></div><div class="winch-cue">'+(ready?'PICKUP READY · HOLD HOVER':reason)+'</div>';setWinchStatus(ready?'ready':'waiting',html);
   }
  }
 }
 if(groupRescue)floodDepartButton.hidden=!(['pickup','search'].includes(rescue.phase)&&rescue.onboard>0&&!hoist&&!cableDeploy&&!cableDown);if(cliffMission||maydayMission){cliffPick.hidden=!(rescue.phase==='pickup'&&(maydayMission?maydayChoices(rescue):cliffChoices(rescue)).length>1&&!hoist&&!cableDeploy&&!cableDown);cliffPick.textContent='Pickup: '+rescuePatient(rescue).name+' ▸';}if(nightSearch)floodDepartButton.hidden=!(midnight.phase==='search'&&midnight.onboard>0&&!hoist&&!cableDeploy&&!cableDown);
 actionCue.textContent=nextHookAction();
 if(recoveringAircraft){tip.textContent='Cargo jettisoned · Land on clear ground to recover aircraft';}
 if(crewMission&&noticeUntil<=clock)tip.textContent=crewOps.crewObjective(crew)+' · '+dir+' '+Math.round(dist/.3048)+' ft';
 field.querySelector('#stage').textContent=goldenHour?' · '+(goldenStage===0?'AT SCENE':'TO HOSPITAL'):shoalMission?' · '+shoalContract.stages[shoalStage]:avalancheMission?' · '+(avalancheStage>=avalancheContract.slopes.length?'RETURN':'SLOPE '+(avalancheStage+1)+'/4'):smokeLine?' · '+smokeContract.phases[smokeStage===1?2:aboard?1:0]:crewMission?' · '+crew.crewDelivered+' SAFE · '+crew.crewOnboard+' ABOARD':medevacMission?' · '+medevac.delivered+' SAFE · '+medevac.onboard+' ABOARD':thinAirMission?' · '+thinAir.safe+'/2 SAFE · '+({lower:'LOWER CLIMBER',lowerReturn:'BASE TRANSFER',supplies:'SUPPLIES ABOARD',upper:'UPPER CLIMBER',upperReturn:'RETURN',complete:'COMPLETE'})[thinAir.phase]:recoveringAircraft?' · RECOVERY':nightSearch?' · '+midnight.delivered+'/2 SAFE · '+midnight.onboard+' ABOARD · '+midnight.phase.toUpperCase():cableMission?' · '+carried+'/'+stops.length+' EVACUATED':rescueMission?' · '+rescue.delivered+'/'+rescueTotal+' SAFE · '+(groupRescue?rescue.onboard+'/'+rescue.capacity+' ABOARD · ':'')+({search:'SEARCH',pickup:'WINCH',medical:'MEDEVAC',return:'RETURN'})[rescue.phase]:offshore?' · '+['PICKUP','PLATFORM DELIVERY','SHIP LANDING'][offshoreStage]:roofMission?' · '+(roofState.phase==='return'?'RETURN':(roofState.index+1)+'/3 '+(aboard?'INSTALL':'PICKUP')):timber?' · '+(delivered===2?'RETURN':aboard?'CAMP DELIVERY':delivered?'SHELTER KITS':'MEDICAL SUPPLIES'):industrial?' · '+['PICKUP','GENERATOR DELIVERY','OPTIONAL PUMP','PUMP DELIVERY','RETURN'][industrialStage]:id===7?' · '+(depotDelivered?'RETURN':aboard?'SLING TRANSIT':'VEHICLE RECOVERY'):whiteout?' · '+['RIDGE CROSSING','CLIMBER SEARCH','MEDICAL TRANSFER','OPTIONAL RESCUE','RETURN TO BASE'][missionStage]:multi?' · SITE '+(stopIndex+1)+'/'+stops.length:fireMission?' · '+fireActive(fire).length+' ACTIVE · '+drops+' DROPS':aboard?' · RETURN':hoist?' · HOISTING':' · OUTBOUND';
 if(roofMission){
 if(roofState.job){towerReadout.hidden=false;const drop=roofState.job.drop;craft.updateMatrixWorld(true);anchor.copy(hoistMount);craft.localToWorld(anchor);const harness=1.65+roofState.index*.18,vertical=anchor.y-drop.y-harness,offset=aboard?Math.hypot(slingX,slingZ):0,needed=vertical>=0?Math.hypot(vertical,offset):0;
 towerReadout.querySelector('#towerLabel').textContent=gridMission?'TOWER '+String.fromCharCode(65+roofState.index)+' HEIGHT':'ROOF HEIGHT';
 towerReadout.querySelector('#towerHeight').textContent=Math.round(drop.y/.3048)+' ft';
 const line=aboard?slingLength:emptyLength,ft=m=>Math.round(m/.3048);
 towerReadout.querySelector('#towerRelative').textContent=vertical<0?'Climb '+ft(-vertical)+' ft to saddle':needed>30?'Cable out of reach':'Cable to saddle ~'+ft(needed)+' ft'+(aboard?' · '+(needed>line?'lower ':'reel ')+ft(Math.abs(needed-line))+' ft':'');
 }else towerReadout.hidden=true;
 saveCheckpoint(checkpointPhase!==roofState.index+':'+roofState.phase);
 }
 if(forwardBase&&grounded&&onForwardPad(forwardBase,x,z)&&!hoist){const remaining=(forwardFuel/3.785411784).toFixed(1),pct=Math.round(100*fuel/fuelCapacity);tip.textContent=forwardBase.name+' · '+(forwardRefueling?'REFUELING '+pct+'%':forwardFuel<=.001?'Reserve exhausted':fuel>=fuelCapacity-.01?'Tank full · ready to depart':'Ready to refuel · stow winch')+' · '+remaining+' gal reserve';}
 recorder.record(recorderSample());
 if(!mapBody.hidden)updateMap();audio.update({grounded,climb:vy,speed:Math.hypot(vx,vz),yaw:Math.max(-1,Math.min(1,(s.yaw?controls.yaw:0)-motion.turnRate/1.8)),loaded:aboard||hoist>0||carried>0,agl:Math.max(0,y-touchdownFloor-1.36)});try{renderer.render(scene,camera)}catch(error){if(engine.modern&&clock<2){stop();fly(id,level,air,s,events,true,missionOptions).catch(e=>events.finish(false,'Classic graphics could not start: '+e.message));}else{finish(false,'Graphics error. Select Classic WebGL in Settings and retry. '+(error?.message||''));}}}
 field.querySelector('#cameraView').title='Camera · '+engine.label;
 const engineBadge=document.createElement('small');engineBadge.textContent=engine.label;engineBadge.style.cssText='display:block;font-size:10px;opacity:.8';field.querySelector('.hud>div').append(engineBadge);
 if(engine.reason)msg('Graphics fallback: '+engine.label);
 craft.position.set(x,y,z);craft.updateMatrixWorld(true);
 if(practice){
  const tower=roofState.job.drop;
  x=tower.x;z=tower.z+165;y=tower.y+24;vz=-18;grounded=false;
  aboard=true;slingLifted=true;slingLength=6;rope.visible=true;
  roofState=rooftopState(0,true);plannedFault=null;
  craft.position.set(x,y,z);craft.updateMatrixWorld(true);
  anchor.copy(hoistMount);craft.localToWorld(anchor);
  payload.position.set(anchor.x,anchor.y-slingLength-harnessHeight,anchor.z);
 }
 const restored=!practice&&restoreCheckpoint();if(roofMission&&!practice)window.addEventListener('pagehide',pageHideCheckpoint);
 if(truckMission)syncAirliftHandoff();
 if(crewMission){syncCrewTarget();msg('Dispatch: Extract the ground crew before the fire reaches camp.');}
 else if(medevacMission){syncMedevacTarget();msg('Critical patient at Ridge LZ. Land near the patient or winch, then transfer at the field hospital.');}
 else if(thinAirMission)msg('Dispatch: Two climbers stranded. Land near or winch the lower climber and return to base first.');
 else if(recoveryMission)msg('Dispatch: Crew recovery active. Fly to the marked clearing, winch the occupants aboard and return to headquarters.');
 else if(goldenHour)msg('Dispatch: SUV rolled on the rain-slick highway. Land inside the marked road zone beside the wreck to load the injured driver.');
 else if(shoalMission)msg('Dispatch: the causeway is cut. Winch the supply crate from the harbor dock, set it in the lighthouse yard, then winch the keeper.');
 else if(avalancheMission)msg('Dispatch: four slopes are loaded above the pass road. Drop a charge from 50–90 ft over each marked slope. Six charges for four slopes.');
 else if(missionOptions.contractName)msg('Dispatch: Specialist contract active. '+missionOptions.contractName+'. '+weather+' conditions.');
 else if(forwardStart)msg('Dispatch: Departing '+forwardStart.name+'. Full fuel. Return to the original mission destination after rescue.');
 else if(fireMission){syncFireTarget();msg('Dispatch: Two fire fronts active. Protect crews and buildings. Select a lake, fill your bucket and contain every active front.');}
 else if(nightSearch)msg('Dispatch: Two missing people. Locate the critical patient first. Sweep at 80–220 feet above terrain and watch for flashing orange distress beacons. Descend below 52 feet to winch. Hospital H accepts critical or mixed loads; headquarters accepts walking survivors.');
 else if(rescueMission)msg(maydayMission?'Dispatch: Four crew on the disabled fishing boat and one critical patient in the drifting raft. Select a target. Critical-first pickup and quick hospital transfer earn bonuses.':cliffMission?'Dispatch: Two climbers and their guide on one ledge. Select who to lift first. One critical patient needs hospital H. A fourth survivor is missing farther up the ridge.':floodMission?'Dispatch: Eight survivors on two rooftops. Six at the shelter, two at the farmhouse. Two critical patients need the hospital. Walking-only loads can go to headquarters. Fill eligible seats or evacuate early.':nightRescueMission?'Dispatch: Three hikers overdue in Black Pine Forest. Last known area received. Look for red emergency flares and confirm with your searchlight.':'Dispatch: Aircraft down in Broken Ridge. Three survivors reported. Locate the critical pilot first.');
 if(handoff){
  x=groupRescue?(handoff.x??rescueHospital.x):rescueHospital.x;z=groupRescue?(handoff.z??rescueHospital.z):rescueHospital.z;y=padSurface(x,z)+1.36;
  clock=handoff.clock;fuel=handoff.fuel;airborneSeconds=handoff.airborneSeconds;
  activeFault=handoff.activeFault;plannedFault=handoff.plannedFault;
  craft.rotation.y=handoff.heading;craft.position.set(x,y,z);
  if(rescue.phase==='return'){
   payload.visible=false;beacon.position.set(0,baseY+.3,0);beacon.visible=true;
  }else{
   const patient=rescuePatient(rescue);target.x=patient.x;target.z=patient.z;
   gy=patientHeight(patient);payload.position.set(target.x,gy,target.z);
   located=rescue.phase==='pickup';payload.visible=!nightRescueMission&&(!cliffMission||located);beacon.position.set(target.x,gy,target.z);beacon.visible=located;
  }
  updateMap();msg('Evacuation handoff restored · '+rescue.delivered+'/'+rescueTotal+' patients safe');
 }
 refreshFloodCrowds();refreshCliffCrowds();refreshMaydayCrowds();if(maydayMission&&rescue.phase==='pickup')syncMaydayTarget();last=performance.now();if(restored){msg('Flight checkpoint restored. Resume when ready.');pause();}
 frame(last)
}

function approachEdge(position,velocity,min,max,dt){
 const remaining=Math.max(0,velocity<0?position-min:max-position);
 const brakeRate=3,step=brakeRate*dt;
 return Math.sign(velocity)*Math.min(Math.abs(velocity),Math.sqrt(step*step+2*brakeRate*remaining)-step);
}

// Predict a full opposing input along the current ground track in still air.
function estimateBrakeDistance(vx,vz,targetSpeed,response,suspended,load,precision){
 let speed=Math.hypot(vx,vz),distance=0;
 const step=.1,blend=1-Math.exp(-step*response);
 const command={x:0,z:-1,strength:1,precision};
 while(speed>.05){
  const previous={vx:0,vz:speed,vy:0};
  const requested={vx:0,vz:speed-(speed+targetSpeed)*blend,vy:0};
  const result=suspended?suspendedVelocity(previous,requested,step,load,command):flightMomentum(previous,requested,step,command);
  const next=Math.max(0,result.vz);
  if(next>=speed)break;
  distance+=(speed+next)*.5*step*Math.min(1,speed/(speed-result.vz));
  speed=next;
 }
 return distance;
}
