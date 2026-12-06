// Atlas H7: fictional utility helicopter, visually inspired by the Sikorsky S-92.
import {falconSurface,falconPoint} from './falcon-airframe.mjs?v=rotor83';
export const atlasSections=Object.assign([[-2.85,.08,.09,-.35],[-2.68,.52,.25,-.30],[-2.40,.92,.46,-.18],[-2.05,1.12,.70,-.04],[-1.60,1.23,.94,.01],[-.90,1.29,1.01,0],[.55,1.28,1,0],[1.35,1.24,.94,.02],[1.95,1.02,.78,.10],[2.40,.65,.54,.19],[2.72,.24,.26,.24]],{profile:.61,roofTaper:.12});
export const atlasRotor=[0,1.55,0,4.9];
export function buildAtlas(T,craft,details,{mesh,box,ell,tube,rotor}){
 const ivory=0xe9e7dc,red=0xb83b28,metal=0x8b9598,dark=0x29373c,glass=0x345766;
 const tau=2*Math.PI,S=atlasSections;
 const mat=(color,roughness=.45,metalness=.15)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
 const paint=mat(ivory),stripe=mat(red),seal=mat(dark,.65),window=mat(glass,.17,.4);
 function skin(sections,z0,z1,a0,a1,offset,material,closed=false){
  const data=falconSurface(sections,z0,z1,a0,a1,offset,closed);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(data.positions,3));g.setIndex(data.indices);g.computeVertexNormals();
  const m=new T.Mesh(g,material);craft.add(m);return m;
 }
 skin(S,-2.85,2.72,0,tau,0,paint,true);
 skin(S,-2.65,2.42,Math.PI+.20,tau-.20,.026,stripe);
 for(const [a,b] of [[.43,1.51],[1.63,2.71]]){
  skin(S,-2.48,-1.38,a,b,.030,seal);skin(S,-2.43,-1.43,a+.035,b-.035,.046,window);
 }
 for(const sign of [-1,1]){
  const angle=(a,b)=>sign>0?[a,b]:[Math.PI-b,Math.PI-a];
  for(const [z0,z1] of [[-1.42,-.67],[-.52,-.10],[.08,.50],[.66,1.08],[1.22,1.58]]){
   const [a,b]=angle(.05,z0<-.6?.73:.37);skin(S,z0,z1,a,b,.028,seal);const [c,d]=angle(.085,z0<-.6?.695:.335);skin(S,z0+.04,z1-.04,c,d,.043,window);
  }
  for(const z of [-1.18,-.27,1.70]){const [a,b]=angle(-.48,.63);skin(S,z,z+.022,a,b,.032,seal);}
  const [a,b]=angle(-.48,-.45);skin(S,-1.18,1.72,a,b,.032,seal);
  for(const z of [-.49,1.30]){const p=falconPoint(S,z,sign>0?-.25:Math.PI+.25,.055);box(metal,...p,.055,.055,.20,details);}
  ell(red,sign*1.08,-.55,1.15,.43,.26,1.03,craft);
  const nav=ell(sign<0?0xff3838:0x37ff7b,sign*1.31,-.41,.92,.10,.08,.12,details);nav.material=new T.MeshBasicMaterial({color:sign<0?0xff3838:0x37ff7b});
  // Independent twin turbine cowls, intakes and exhausts below the rotor plane.
  ell(ivory,sign*.61,1.01,.47,.48,.30,1.23,craft);
  ell(dark,sign*.61,1.04,-.61,.35,.19,.18,craft);
  const exhaust=mesh(new T.CylinderGeometry(.17,.21,.40,16),metal,sign*.61,1.02,1.54,details);exhaust.rotation.x=Math.PI/2;
  ell(dark,sign*.61,1.02,1.76,.15,.15,.035,details);
  for(let j=0;j<5;j++)box(dark,sign*.95,1.02,-.10+j*.12,.035,.10,.055,details);
  // Visual main gear in aft sponsons; unchanged ground datum.
  for(const z of [1.30]){
   tube(craft,[sign*.94,-.48,z],[sign*1.26,-1.03,z],.105,metal);
   tube(craft,[sign*.86,-.40,z+.24],[sign*1.26,-.89,z],.06,dark);
   const tyre=mesh(new T.CylinderGeometry(.34,.34,.25,18),dark,sign*1.26,-1.03,z,craft);tyre.rotation.z=Math.PI/2;
   const hub=mesh(new T.CylinderGeometry(.16,.16,.27,16),metal,sign*1.26,-1.03,z,details);hub.rotation.z=Math.PI/2;
  }
 }
 // S-92-style twin nose wheels under a centerline strut.
 tube(craft,[0,-.52,-1.95],[0,-1.03,-1.95],.085,metal);
 tube(craft,[-.25,-1.03,-1.95],[.25,-1.03,-1.95],.065,metal);
 for(const x of [-.16,.16]){const w=mesh(new T.CylinderGeometry(.34,.34,.18,18),dark,x,-1.03,-1.95,craft);w.rotation.z=Math.PI/2;}
 const boom=[[1.60,.47,.40,.30],[2.25,.45,.36,.30],[3.05,.32,.29,.37],[3.95,.25,.24,.45],[4.70,.18,.20,.57],[5.25,.11,.14,.68]];
 skin(boom,1.60,5.25,0,tau,0,stripe,true);
 const fin=[[4.20,.035,.10,.72],[4.55,.095,.47,1.02],[4.95,.10,.72,1.12],[5.25,.055,.63,1.16],[5.42,.025,.18,.87]];
 skin(fin,4.20,5.42,0,tau,0,stripe,true);
 for(const sign of [-1,1]){const wing=box(ivory,sign*.57,.58,3.90,1.14,.095,.55,craft);wing.rotation.y=sign*.12;}
 const mount=new T.Group();mount.position.set(.17,1.12,5.12);mount.rotation.z=-Math.PI/2;craft.add(mount);
 const fan=new T.Group();mount.add(fan);mesh(new T.CylinderGeometry(.12,.12,.19,12),metal,0,0,0,fan);
 for(let j=0;j<4;j++){const b=box(dark,.48,0,0,.96,.055,.12,fan);const a=j*Math.PI/2;b.position.set(.48*Math.cos(a),0,-.48*Math.sin(a));b.rotation.y=a;}
 tube(craft,[0,1.15,0],[0,1.52,0],.15,metal);
 rotor(...atlasRotor);
 tube(details,[0,.90,1.94],[0,1.26,2.04],.025,dark);
 return fan;
}
