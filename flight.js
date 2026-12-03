import { createRotorAudio } from './rotor-audio.js?v=rotor13';
import {showSpeaker} from './speaker.js';
import {flightControls} from './controls.js?v=rotor15';
import * as T from './assets/three.js';
function coordinatedFlight(vx,vz,heading,roll,pitch,dx,dz,manualYaw,dt,speed,blend,moving){
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
 const smooth=(v,min,max)=>{const t=clamp((v-min)/(max-min),0,1);return t*t*(3-2*t)};
 const norm=Math.max(1,Math.hypot(dx,dz));
 const lateral=moving?clamp(dx,-1,1):0, longitudinal=moving?clamp(-dz,-1,1):0;
 const forward=-(vx*Math.sin(heading)+vz*Math.cos(heading));
 const coordination=moving?smooth(forward,2.5,7):0;
 // Cyclic commands an attitude; the bank is not just a cosmetic function of sideslip.
 const attitudeBlend=1-Math.exp(-dt*4.5);
 roll+=(-lateral*(28*Math.PI/180)-roll)*attitudeBlend;
 // With cyclic bank held, retain forward momentum even when the pitch stick is near neutral.
 // Centering both axes still decelerates to a hover; aft cyclic overrides the hold.
 const bankHold=coordination*smooth(Math.abs(lateral),.06,.22)*(1-smooth(-longitudinal,.02,.18));
 const forwardTarget=longitudinal<-.02?longitudinal*speed:Math.max(longitudinal*speed,Math.max(0,forward)*bankHold);
 const sideTarget=lateral*speed*(1-coordination)/norm;
 pitch+=(-clamp(forwardTarget/speed,-1,1)*(18*Math.PI/180)-pitch)*attitudeBlend;
 // Coordinated turn: omega = g*tan(bank)/airspeed. Fade out near hover and limit rate.
 const turn=moving?clamp(9.81*Math.tan(roll)/Math.max(3,forward),-.9,.9)*coordination*dt:0;
 const ct=Math.cos(turn),st=Math.sin(turn);
 const nextVx=vx*ct+vz*st,nextVz=-vx*st+vz*ct;
 heading+=turn-(moving?manualYaw*1.8*dt:0);
 const ch=Math.cos(heading),sh=Math.sin(heading);
 const worldX=sideTarget*ch-forwardTarget*sh,worldZ=-sideTarget*sh-forwardTarget*ch;
 vx=nextVx+(worldX-nextVx)*blend;
 vz=nextVz+(worldZ-nextVz)*blend;
 return {vx,vz,heading,roll,pitch,turnRate:dt>0?turn/dt:0};
}
export function fly(id,level,air,s,events){
 const region=['mountain','forest','coast','city'].indexOf(level[3]);
 const field=document.querySelector('#flight');field.hidden=false;field.className=s.swapped?'swapped':'';
 field.innerHTML='<div class="hud"><div><b>'+level[0].toUpperCase()+'</b> <span id="stage"></span></div><div id="instruments"></div><button id="cameraView" aria-label="Change camera view">📷</button><button id="flightSoundToggle"></button><button id="flightOptions" aria-label="Flight options">Options</button><button id="pause" aria-label="Pause flight">Ⅱ</button></div><div class="flighttip"></div><div class="pad">'+[['↑','w'],['←','a'],['↓','s'],['→','d']].map(([n,k])=>'<button aria-label="Move '+({w:'forward',a:'left',s:'back',d:'right'})[k]+'" data-key="'+k+'">'+n+'</button>').join('')+'</div><div class="flightactions">'+[['Lift +','e'],['Descend −','q'],['Winch','r'],['Cargo','c']].map(([n,k])=>'<button data-key="'+k+'" class="'+(k==='r'||k==='c'?'accent':'')+'">'+n+'</button>').join('')+'</div>';
 let renderer;try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch{field.innerHTML='<div class="modalback"><section class="modal" style="color:#253029"><h2>3D graphics unavailable</h2><p class="copy">Open this game in a browser with WebGL enabled to fly.</p><button class="secondary">Operations deck</button></section></div>';field.querySelector('button').onclick=()=>{field.hidden=true;field.innerHTML=''};return}
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));field.prepend(renderer.domElement);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.1,1800);let weather=s.weather==='Regional'?level[4]:s.weather;
 const sky=weather==='Storm'?0x788798:weather==='Fog'?0xb8c8c3:region===2?0xb3d7e0:0xbbd8e4;
 scene.background=new T.Color(sky);scene.fog=new T.FogExp2(sky,weather==='Fog'?.014:weather==='Storm'?.009:.0022);
 scene.add(new T.HemisphereLight(0xfff8e5,0x869985,2.3));const sun=new T.DirectionalLight(0xffedcd,2.8);sun.position.set(-35,72,30);scene.add(sun);
 const mats=new Map();function mat(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,flatShading:true}));return mats.get(c)}
 function mesh(g,c,x,y,z,p=scene){let m=new T.Mesh(g,mat(c));m.position.set(x,y,z);p.add(m);return m}
 const cube=new T.BoxGeometry(1,1,1),orb=new T.SphereGeometry(1,16,12),pine=new T.ConeGeometry(1,1,6);
 function box(c,x,y,z,w,h,d,p){let m=mesh(cube,c,x,y,z,p);m.scale.set(w,h,d);return m}
 function ell(c,x,y,z,w,h,d,p){let m=mesh(orb,c,x,y,z,p);m.scale.set(w,h,d);return m}
 function tube(p,a,b,r,c){let v=new T.Vector3(...a),w=new T.Vector3(...b),d=w.clone().sub(v);let m=mesh(new T.CylinderGeometry(r,r,d.length(),8),c,0,0,0,p);m.position.copy(v.addScaledVector(d,.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m}
 let seed=152+id;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 const world={minX:-300,maxX:300,minZ:-412.5,maxZ:225,scale:.4};const target=id<4?{x:0,z:-150}:{x:[-116,130,-95,144][id-4]??80,z:[-265,-295,-340,-355][id-4]??-320};const baseGrade=region===3?0:region===2?3.3:6.6;
 // Keep the apron wider than the pad plus a full terrain-grid diagonal.
 function rawHeight(x,z){
  if(region===3)return 0;
  const broad=Math.sin(x*.012+z*.009)*5.5+Math.cos(z*.016-x*.008)*3.5;
  const rolling=Math.sin(x*.037+z*.027)*2.6+Math.cos(z*.065)*1.4;
  const hills=region===0?Math.max(0,Math.sin(x*.009-z*.014))*Math.min(16,Math.abs(x)*.055):0;
  let natural=6.8+broad+rolling+hills;
  if(region===2){const coast=28+Math.sin(z*.012)*12;natural=T.MathUtils.lerp(natural*.48,-4,T.MathUtils.smoothstep(x,coast-9,coast+9))}
  const blend=T.MathUtils.smoothstep(Math.hypot(x,z),15,32);
  return T.MathUtils.lerp(baseGrade,natural,blend);
 }
 // Match the actual triangulated ground, rather than an analytic height that can float above or below a triangle.
 function height(x,z){
  const ix=Math.floor(x/4)*4,iz=Math.floor(z/4)*4,u=(x-ix)/4,v=(z-iz)/4;
  const a=rawHeight(ix,iz),b=rawHeight(ix+4,iz),c=rawHeight(ix,iz+4),d=rawHeight(ix+4,iz+4);
  return u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v);
 }
 const terrain=new T.PlaneGeometry(1280,1280,320,320);terrain.rotateX(-Math.PI/2);let pos=terrain.attributes.position,cols=[];const col=new T.Color();for(let i=0;i<pos.count;i++){let x=pos.getX(i),z=pos.getZ(i),h=height(x,z);pos.setY(i,h);col.set(region===3?0x858b84:region===2&&h<-.2?0x478e9d:region===2?0xb5aa7a:region===1?0x66855a:0x8c9975);const variation=.94+.055*Math.sin(x*.045+z*.018)+.045*Math.cos(z*.071-x*.024)+rand()*.035;col.multiplyScalar(variation);cols.push(col.r,col.g,col.b)}terrain.setAttribute('color',new T.Float32BufferAttribute(cols,3));terrain.computeVertexNormals();scene.add(new T.Mesh(terrain,new T.MeshStandardMaterial({vertexColors:true,flatShading:true})));
 // Irregular rock faces share a single draw call across the mountain range.
 const ridgePositions=[],ridgeColors=[];
 const ridgeClusters=region===0?[[-475,-330],[-460,145],[165,-520],[430,-250]]:region===1?[[-490,-260],[320,-520]]:region===2?[[-485,-300],[-460,190]]:[];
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
 const ridges=new T.BufferGeometry();ridges.setAttribute('position',new T.Float32BufferAttribute(ridgePositions,3));ridges.setAttribute('color',new T.Float32BufferAttribute(ridgeColors,3));ridges.computeVertexNormals();scene.add(new T.Mesh(ridges,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true})));
 // Instance the forest canopy to keep the scene inexpensive on touch devices.
 const trees=[],blocks=[];for(let i=0;i<(region===3?1250:2500);i++){let x=(rand()-.5)*780,z=(rand()-.55)*770;if(Math.hypot(x,z)<25||Math.hypot(x-target.x,z-target.z)<(id<4?17:8)||id<4&&Math.abs(x)<13&&z<25&&z>target.z-22||region===2&&(x>24||height(x,z)<0))continue;let h=3+rand()*8;if(region===3){if(i%9===0){x=Math.round(x/24)*24;z=Math.round(z/24)*24;if(Math.abs(x)>20&&!blocks.some(b=>b.x===x&&b.z===z))blocks.push({x,z,h:h*1.8})}}else trees.push({x,z,h})}
 const dummy=new T.Object3D();for(let j=0;j<2;j++){let inst=new T.InstancedMesh(pine,mat(j?0x3e6859:0x355c4d),trees.length);trees.forEach(({x,z,h},i)=>{dummy.position.set(x,height(x,z)+h*(j?.68:.43),z);dummy.scale.set(h*(j?.23:.32),h*(j?.65:.8),h*(j?.23:.32));dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix)});scene.add(inst)}
 blocks.forEach(({x,z,h})=>{box(0x768b91,x,h/2,z,7,h,6);box(0xaac0c2,x,h,z,7.3,.5,6.3)});
 if(region<3){
  const count=region===0?220:80,stones=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),mat(region===2?0xa89e84:0x8c918a),count);
  for(let i=0;i<count;i++){let sx=(rand()-.5)*690,sz=(rand()-.52)*660;if(Math.abs(sx)<16)sx+=sx<0?-20:20;if(Math.hypot(sx,sz)<24||Math.hypot(sx,sz-target.z)<19)sx+=sx<0?-24:24;if(region===2&&height(sx,sz)<0)sx=-Math.abs(sx)-25;let radius=.4+rand()*1.8;dummy.position.set(sx,height(sx,sz),sz);dummy.scale.set(radius*1.4,radius*.67,radius);dummy.rotation.set(rand()*.2,rand()*6,rand()*.2);dummy.updateMatrix();stones.setMatrixAt(i,dummy.matrix)}scene.add(stones)
 }
 const baseY=baseGrade+.25,padTop=baseY+.25;mesh(new T.CylinderGeometry(7.5,8,.5,32),0x536360,0,baseY,0);
 let ring=mesh(new T.RingGeometry(6.2,6.55,48),0xf2e6a7,0,baseY+.27,0);ring.rotation.x=-Math.PI/2;
 for(let x of [-1.4,1.4])box(0xfff3d3,x,baseY+.29,0,.65,.05,4.4);box(0xfff3d3,0,baseY+.31,0,2.9,.05,.65);
 box(0xbaad90,-13,3+height(-13,0),0,7,5,9);box(0x5d6c65,-13,5.8+height(-13,0),0,8,.5,10);
 for(let i=0;i<12;i++){const ang=i*Math.PI/6;let lamp=mesh(new T.SphereGeometry(.12,8,6),0xffe4a1,Math.cos(ang)*6.85,padTop+.09,Math.sin(ang)*6.85);lamp.material=new T.MeshBasicMaterial({color:0xffe7a3})}
 for(let z of [-2.5,0,2.5])box(0x345360,-9.46,baseGrade+3.7,z,.08,.82,1.1);
 box(0x5d6c65,-9.44,baseGrade+1.4,0,.09,2.25,1.25);
 const gy=height(target.x,target.z);let payload=new T.Group();scene.add(payload);payload.position.set(target.x,gy,target.z);
 if(id%2){box(0xbd7837,0,.75,0,2.1,1.5,1.7,payload);for(let x of [-.65,.65])box(0x403f35,x,.76,0,.18,1.54,1.74,payload)}else{ell(0xe8b28a,0,1.85,0,.33,.35,.32,payload);box(0xf18a24,0,1.05,0,.7,.94,.48,payload);for(let x of [-.22,.22])box(0x29434b,x,.34,0,.23,.72,.27,payload);tube(payload,[-.3,1.4,0],[-.75,1.95,0],.13,0xe18a37);tube(payload,[.3,1.4,0],[.76,1.77,0],.13,0xe18a37)}
 const beacon=new T.Group();scene.add(beacon);let marker=mesh(new T.TorusGeometry(3.5,.13,6,44),0xff8b2e,0,.18,0,beacon);marker.rotation.x=Math.PI/2;let beaconTop=mesh(new T.OctahedronGeometry(1),0xff8428,0,6,0,beacon);beacon.position.set(target.x,gy,target.z);
 const craft=new T.Group();scene.add(craft);const orange=s.craft===2?0xd45332:0xec752b,ivory=0xf0ead3,glass=0x244955,black=0x363c3a;ell(ivory,0,0,0,1.16,1,2,craft);ell(glass,0,.18,-.73,1.14,.89,1.4,craft);ell(orange,0,-.54,-.02,1.17,.56,1.92,craft);ell(orange,0,.8,.3,.69,.44,1.15,craft);
 for(let x of [-1,1]){tube(craft,[x*.8,-.56,-.8],[x*1.1,-1.35,-.8],.08,black);tube(craft,[x*.8,-.5,.85],[x*1.1,-1.35,.85],.08,black);tube(craft,[x*1.1,-1.35,-1.65],[x*1.1,-1.35,1.5],.09,black);tube(craft,[x*1.1,-1.35,-1.65],[x*1.1,-1.1,-1.9],.09,black)}
 const rotors=[];function rotor(x,y,z,r){let group=new T.Group();craft.add(group);group.position.set(x,y,z);for(let a=0;a<2;a++){let b=box(black,0,0,0,r*2,.045,.15,group);b.rotation.y=a*Math.PI/2}rotors.push(group)}
 if(s.craft===1){for(let x of [-1,1])for(let z of [-1,1]){tube(craft,[0,.2,0],[x*2.3,.65,z*1.8],.16,orange);rotor(x*2.3,.85,z*1.8,1.65)}}else{tube(craft,[0,.03,1],[0,.58,5.1],.27,orange);box(orange,0,1.03,4.85,.17,1.3,.8,craft);box(ivory,0,.54,3.7,2.3,.12,.52,craft);tube(craft,[0,.9,0],[0,1.52,0],.12,black);rotor(0,1.55,0,s.craft===2?4.9:4.35);let tail=box(black,.18,.95,5,.09,1.9,.13,craft);tail.rotation.x=.7}
 // The hoist cable lives in world space so it hangs independently of aircraft attitude.
 const hoistMount=new T.Vector3(0,-.85,0),anchor=new T.Vector3(),hook=new T.Vector3(),cableDelta=new T.Vector3(),upAxis=new T.Vector3(0,1,0),pickupStart=new T.Vector3();
 const harnessHeight=id%2?1.48:1.42;
 let rope=box(0x383f38,0,0,0,.055,1,.055,scene);rope.visible=false;craft.rotation.order='YXZ';let rain=null;function applyWeather(){weather=s.weather==='Regional'?level[4]:s.weather;const sky=weather==='Storm'?0x788798:weather==='Fog'?0xb8c8c3:region===2?0xb3d7e0:0xbbd8e4;scene.background.set(sky);scene.fog.color.set(sky);scene.fog.density=weather==='Fog'?.014:weather==='Storm'?.009:.0022;if(rain){scene.remove(rain);rain.geometry.dispose();rain.material.dispose();rain=null;}if(['Rain','Storm','Snow'].includes(weather)){let pts=[];for(let i=0;i<450;i++)pts.push((rand()-.5)*80,rand()*45,(rand()-.5)*80);let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));rain=new T.Points(g,new T.PointsMaterial({color:0xf1f6f4,size:weather==='Snow'?.17:.09}));scene.add(rain)}}applyWeather();
 const hoistDuration=id<4?3.5:5, pickupRadius=id<4?8:5;
 let x=0,z=0,y=padTop+1.36,vx=0,vz=0,vy=0,fuel=air[1]+s.upgrade*20,grounded=true,aboard=false,hoist=0,landing=false,paused=false,ended=false,clock=0,last=performance.now(),notice='',noticeUntil=0,raf;
 const keys=new Set(),tip=field.querySelector('.flighttip'),instruments=field.querySelector('#instruments');const audio=createRotorAudio(s.craft);
 const speaker=field.querySelector('#flightSoundToggle');
 function syncAudio(){
  showSpeaker(speaker,s.audio);
  if(!s.audio||paused||ended){audio.pause();return}
  audio.play();
 }
 speaker.onclick=()=>{s.audio=!s.audio;events.save();syncAudio()};
 const winch=field.querySelector(id%2?'[data-key=c]':'[data-key=r]');field.querySelector(id%2?'[data-key=r]':'[data-key=c]').remove();winch.classList.add('winch-control');field.append(winch);
 const map=document.createElement('div');map.className='flightmap';map.innerHTML='<button type="button" aria-expanded="false" aria-controls="flightMapBody">Map ▾</button><div id="flightMapBody" hidden><svg viewBox="0 0 240 255" style="width:100%;height:auto;aspect-ratio:240 / 255;stroke:none" role="img" aria-label="Flight map showing base, pickup and aircraft"><rect width="240" height="255" fill="#253a33"/><g id="mapTerrain"></g><path d="M120 165V105" stroke="#f3e2b4" stroke-dasharray="4 5" opacity=".6"/><circle cx="120" cy="165" r="8" fill="#e9dfab" stroke="#fff"/><text x="120" y="168" text-anchor="middle" font-size="9" fill="#21332b">H</text><text x="132" y="169" font-size="10" fill="white">Base</text><g id="mapPickup"><circle cx="120" cy="105" r="6" fill="#ff8c39"/><text x="130" y="108" font-size="10" fill="white">Pickup</text></g><path id="mapAircraft" d="M0 -8L6 6 0 3 -6 6Z" fill="#8fe9ff" stroke="#10222b" stroke-width="1.4"/><text x="8" y="15" fill="white" font-size="10">N ↑</text></svg><small>▲ Aircraft · H Base · ● Pickup</small></div>';field.append(map);const mapBody=map.querySelector('#flightMapBody'),mapButton=map.querySelector('button'),mapAircraft=map.querySelector('#mapAircraft'),mapPickup=map.querySelector('#mapPickup');const mapScale=Math.min(220/(world.maxX-world.minX),235/(world.maxZ-world.minZ));
 const mapX=wx=>10+(wx-world.minX)*mapScale,mapZ=wz=>10+(wz-world.minZ)*mapScale;
 const baseMX=mapX(0),baseMZ=mapZ(0);
 const pickupMX=mapX(target.x),pickupMZ=mapZ(target.z);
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
  const tint=region===2&&h<0?'hsl(190 35% 37%)':region===3?'hsl(145 7% 39%)':'hsl(125 18% '+light+'%)';
  terrainMarkup+='<rect x="'+mx+'" y="'+mz+'" width="10" height="10" fill="'+tint+'"/>';
 }}
 map.querySelector('#mapTerrain').innerHTML=terrainMarkup;
 function updateMap(){
  const mx=mapX(x),mz=mapZ(z);
  mapAircraft.setAttribute('transform','translate('+mx+' '+mz+') rotate('+(-craft.rotation.y*180/Math.PI)+')');
  mapPickup.style.opacity=aboard?'.25':'1';
  mapRoute.setAttribute('d','M'+mx+' '+mz+' L'+(aboard?baseMX:pickupMX)+' '+(aboard?baseMZ:pickupMZ));
 }
 mapButton.onclick=()=>{mapBody.hidden=!mapBody.hidden;mapButton.setAttribute('aria-expanded',String(!mapBody.hidden));mapButton.textContent=mapBody.hidden?'Map ▾':'Map ▴';if(!mapBody.hidden)updateMap()};
 updateMap();
 const views=[['Chase',0,5.5,15.5],['Side',17,6,2],['Overhead',0,24,1]];
 let viewIndex=0,zoom=1,orbitYaw=0,orbitPitch=0,lastTap=null;
 function resetView(){zoom=1;orbitYaw=orbitPitch=0;lastTap=null}
 field.querySelector('#cameraView').onclick=()=>{viewIndex=(viewIndex+1)%views.length;resetView();msg(views[viewIndex][0]+' view')};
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
 field.addEventListener('pointerdown',syncAudio,true);
 function msg(t){notice=t;noticeUntil=clock+2.4}
 const calibration={};let controls=flightControls(field,s,msg,calibration);let controlConfig=[s.tilt,s.thrust,s.yaw,s.swapped].join(',');
 function stop(){field.removeEventListener('pointerdown',syncAudio,true);controls.stop();ended=true;cancelAnimationFrame(raf);window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur);window.removeEventListener('resize',size);document.removeEventListener('visibilitychange',visibility);audio.dispose();let geos=new Set(),materials=new Set();scene.traverse(o=>{if(o.geometry)geos.add(o.geometry);if(o.material)materials.add(o.material)});geos.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());shadowTexture.dispose();renderer.dispose();renderer.forceContextLoss();field.innerHTML='';field.hidden=true}
 function finish(ok,reason){stop();events.finish(ok,reason)}
 function pause(options=false){if(paused||ended)return;paused=true;keys.clear();controls.reset();audio.pause();(options===true?events.options:events.pause)(()=>{const next=[s.tilt,s.thrust,s.yaw,s.swapped].join(',');if(next!==controlConfig){controls.stop();field.classList.toggle('swapped',s.swapped);controls=flightControls(field,s,msg,calibration);controlConfig=next}else controls.reset();if(s.tiltCalibrationRequested){delete s.tiltCalibrationRequested;controls.calibrate()}const nextWeather=s.weather==='Regional'?level[4]:s.weather;if(nextWeather!==weather)applyWeather();paused=false;last=performance.now();syncAudio()},stop)}
 function blur(){keys.clear();pause()}function visibility(){if(document.hidden)blur()}
 function action(k){if(paused||ended)return;if(k!=='r'&&k!=='c')return;if(aboard||hoist)return;if(k!==(id%2?'c':'r')){msg(id%2?'Use Cargo to attach the supply crate.':'Use Winch to retrieve the survivor.');return}if(Math.hypot(x-target.x,z-target.z)>pickupRadius){msg('Fly to the orange pickup beacon.');return}if(y-gy>16||y-gy<3){msg('Hover between 3 and 16 m above the pickup.');return}if(Math.hypot(vx,vz)>3||Math.abs(vy)>2){msg('Slow to a steady hover to attach the load.');return}if((id%2?260:80)>air[2]){msg('Aircraft lift capacity exceeded.');return}hoist=hoistDuration;pickupStart.copy(payload.position);rope.visible=true}
 function down(e){if(paused||ended)return;let k=({ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'})[e.key]||e.key.toLowerCase();if('wasdqerc'.split('').includes(k)){e.preventDefault();keys.add(k);if(!e.repeat)action(k)}if(k==='p'||k==='escape'){e.preventDefault();pause()}}
 function up(e){keys.delete(({ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'})[e.key]||e.key.toLowerCase())}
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
  const agl=Math.max(0,y-ground-1.36),spread=(s.craft===2?6:s.craft===1?4.8:5.3)+Math.min(agl*.045,2.4),ch=Math.cos(craft.rotation.y),sn=Math.sin(craft.rotation.y);
  shadowMat.opacity=.88/(1+agl*.022);
  for(let i=0;i<shadowPos.count;i++){const lx=shadowLocal[i*3]*spread,lz=shadowLocal[i*3+2]*spread*1.15,wx=x+lx*ch+lz*sn,wz=z-lx*sn+lz*ch;let gy=Math.hypot(wx,wz)<=7.5?padTop+.08:height(wx,wz);shadowPos.setXYZ(i,wx,gy+.085,wz)}
  shadowPos.needsUpdate=true;
 }
 let slowFrames=0;const cameraOffset=new T.Vector3(),cameraAim=new T.Vector3();function frame(now){if(ended)return;raf=requestAnimationFrame(frame);if(paused)return;let elapsed=(now-last)/1000;if(elapsed>.055&&++slowFrames>=8&&renderer.getPixelRatio()>.65){renderer.setPixelRatio(Math.max(.65,renderer.getPixelRatio()*.8));slowFrames=0}let dt=Math.min(.085,Math.max(0,elapsed));last=now;clock+=dt;const floor=Math.hypot(x,z)<=7.5?padTop:height(x,z),alt=y-floor-1.36;
 if((keys.has('e')||controls.thrust>0)&&!landing)grounded=false;let moving=!grounded&&!landing,blend=1-Math.exp(-dt*(s.craft===1?4.4:s.craft===2?2.1:3.2)),speed=air[3]/12*(aboard||hoist?1-(id%2?260:80)/air[2]*.22:1);
 let dx=(controls.x+(Number(keys.has('d'))-Number(keys.has('a')))*s.sensitivity)*(s.invertX?-1:1),dz=(controls.z+(Number(keys.has('s'))-Number(keys.has('w')))*s.sensitivity)*(s.invertZ?-1:1);
 const motion=coordinatedFlight(vx,vz,craft.rotation.y,craft.rotation.z,craft.rotation.x,dx,dz,s.yaw?controls.yaw:0,dt,speed,blend,moving);
 vx=motion.vx;vz=motion.vz;craft.rotation.y=motion.heading;craft.rotation.z=motion.roll;craft.rotation.x=motion.pitch;
 let climb=(controls.thrust+Number(keys.has('e'))-Number(keys.has('q')))*7;vy+=((landing?-2.3:moving?climb:0)-vy)*blend;
 if(landing){x*=Math.exp(-dt*2);z*=Math.exp(-dt*2)}const windStrength=({'Clear skies':.12,Rain:.65,Fog:.32,Snow:.85,Storm:1.65})[weather]??.12;
 const wind=windStrength*(id>=4?1.5:1),windAngle=id*.93+.7;
 const gust=wind*(.8+.35*Math.sin(clock*.8+id)+.22*Math.sin(clock*2.1));
 if(moving){vx+=Math.cos(windAngle)*gust*dt*3;vz+=Math.sin(windAngle)*gust*dt*3;vy+=wind*.22*Math.sin(clock*1.8)*dt;}
 x=T.MathUtils.clamp(x+vx*dt,world.minX,world.maxX);z=T.MathUtils.clamp(z+vz*dt,world.minZ,world.maxZ);y=Math.min(80,y+vy*dt);
 const touchdownFloor=Math.hypot(x,z)<=7.5?padTop:height(x,z);if(!grounded&&y<=touchdownFloor+1.36&&vy<=0){if(vy<-3.5||Math.hypot(vx,vz)>4){finish(false,'Terrain impact. Slow down and descend gently for a controlled touchdown.');return}grounded=true;y=touchdownFloor+1.36;vx=vz=vy=0;if(Math.hypot(x,z)<=7.5){if(aboard){finish(true,'Safe delivery at base. Dispatch has cleared your aircraft for its next flight.');return}msg('Back at base. The pickup is still waiting.')}else msg('Landed away from base. Lift off to continue.')}
 if(moving&&trees.some(t=>Math.abs(x-t.x)<t.h*.15&&Math.abs(z-t.z)<t.h*.15&&y<height(t.x,t.z)+t.h*.94)){finish(false,'Tree strike. Climb above the canopy or follow the open corridor to the beacon.');return}
 if(moving&&blocks.some(b=>Math.abs(x-b.x)<4.1&&Math.abs(z-b.z)<3.7&&y<b.h+1)){finish(false,'Building impact. Climb above the rooftops before crossing the city.');return}
 if(!grounded)fuel-=dt*(1+(aboard?.18:0));if(fuel<=0){finish(false,'Fuel exhausted before safe delivery. Follow the beacon directly or fit an auxiliary fuel tank.');return}
 craft.position.set(x,y,z);
 const hc=Math.cos(craft.rotation.y),hs=Math.sin(craft.rotation.y);
 if(hoist){hoist=Math.max(0,hoist-dt);const t=T.MathUtils.smoothstep(1-hoist/hoistDuration,0,1);craft.updateMatrixWorld(true);anchor.copy(hoistMount);craft.localToWorld(anchor);
  payload.position.set(T.MathUtils.lerp(pickupStart.x,anchor.x,t),T.MathUtils.lerp(pickupStart.y,anchor.y-harnessHeight-.15,t),T.MathUtils.lerp(pickupStart.z,anchor.z,t));
  hook.copy(payload.position);hook.y+=harnessHeight;cableDelta.subVectors(hook,anchor);rope.position.copy(anchor).addScaledVector(cableDelta,.5);rope.scale.y=Math.max(.001,cableDelta.length());if(cableDelta.lengthSq()>1e-8)rope.quaternion.setFromUnitVectors(upAxis,cableDelta.normalize());
  if(!hoist){aboard=true;payload.visible=rope.visible=false;beacon.position.set(0,baseY+.3,0);msg('Pickup secured. Return to base.')}
 }rotors.forEach(r=>r.rotation.y+=dt*23);beaconTop.rotation.y+=dt;beaconTop.position.y=5.5+Math.sin(clock*2)*.5;updateShadow(touchdownFloor);
 const [,cx,cy,cz]=views[viewIndex],radius=Math.hypot(cx,cy,cz)*zoom,azimuth=Math.atan2(cx,cz)+craft.rotation.y+orbitYaw,elevation=T.MathUtils.clamp(Math.atan2(cy,Math.hypot(cx,cz))+orbitPitch,.08,1.54),horizontal=radius*Math.cos(elevation);
 cameraOffset.set(Math.sin(azimuth)*horizontal,radius*Math.sin(elevation),Math.cos(azimuth)*horizontal);
 camera.position.copy(craft.position).add(cameraOffset);camera.position.y=Math.max(camera.position.y,height(camera.position.x,camera.position.z)+.6);
 cameraAim.set(x,y+.65,z);camera.lookAt(cameraAim);
 if(rain){rain.position.set(x,y-10,z);let p=rain.geometry.attributes.position;for(let i=0;i<p.count;i++){p.array[i*3+1]-=dt*(weather==='Snow'?2:15);if(p.array[i*3+1]<0)p.array[i*3+1]+=45}p.needsUpdate=true}
 const tx=beacon.position.x-x,tz=beacon.position.z-z,dist=Math.hypot(tx,tz),dir=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(Math.atan2(tx*hc-tz*hs,-(tx*hs+tz*hc))/(Math.PI/4))+8)%8];
 instruments.textContent='ALT '+Math.max(0,Math.round(y-touchdownFloor-1.36))+' m  ·  FUEL '+Math.ceil(fuel)+' L · WIND '+Math.round(gust*7)+' km/h';
 tip.textContent=noticeUntil>clock?notice:hoist?'Winching · maintain a steady hover':landing?'Landing at base…':grounded?(s.thrust?'Slide thrust toward + or hold E to take off':'Hold Lift (+) or E to take off'):dist<(aboard?8:pickupRadius)?(aboard?'Slow down and gently descend onto the helipad':y-gy>16?'Descend below 16 m to collect':y-gy<3?'Climb above the pickup to collect':(id%2?'Use Cargo (C)':'Use Winch (R)')+' to collect'):dir+'  '+(aboard?'Base helipad':'Pickup beacon')+' · '+Math.round(dist)+' m';
 if(!mapBody.hidden)updateMap();audio.update({grounded,climb:vy,speed:Math.hypot(vx,vz),yaw:Math.max(-1,Math.min(1,(s.yaw?controls.yaw:0)-motion.turnRate/1.8)),loaded:aboard||hoist>0,agl:Math.max(0,y-touchdownFloor-1.36)});renderer.render(scene,camera)}
 frame(last)
}
