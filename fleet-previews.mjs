// Static previews from the exact same mesh builders as flight. One temporary renderer,
// no animation loop, no permanent extra WebGL context. Old art remains as a fallback.
import * as T from './assets/three.js';
import {fleetAirframe,fleetRotor,falconSkids} from './fleet-models.mjs?v=medevac-polish2';
// Chinook uses dedicated realistic artwork, not the simplified flight mesh.
const cache=new Map([[3,'assets/chinook.webp?v=rotor84']]);
let scheduled=false,unavailable=false;
function release(root){
 const geometries=new Set(),materials=new Set();
 root.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);});
 geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());
}
function thumbnail(renderer,id){
 const scene=new T.Scene(),craft=new T.Group(),details=new T.Group();
 scene.background=new T.Color(0xdce3e5);scene.add(craft);craft.add(details);
 const materials=new Map(),cube=new T.BoxGeometry(1,1,1),orb=new T.SphereGeometry(1,24,16);
 const mesh=(g,c,x,y,z,p=craft)=>{if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,flatShading:true}));const m=new T.Mesh(g,materials.get(c));m.position.set(x,y,z);p.add(m);return m;};
 const box=(c,x,y,z,w,h,d,p)=>{const m=mesh(cube,c,x,y,z,p);m.scale.set(w,h,d);return m;};
 const ell=(c,x,y,z,w,h,d,p)=>{const m=mesh(orb,c,x,y,z,p);m.scale.set(w,h,d);return m;};
 const tube=(p,a,b,r,c)=>{const v=new T.Vector3(...a),w=new T.Vector3(...b),d=w.clone().sub(v);const m=mesh(new T.CylinderGeometry(r,r,d.length(),8),c,0,0,0,p);m.position.copy(v.addScaledVector(d,.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m;};
 const rotor=(x,y,z,r)=>{const g=fleetRotor(T,craft,id,{mesh,box,tube},x,y,z,r);g.rotation.y=.25;return g;};
 try{
  if(id===0)falconSkids(craft,tube);
  fleetAirframe(T,craft,details,id,{mesh,box,ell,tube,rotor});
  ell(0x303a3e,0,-.92,-.9,.22,.22,.25,craft);
  const lamp=ell(0xfff1bb,0,-1.08,-.93,.15,.07,.17,craft);lamp.material=new T.MeshBasicMaterial({color:0xfff1bb});
  scene.add(new T.HemisphereLight(0xf3faff,0x7b7770,2.0));
  const key=new T.DirectionalLight(0xfff2da,2.65);key.position.set(-5,9,-7);scene.add(key);
  const fill=new T.DirectionalLight(0xc3defb,1.0);fill.position.set(5,4,7);scene.add(fill);
  craft.updateMatrixWorld(true);
  const bounds=new T.Box3().setFromObject(craft),center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
  const aspect=720/420,camera=new T.OrthographicCamera(-aspect,aspect,1,-1,.1,100);
  camera.position.copy(center).add(new T.Vector3(1,.53,-.85).normalize().multiplyScalar(26));camera.lookAt(center);camera.updateMatrixWorld(true);
  let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
  // Fit actual visible vertices, including the stationary rotor blades.
  craft.traverse(o=>{const pos=o.geometry?.getAttribute('position');if(!pos||!o.visible)return;
   const v=new T.Vector3();for(let j=0;j<pos.count;j++){v.fromBufferAttribute(pos,j).applyMatrix4(o.matrixWorld).applyMatrix4(camera.matrixWorldInverse);minX=Math.min(minX,v.x);maxX=Math.max(maxX,v.x);minY=Math.min(minY,v.y);maxY=Math.max(maxY,v.y);}
  });
  const half=Math.max((maxX-minX)/aspect,maxY-minY)*.59;
  if(!Number.isFinite(half)||half<=0)throw Error('Empty model');
  const cx=(minX+maxX)/2,cy=(minY+maxY)/2;
  camera.left=cx-aspect*half;camera.right=cx+aspect*half;camera.top=cy+half;camera.bottom=cy-half;camera.updateProjectionMatrix();
  renderer.render(scene,camera);return renderer.domElement.toDataURL('image/webp',.88);
 }finally{release(scene);}
}
export function refreshFleetPreviews(root=document){
 const cards=[...root.querySelectorAll('[data-fleet-preview]')];
 const apply=()=>{for(const el of root.querySelectorAll('[data-fleet-preview]')){const uri=cache.get(Number(el.dataset.fleetPreview));if(uri){el.style.backgroundImage='url("'+uri+'")';el.style.setProperty('background-size','contain','important');el.style.backgroundRepeat='no-repeat';}}};
 apply();
 if(unavailable||scheduled||!cards.some(el=>!cache.has(Number(el.dataset.fleetPreview))))return;
 scheduled=true;
 requestAnimationFrame(()=>{
  scheduled=false;
  const missing=[...new Set([...root.querySelectorAll('[data-fleet-preview]')].map(el=>Number(el.dataset.fleetPreview)))].filter(id=>!cache.has(id));
  if(!missing.length)return;
  let renderer;
  try{renderer=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'low-power'});renderer.setPixelRatio(1);renderer.setSize(720,420,false);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
   for(const id of missing){try{cache.set(id,thumbnail(renderer,id));}catch{cache.set(id,null);}}
  }catch{unavailable=true;}finally{if(renderer){renderer.dispose();renderer.forceContextLoss();}}
  apply();
 });
}
