import {showSpeaker} from './speaker.js';
import {flightControls} from './controls.js?v=rotor10';
import * as T from './assets/three.js';
export function fly(id,level,air,s,events){
 const field=document.querySelector('#flight');field.hidden=false;field.className=s.swapped?'swapped':'';
 field.innerHTML='<div class="hud"><div><b>'+level[0].toUpperCase()+'</b> <span id="stage"></span></div><div id="instruments"></div><button id="cameraView" aria-label="Change camera view">📷</button><button id="flightSoundToggle"></button><button id="flightOptions" aria-label="Flight options">Options</button><button id="pause" aria-label="Pause flight">Ⅱ</button></div><div class="flighttip"></div><div class="pad">'+[['↑','w'],['←','a'],['↓','s'],['→','d']].map(([n,k])=>'<button aria-label="Move '+({w:'forward',a:'left',s:'back',d:'right'})[k]+'" data-key="'+k+'">'+n+'</button>').join('')+'</div><div class="flightactions">'+[['Lift +','e'],['Descend −','q'],['Winch','r'],['Cargo','c']].map(([n,k])=>'<button data-key="'+k+'" class="'+(k==='r'||k==='c'?'accent':'')+'">'+n+'</button>').join('')+'</div>';
 let renderer;try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch{field.innerHTML='<div class="modalback"><section class="modal" style="color:#253029"><h2>3D graphics unavailable</h2><p class="copy">Open this game in a browser with WebGL enabled to fly.</p><button class="secondary">Operations deck</button></section></div>';field.querySelector('button').onclick=()=>{field.hidden=true;field.innerHTML=''};return}
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));field.prepend(renderer.domElement);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.1,900);let weather=s.weather==='Regional'?level[4]:s.weather;
 const sky=weather==='Storm'?0x788798:weather==='Fog'?0xb8c8c3:id===2?0xb3d7e0:0xbbd8e4;
 scene.background=new T.Color(sky);scene.fog=new T.FogExp2(sky,weather==='Fog'?.014:weather==='Storm'?.009:.0045);
 scene.add(new T.HemisphereLight(0xfff8e5,0x869985,2.3));const sun=new T.DirectionalLight(0xffedcd,2.8);sun.position.set(-35,72,30);scene.add(sun);
 const mats=new Map();function mat(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,flatShading:true}));return mats.get(c)}
 function mesh(g,c,x,y,z,p=scene){let m=new T.Mesh(g,mat(c));m.position.set(x,y,z);p.add(m);return m}
 const cube=new T.BoxGeometry(1,1,1),orb=new T.SphereGeometry(1,16,12),pine=new T.ConeGeometry(1,1,6);
 function box(c,x,y,z,w,h,d,p){let m=mesh(cube,c,x,y,z,p);m.scale.set(w,h,d);return m}
 function ell(c,x,y,z,w,h,d,p){let m=mesh(orb,c,x,y,z,p);m.scale.set(w,h,d);return m}
 function tube(p,a,b,r,c){let v=new T.Vector3(...a),w=new T.Vector3(...b),d=w.clone().sub(v);let m=mesh(new T.CylinderGeometry(r,r,d.length(),8),c,0,0,0,p);m.position.copy(v.addScaledVector(d,.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m}
 let seed=152+id;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 const target={x:0,z:-72};const baseGrade=id===3?0:id===2?3.3:6.6;
 // Keep the apron wider than the pad plus a full terrain-grid diagonal.
 function height(x,z){
  if(id===3)return 0;
  const natural=id===2&&x>28?-4:(Math.sin(x*.037+z*.027)*3+Math.cos(z*.065)*1.8+4.8)*(id===2?.5:1);
  const blend=T.MathUtils.smoothstep(Math.hypot(x,z),15,30);
  return T.MathUtils.lerp(baseGrade,natural,blend);
 }
 const terrain=new T.PlaneGeometry(480,480,120,120);terrain.rotateX(-Math.PI/2);let pos=terrain.attributes.position,cols=[];const col=new T.Color();for(let i=0;i<pos.count;i++){let x=pos.getX(i),z=pos.getZ(i),h=height(x,z);pos.setY(i,h);col.set(id===3?0x828b86:id===2&&x>28?0x499ca7:id===2?0xb3a976:id===1?0x69885e:0x929c79).multiplyScalar(.92+rand()*.15);cols.push(col.r,col.g,col.b)}terrain.setAttribute('color',new T.Float32BufferAttribute(cols,3));terrain.computeVertexNormals();scene.add(new T.Mesh(terrain,new T.MeshStandardMaterial({vertexColors:true,flatShading:true})));
 // Irregular rock faces share a single draw call across the mountain range.
 const ridgePositions=[],ridgeColors=[];
 for(let i=0;i<42;i++){
  let angle=i/42*Math.PI*2,r=215+rand()*75,cx=Math.cos(angle)*r,cz=Math.sin(angle)*r,h=35+rand()*(id===0?68:36),w=32+rand()*35;
  let rings=[],segments=9,tipOffset=(rand()-.5)*w*.65,profile=Array.from({length:segments},()=>.7+rand()*.55);
  for(let band=0;band<5;band++){let t=[0,.36,.63,.83,1][band],ring=[];
   for(let j=0;j<segments;j++){let ang=j/segments*Math.PI*2+.11*band,rad=w*(1-t)*profile[j]*(.85+rand()*.3);
    ring.push([cx+Math.cos(ang)*rad+tipOffset*t,h*t-4+(band>0&&band<4?(rand()-.5)*h*.13:0),cz+Math.sin(ang)*rad])}rings.push(ring)}
  for(let band=0;band<4;band++)for(let j=0;j<segments;j++){let k=(j+1)%segments;
   for(let tri of [[rings[band][j],rings[band+1][j],rings[band][k]],[rings[band][k],rings[band+1][j],rings[band+1][k]]]){
    ridgePositions.push(...tri.flat());col.set(id===0&&band>=2?(band===3?0xe2eded:rand()>.33?0xcbd8d7:0x869499):band===0?0x687f78:0x80908d).multiplyScalar(.86+rand()*.16);
    for(let q=0;q<3;q++)ridgeColors.push(col.r,col.g,col.b)
   }
  }
 }
 const ridges=new T.BufferGeometry();ridges.setAttribute('position',new T.Float32BufferAttribute(ridgePositions,3));ridges.setAttribute('color',new T.Float32BufferAttribute(ridgeColors,3));ridges.computeVertexNormals();scene.add(new T.Mesh(ridges,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true})));
 // Instance the forest canopy to keep the scene inexpensive on touch devices.
 const trees=[],blocks=[];for(let i=0;i<1100;i++){let x=(rand()-.5)*345,z=(rand()-.55)*330;if(Math.abs(x)<11&&z<19&&z>-91||id===2&&x>25)continue;let h=3+rand()*8;if(id===3){if(i%7===0)blocks.push({x,z,h:h*1.8})}else trees.push({x,z,h})}
 const dummy=new T.Object3D();for(let j=0;j<2;j++){let inst=new T.InstancedMesh(pine,mat(j?0x3e6859:0x355c4d),trees.length);trees.forEach(({x,z,h},i)=>{dummy.position.set(x,height(x,z)+h*(j?.68:.43),z);dummy.scale.set(h*(j?.23:.32),h*(j?.65:.8),h*(j?.23:.32));dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix)});scene.add(inst)}
 blocks.forEach(({x,z,h})=>{box(0x768b91,x,h/2,z,7,h,6);box(0xaac0c2,x,h,z,7.3,.5,6.3)});
 if(id<3){
  const count=id===0?220:80,stones=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),mat(id===2?0xa89e84:0x8c918a),count);
  for(let i=0;i<count;i++){let sx=(rand()-.5)*230,sz=(rand()-.52)*220;if(Math.abs(sx)<11)sx+=sx<0?-13:13;let radius=.4+rand()*1.8;dummy.position.set(sx,height(sx,sz),sz);dummy.scale.set(radius*1.4,radius*.67,radius);dummy.rotation.set(rand()*.2,rand()*6,rand()*.2);dummy.updateMatrix();stones.setMatrixAt(i,dummy.matrix)}scene.add(stones)
 }
 const baseY=baseGrade+.25,padTop=baseY+.25;mesh(new T.CylinderGeometry(7.5,8,.5,32),0x536360,0,baseY,0);
 let ring=mesh(new T.RingGeometry(6.2,6.55,48),0xf2e6a7,0,baseY+.27,0);ring.rotation.x=-Math.PI/2;
 for(let x of [-1.4,1.4])box(0xfff3d3,x,baseY+.29,0,.65,.05,4.4);box(0xfff3d3,0,baseY+.31,0,2.9,.05,.65);
 box(0xbaad90,-13,3+height(-13,0),0,7,5,9);box(0x5d6c65,-13,5.8+height(-13,0),0,8,.5,10);
 const gy=height(target.x,target.z);let payload=new T.Group();scene.add(payload);payload.position.set(0,gy,target.z);
 if(id%2){box(0xbd7837,0,.75,0,2.1,1.5,1.7,payload);for(let x of [-.65,.65])box(0x403f35,x,.76,0,.18,1.54,1.74,payload)}else{ell(0xe8b28a,0,1.85,0,.33,.35,.32,payload);box(0xf18a24,0,1.05,0,.7,.94,.48,payload);for(let x of [-.22,.22])box(0x29434b,x,.34,0,.23,.72,.27,payload);tube(payload,[-.3,1.4,0],[-.75,1.95,0],.13,0xe18a37);tube(payload,[.3,1.4,0],[.76,1.77,0],.13,0xe18a37)}
 const beacon=new T.Group();scene.add(beacon);let marker=mesh(new T.TorusGeometry(3.5,.13,6,44),0xff8b2e,0,.18,0,beacon);marker.rotation.x=Math.PI/2;let beaconTop=mesh(new T.OctahedronGeometry(1),0xff8428,0,6,0,beacon);beacon.position.set(0,gy,target.z);
 const craft=new T.Group();scene.add(craft);const orange=s.craft===2?0xd45332:0xec752b,ivory=0xf0ead3,glass=0x244955,black=0x363c3a;ell(ivory,0,0,0,1.16,1,2,craft);ell(glass,0,.18,-.73,1.14,.89,1.4,craft);ell(orange,0,-.54,-.02,1.17,.56,1.92,craft);ell(orange,0,.8,.3,.69,.44,1.15,craft);
 for(let x of [-1,1]){tube(craft,[x*.8,-.56,-.8],[x*1.1,-1.35,-.8],.08,black);tube(craft,[x*.8,-.5,.85],[x*1.1,-1.35,.85],.08,black);tube(craft,[x*1.1,-1.35,-1.65],[x*1.1,-1.35,1.5],.09,black);tube(craft,[x*1.1,-1.35,-1.65],[x*1.1,-1.1,-1.9],.09,black)}
 const rotors=[];function rotor(x,y,z,r){let group=new T.Group();craft.add(group);group.position.set(x,y,z);for(let a=0;a<2;a++){let b=box(black,0,0,0,r*2,.045,.15,group);b.rotation.y=a*Math.PI/2}rotors.push(group)}
 if(s.craft===1){for(let x of [-1,1])for(let z of [-1,1]){tube(craft,[0,.2,0],[x*2.3,.65,z*1.8],.16,orange);rotor(x*2.3,.85,z*1.8,1.65)}}else{tube(craft,[0,.03,1],[0,.58,5.1],.27,orange);box(orange,0,1.03,4.85,.17,1.3,.8,craft);box(ivory,0,.54,3.7,2.3,.12,.52,craft);tube(craft,[0,.9,0],[0,1.52,0],.12,black);rotor(0,1.55,0,s.craft===2?4.9:4.35);let tail=box(black,.18,.95,5,.09,1.9,.13,craft);tail.rotation.x=.7}
 // The hoist cable lives in world space so it hangs independently of aircraft attitude.
 const hoistMount=new T.Vector3(0,-.85,0),anchor=new T.Vector3(),hook=new T.Vector3(),cableDelta=new T.Vector3(),upAxis=new T.Vector3(0,1,0),pickupStart=new T.Vector3();
 const harnessHeight=id%2?1.48:1.42;
 let rope=box(0x383f38,0,0,0,.055,1,.055,scene);rope.visible=false;craft.rotation.order='YXZ';let rain=null;function applyWeather(){weather=s.weather==='Regional'?level[4]:s.weather;const sky=weather==='Storm'?0x788798:weather==='Fog'?0xb8c8c3:id===2?0xb3d7e0:0xbbd8e4;scene.background.set(sky);scene.fog.color.set(sky);scene.fog.density=weather==='Fog'?.014:weather==='Storm'?.009:.0045;if(rain){scene.remove(rain);rain.geometry.dispose();rain.material.dispose();rain=null;}if(['Rain','Storm','Snow'].includes(weather)){let pts=[];for(let i=0;i<450;i++)pts.push((rand()-.5)*80,rand()*45,(rand()-.5)*80);let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));rain=new T.Points(g,new T.PointsMaterial({color:0xf1f6f4,size:weather==='Snow'?.17:.09}));scene.add(rain)}}applyWeather();
 let x=0,z=0,y=padTop+1.36,vx=0,vz=0,vy=0,fuel=air[1]+s.upgrade*20,grounded=true,aboard=false,hoist=0,landing=false,paused=false,ended=false,clock=0,last=performance.now(),notice='',noticeUntil=0,raf;
 const keys=new Set(),tip=field.querySelector('.flighttip'),instruments=field.querySelector('#instruments');const audio=new Audio('assets/rotor-loop.wav');
 audio.loop=true;audio.volume=.75;audio.preservesPitch=false;
 const speaker=field.querySelector('#flightSoundToggle');
 function syncAudio(){
  showSpeaker(speaker,s.audio);
  if(!s.audio||paused){audio.pause();return}
  if(audio.paused)audio.play().catch(()=>{});
 }
 speaker.onclick=()=>{s.audio=!s.audio;events.save();syncAudio()};
 const winch=field.querySelector(id%2?'[data-key=c]':'[data-key=r]');field.querySelector(id%2?'[data-key=r]':'[data-key=c]').remove();winch.classList.add('winch-control');field.append(winch);
 const map=document.createElement('div');map.className='flightmap';map.innerHTML='<button type="button" aria-expanded="false" aria-controls="flightMapBody">Map ▾</button><div id="flightMapBody" hidden><svg viewBox="0 0 240 255" role="img" aria-label="Flight map showing base, pickup and aircraft"><rect width="240" height="255" fill="#253a33"/><g id="mapTerrain"></g><path d="M120 165V93" stroke="#f3e2b4" stroke-dasharray="4 5" opacity=".6"/><circle cx="120" cy="165" r="8" fill="#e9dfab" stroke="#fff"/><text x="120" y="168" text-anchor="middle" font-size="9" fill="#21332b">H</text><text x="132" y="169" font-size="10" fill="white">Base</text><g id="mapPickup"><circle cx="120" cy="93" r="6" fill="#ff8c39"/><text x="130" y="96" font-size="10" fill="white">Pickup</text></g><path id="mapAircraft" d="M0 -8L6 6 0 3 -6 6Z" fill="#8fe9ff" stroke="#10222b" stroke-width="1.4"/><text x="8" y="15" fill="white" font-size="10">N ↑</text></svg><small>▲ Aircraft · H Base · ● Pickup</small></div>';field.append(map);const mapBody=map.querySelector('#flightMapBody'),mapButton=map.querySelector('button'),mapAircraft=map.querySelector('#mapAircraft'),mapPickup=map.querySelector('#mapPickup');let terrainMarkup='';for(let mz=-165;mz<90;mz+=10){for(let mx=-120;mx<120;mx+=10){const h=height(mx+5,mz+5),light=Math.round(Math.max(19,Math.min(53,24+h*1.1)));terrainMarkup+='<rect x="'+(mx+120)+'" y="'+(mz+165)+'" width="10" height="10" fill="hsl(125 18% '+light+'%)"/>'}}map.querySelector('#mapTerrain').innerHTML=terrainMarkup;mapButton.onclick=()=>{mapBody.hidden=!mapBody.hidden;mapButton.setAttribute('aria-expanded',String(!mapBody.hidden));mapButton.textContent=mapBody.hidden?'Map ▾':'Map ▴'};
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
 let controls=flightControls(field,s,msg);let controlConfig=[s.tilt,s.thrust,s.yaw,s.swapped].join(',');
 function stop(){field.removeEventListener('pointerdown',syncAudio,true);controls.stop();ended=true;cancelAnimationFrame(raf);window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur);window.removeEventListener('resize',size);document.removeEventListener('visibilitychange',visibility);audio.pause();audio.removeAttribute('src');audio.load();let geos=new Set(),materials=new Set();scene.traverse(o=>{if(o.geometry)geos.add(o.geometry);if(o.material)materials.add(o.material)});geos.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());renderer.dispose();renderer.forceContextLoss();field.innerHTML='';field.hidden=true}
 function finish(ok,reason){stop();events.finish(ok,reason)}
 function pause(options=false){if(paused||ended)return;paused=true;keys.clear();controls.reset();audio.pause();(options===true?events.options:events.pause)(()=>{const next=[s.tilt,s.thrust,s.yaw,s.swapped].join(',');if(next!==controlConfig){controls.stop();field.classList.toggle('swapped',s.swapped);controls=flightControls(field,s,msg);controlConfig=next}else controls.reset();const nextWeather=s.weather==='Regional'?level[4]:s.weather;if(nextWeather!==weather)applyWeather();paused=false;last=performance.now();syncAudio()},stop)}
 function blur(){keys.clear();pause()}function visibility(){if(document.hidden)blur()}
 function action(k){if(paused||ended)return;if(k!=='r'&&k!=='c')return;if(aboard||hoist)return;if(k!==(id%2?'c':'r')){msg(id%2?'Use Cargo to attach the supply crate.':'Use Winch to retrieve the survivor.');return}if(Math.hypot(x,z-target.z)>8){msg('Fly to the orange pickup beacon.');return}if(y-gy>16||y-gy<3){msg('Hover between 3 and 16 m above the pickup.');return}if((id%2?260:80)>air[2]){msg('Aircraft lift capacity exceeded.');return}hoist=2;pickupStart.copy(payload.position);vx=vz=vy=0;rope.visible=true}
 function down(e){if(paused||ended)return;let k=({ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'})[e.key]||e.key.toLowerCase();if('wasdqerc'.split('').includes(k)){e.preventDefault();keys.add(k);if(!e.repeat)action(k)}if(k==='p'||k==='escape'){e.preventDefault();pause()}}
 function up(e){keys.delete(({ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'})[e.key]||e.key.toLowerCase())}
 window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',blur);document.addEventListener('visibilitychange',visibility);field.querySelector('#pause').onclick=()=>pause();field.querySelector('#flightOptions').onclick=()=>pause(true);
 field.querySelectorAll('[data-key]').forEach(b=>{let k=b.dataset.key;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(k);action(k)};b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>keys.delete(k)});
 function size(){renderer.setSize(field.clientWidth,field.clientHeight,false);camera.aspect=field.clientWidth/field.clientHeight;camera.updateProjectionMatrix()}size();window.addEventListener('resize',size);
 const shadow=mesh(new T.CircleGeometry(1,28),0x536354,0,.1,0);shadow.rotation.x=-Math.PI/2;
 let slowFrames=0;const cameraOffset=new T.Vector3(),cameraAim=new T.Vector3();function frame(now){if(ended)return;raf=requestAnimationFrame(frame);if(paused)return;let elapsed=(now-last)/1000;if(elapsed>.055&&++slowFrames>=8&&renderer.getPixelRatio()>.65){renderer.setPixelRatio(Math.max(.65,renderer.getPixelRatio()*.8));slowFrames=0}let dt=Math.min(.085,Math.max(0,elapsed));last=now;clock+=dt;const floor=Math.hypot(x,z)<=7.5?padTop:height(x,z),alt=y-floor-1.36;
 if((keys.has('e')||controls.thrust>0)&&!landing)grounded=false;let moving=!grounded&&!landing&&!hoist,blend=1-Math.exp(-dt*(s.craft===1?4.4:s.craft===2?2.1:3.2)),speed=air[3]/12*(aboard?1-(id%2?260:80)/air[2]*.22:1);
 let dx=(controls.x+(Number(keys.has('d'))-Number(keys.has('a')))*s.sensitivity)*(s.invertX?-1:1),dz=(controls.z+(Number(keys.has('s'))-Number(keys.has('w')))*s.sensitivity)*(s.invertZ?-1:1),norm=Math.max(1,Math.hypot(dx,dz));
 // Manual yaw uses aircraft-relative cyclic input. Auto-heading keeps world-relative input to avoid steering feedback.
 if(s.yaw)craft.rotation.y-=controls.yaw*dt*1.8;
 const heading=craft.rotation.y,cs=Math.cos(heading),sn=Math.sin(heading);
 const worldX=s.yaw?dx*cs+dz*sn:dx,worldZ=s.yaw?-dx*sn+dz*cs:dz;
 vx+=((moving?worldX/norm*speed:0)-vx)*blend;vz+=((moving?worldZ/norm*speed:0)-vz)*blend;let climb=(controls.thrust+Number(keys.has('e'))-Number(keys.has('q')))*7;vy+=((landing?-2.3:moving?climb:0)-vy)*blend;
 if(landing){x*=Math.exp(-dt*2);z*=Math.exp(-dt*2)}if(weather==='Storm'&&moving)vx+=Math.sin(clock)*dt*.7;
 x=T.MathUtils.clamp(x+vx*dt,-120,120);z=T.MathUtils.clamp(z+vz*dt,-165,90);y=Math.min(80,y+vy*dt);
 const touchdownFloor=Math.hypot(x,z)<=7.5?padTop:height(x,z);if(!grounded&&y<=touchdownFloor+1.36&&vy<=0){if(vy<-3.5||Math.hypot(vx,vz)>4){finish(false,'Terrain impact. Slow down and descend gently for a controlled touchdown.');return}grounded=true;y=touchdownFloor+1.36;vx=vz=vy=0;if(Math.hypot(x,z)<=7.5){if(aboard){finish(true,'Safe delivery at base. Dispatch has cleared your aircraft for its next flight.');return}msg('Back at base. The pickup is still waiting.')}else msg('Landed away from base. Lift off to continue.')}
 if(moving&&trees.some(t=>Math.abs(x-t.x)<t.h*.15&&Math.abs(z-t.z)<t.h*.15&&y<height(t.x,t.z)+t.h*.94)){finish(false,'Tree strike. Climb above the canopy or follow the open corridor to the beacon.');return}
 if(moving&&blocks.some(b=>Math.abs(x-b.x)<4.1&&Math.abs(z-b.z)<3.7&&y<b.h+1)){finish(false,'Building impact. Climb above the rooftops before crossing the city.');return}
 if(!grounded)fuel-=dt*(1+(aboard?.18:0));if(fuel<=0){finish(false,'Fuel exhausted before safe delivery. Follow the beacon directly or fit an auxiliary fuel tank.');return}
 craft.position.set(x,y,z);
 if(!s.yaw&&Math.hypot(vx,vz)>1){let turn=Math.atan2(-vx,-vz)-craft.rotation.y;craft.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*3))}
 const hc=Math.cos(craft.rotation.y),hs=Math.sin(craft.rotation.y);
 craft.rotation.z=-(vx*hc-vz*hs)*.018;craft.rotation.x=(vx*hs+vz*hc)*.016;
 if(hoist){hoist=Math.max(0,hoist-dt);const t=T.MathUtils.smoothstep(1-hoist/2,0,1);craft.updateMatrixWorld(true);anchor.copy(hoistMount);craft.localToWorld(anchor);
  payload.position.set(T.MathUtils.lerp(pickupStart.x,anchor.x,t),T.MathUtils.lerp(pickupStart.y,anchor.y-harnessHeight-.15,t),T.MathUtils.lerp(pickupStart.z,anchor.z,t));
  hook.copy(payload.position);hook.y+=harnessHeight;cableDelta.subVectors(hook,anchor);rope.position.copy(anchor).addScaledVector(cableDelta,.5);rope.scale.y=Math.max(.001,cableDelta.length());if(cableDelta.lengthSq()>1e-8)rope.quaternion.setFromUnitVectors(upAxis,cableDelta.normalize());
  if(!hoist){aboard=true;payload.visible=rope.visible=false;beacon.position.set(0,baseY+.3,0);msg('Pickup secured. Return to base.')}
 }rotors.forEach(r=>r.rotation.y+=dt*23);beaconTop.rotation.y+=dt;beaconTop.position.y=5.5+Math.sin(clock*2)*.5;shadow.position.set(x,floor+.04,z);shadow.scale.set(1.8,2.7,1);
 const [,cx,cy,cz]=views[viewIndex],radius=Math.hypot(cx,cy,cz)*zoom,azimuth=Math.atan2(cx,cz)+craft.rotation.y+orbitYaw,elevation=T.MathUtils.clamp(Math.atan2(cy,Math.hypot(cx,cz))+orbitPitch,.08,1.54),horizontal=radius*Math.cos(elevation);
 cameraOffset.set(Math.sin(azimuth)*horizontal,radius*Math.sin(elevation),Math.cos(azimuth)*horizontal);
 camera.position.copy(craft.position).add(cameraOffset);camera.position.y=Math.max(camera.position.y,height(camera.position.x,camera.position.z)+.6);
 cameraAim.set(x,y+.65,z);camera.lookAt(cameraAim);
 if(rain){rain.position.set(x,y-10,z);let p=rain.geometry.attributes.position;for(let i=0;i<p.count;i++){p.array[i*3+1]-=dt*(weather==='Snow'?2:15);if(p.array[i*3+1]<0)p.array[i*3+1]+=45}p.needsUpdate=true}
 const tx=beacon.position.x-x,tz=beacon.position.z-z,dist=Math.hypot(tx,tz),dir=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(Math.atan2(tx*hc-tz*hs,-(tx*hs+tz*hc))/(Math.PI/4))+8)%8];
 instruments.textContent='ALT '+Math.max(0,Math.round(alt))+' m  ·  FUEL '+Math.ceil(fuel)+' L';
 tip.textContent=noticeUntil>clock?notice:hoist?'Retrieving payload…':landing?'Landing at base…':grounded?(s.thrust?'Slide thrust toward + or hold E to take off':'Hold Lift (+) or E to take off'):dist<8?(aboard?'Slow down and gently descend onto the helipad':y-gy>16?'Descend below 16 m to collect':y-gy<3?'Climb above the pickup to collect':(id%2?'Use Cargo (C)':'Use Winch (R)')+' to collect'):dir+'  '+(aboard?'Base helipad':'Pickup beacon')+' · '+Math.round(dist)+' m';
 if(!mapBody.hidden){mapAircraft.setAttribute('transform','translate('+(x+120)+' '+(z+165)+') rotate('+(-craft.rotation.y*180/Math.PI)+')');mapPickup.style.opacity=aboard?'.25':'1'}audio.playbackRate=grounded?.93:1.01+vy*.006;renderer.render(scene,camera)}
 frame(last)
}
