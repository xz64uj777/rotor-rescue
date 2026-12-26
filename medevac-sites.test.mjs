import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from './assets/three.js';
import {buildMedevacHospital,buildMedevacClinic} from './medevac-sites.mjs';
import {medevacHospital,medevacClinic} from './medevac-chain.mjs';
import {fleetAirframe,fleetRotor} from './fleet-models.mjs';

function modelHelpers(scene,craft=scene){
 const materials=new Map(),cube=new T.BoxGeometry(1,1,1),orb=new T.SphereGeometry(1,16,12);
 const mesh=(g,c,x,y,z,p=craft)=>{if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,flatShading:true}));const m=new T.Mesh(g,materials.get(c));m.position.set(x,y,z);p.add(m);return m};
 const box=(c,x,y,z,w,h,d,p)=>{const m=mesh(cube,c,x,y,z,p);m.scale.set(w,h,d);return m;};
 const ell=(c,x,y,z,w,h,d,p)=>{const m=mesh(orb,c,x,y,z,p);m.scale.set(w,h,d);return m;};
 const tube=(p,a,b,r,c)=>{const v=new T.Vector3(...a),w=new T.Vector3(...b),d=w.clone().sub(v),m=mesh(new T.CylinderGeometry(r,r,d.length(),8),c,0,0,0,p);m.position.copy(v.addScaledVector(d,.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m;};
 return {scene,mesh,box,ell,tube,height:(x,z)=>8+Math.sin(x*.05)*.6+Math.cos(z*.07)*.5};
}
function verifySite(build,site,meshLimit){
 const scene=new T.Scene(),group=build(T,modelHelpers(scene),site);scene.updateMatrixWorld(true);
 const counts={mesh:0,light:0,emissive:0};
 group.traverse(object=>{
  if(object.isPointLight){counts.light++;assert.ok(object.intensity>0&&!object.castShadow);return;}
  if(!object.isMesh)return;
  counts.mesh++;if(object.material.isMeshBasicMaterial)counts.emissive++;
  const bounds=new T.Box3().setFromObject(object);
  assert.ok([bounds.min.x,bounds.min.y,bounds.min.z,bounds.max.x,bounds.max.y,bounds.max.z].every(Number.isFinite));
  const dx=Math.max(bounds.min.x-site.x,site.x-bounds.max.x,0),dz=Math.max(bounds.min.z-site.z,site.z-bounds.max.z,0);
  assert.ok(Math.hypot(dx,dz)>=12.5,'all structures, fixtures and props clear landing circle plus rotor margin');
 });
 assert.ok(counts.mesh>=15&&counts.mesh<=meshLimit,'lightweight visual geometry');
 assert.equal(counts.light,1);
 assert.ok(counts.emissive>=5,'night-readable roof/entrance and work lights');
 return counts;
}
test('field hospital ward and generator remain fully clear of transfer pad',()=>{
 const hospital=verifySite(buildMedevacHospital,medevacHospital,50);
 assert.ok(hospital.mesh>30);
});
test('coastal clinic is compact, lit and clear of the transfer pad',()=>{
 const clinic=verifySite(buildMedevacClinic,medevacClinic,35);
 assert.ok(clinic.mesh<40);
});
test('medical site meshes are placement-only and created only for medevac mission',()=>{
 const flight=readFileSync(new URL('./flight.js',import.meta.url),'utf8');
 const start=flight.indexOf(' if(medevacMission){\n  for(const p of medevacSites)');
 const end=flight.indexOf(' if(rescueMission||nightSearch){',start);
 assert.ok(start>=0&&end>start);
 const section=flight.slice(start,end);
 assert.match(section,/buildMedevacHospital\(T,siteHelpers,medevacHospital\)/);
 assert.match(section,/buildMedevacClinic\(T,siteHelpers,medevacClinic\)/);
 assert.doesNotMatch(section,/blocks\.push|medevacLanding\(/);
});
function fleetModel(id){
 const scene=new T.Scene(),craft=new T.Group(),details=new T.Group();scene.add(craft);craft.add(details);
 const h=modelHelpers(scene,craft);
 const fan=fleetAirframe(T,craft,details,id,{...h,rotor:(x,y,z,r)=>fleetRotor(T,craft,id,h,x,y,z,r)});
 assert.ok(fan.isGroup);
 return craft;
}
test('rescue fleet renders with a ducted H145, open-tail BK117 and wheeled A109',()=>{
 for(const id of [0,2,5,6,7]){
  const craft=fleetModel(id),meshes=[];
  craft.traverse(o=>{if(o.isMesh)meshes.push(o)});
  assert.equal(meshes.some(o=>o.geometry.type==='TorusGeometry'),id===6);
  if(id===7){
   const tires=meshes.filter(o=>o.geometry.type==='CylinderGeometry'&&Math.abs(o.position.y-o.geometry.parameters.radiusTop+1.36)<.001);
   assert.equal(tires.length,3);
  }
 }
});
