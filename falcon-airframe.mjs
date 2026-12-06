// Falcon H1: visual-only airframe. Coordinates retain the original flight origin,
// skid clearance, rotor radius, cockpit camera and centreline hoist mount.
export const falconSections=[
 [-2.55,.045,.06,.12],[-2.35,.52,.49,.10],[-2.05,.85,.72,.08],
 [-1.65,1.04,.86,.04],[-1.15,1.14,.98,.02],[-.45,1.19,1,0],
 [.35,1.17,.94,.02],[1.05,1.01,.79,.04],[1.65,.73,.59,.08],
 [2.05,.42,.36,.15],[2.25,.12,.13,.18]
];
const tau=Math.PI*2;
const lerp=(a,b,t)=>a+(b-a)*t;
export function falconPoint(sections,z,theta,offset=0){
 const first=sections[0],last=sections[sections.length-1];
 z=Math.max(first[0],Math.min(last[0],z));
 let i=1;while(i<sections.length-1&&sections[i][0]<z)i++;
 const a=sections[i-1],b=sections[i],t=(z-a[0])/(b[0]-a[0]);
 return [(lerp(a[1],b[1],t)+offset)*Math.cos(theta),
 lerp(a[3],b[3],t)+(lerp(a[2],b[2],t)+offset)*Math.sin(theta),z];
}
// Align patch rows with the fuselage stations to avoid floating glass and seams.
export function falconSurface(sections,z0,z1,a0,a1,offset=0,closed=false){
 const zs=[z0,...sections.map(s=>s[0]).filter(z=>z>z0&&z<z1),z1];
 const n=Math.max(2,Math.ceil((a1-a0)/(tau/48))),positions=[],indices=[];
 for(const z of zs)for(let j=0;j<=n;j++)positions.push(...falconPoint(sections,z,lerp(a0,a1,j/n),offset));
 for(let k=0;k<zs.length-1;k++)for(let j=0;j<n;j++){
  const a=k*(n+1)+j,b=a+1,d=a+n+1,e=d+1;indices.push(a,b,d,b,e,d);
 }
 if(closed){
  for(const end of [0,zs.length-1]){
   const center=positions.length/3,z=zs[end];
   positions.push(0,falconPoint(sections,z,0)[1],z);
   for(let j=0;j<n;j++){const a=end*(n+1)+j,b=a+1;indices.push(...(end?[center,a,b]:[center,b,a]));}
  }
 }
 return {positions,indices};
}
export function buildFalcon(T,craft,details,{box,ell,tube,mesh,rotor}){
 const paint=0xf0eadc,orange=0xe86d25,metal=0x777f80,dark=0x29383d,glass=0x365866;
 const material=(color,roughness=.46,metalness=.12)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
 const skin=material(paint),stripe=material(orange),window=material(glass,.17,.38),seal=material(dark,.65,.05);
 function surface(sections,z0,z1,a0,a1,offset,mat,closed=false,parent=craft){
  const {positions,indices}=falconSurface(sections,z0,z1,a0,a1,offset,closed);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();
  const m=new T.Mesh(g,mat);parent.add(m);return m;
 }
 const S=falconSections;
 surface(S,-2.55,2.25,0,tau,0,skin,true);
 surface(S,-2.35,2.13,Math.PI+.23,tau-.23,.028,stripe);
 // Four fitted windshield panels, divided by painted frames.
 for(const [a,b] of [[.16,.77],[.84,1.51],[1.63,2.30],[2.37,2.98]]){
  surface(S,-2.33,-.94,a,b,.027,seal);
  surface(S,-2.29,-.99,a+.032,b-.032,.044,window);
 }
 // Separate pilot and passenger glazing, recessed-looking door seals and handles.
 for(const sign of [-1,1]){
  const angle=(a,b)=>sign>0?[a,b]:[Math.PI-b,Math.PI-a];
  for(const [z0,z1] of [[-.82,-.08],[.08,.92]]){
   const [a,b]=angle(.04,.57);surface(S,z0,z1,a,b,.027,seal);
   const [c,d]=angle(.075,.535);surface(S,z0+.045,z1-.045,c,d,.043,window);
  }
  const [a,b]=angle(-.40,-.375);surface(S,-.87,1.0,a,b,.029,seal);
  for(const zz of [-.87,1.0]){
   const [c,d]=angle(-.40,.60);surface(S,zz,zz+.025,c,d,.030,seal);
  }
  const p=falconPoint(S,.74,sign>0?-.22:Math.PI+.22,.055);
  box(metal,p[0],p[1],p[2],.065,.065,.24,details);
  const lamp=ell(sign<0?0xff3435:0x33ff83,sign*1.12,-.32,.84,.09,.09,.12,craft);
  lamp.material=new T.MeshBasicMaterial({color:sign<0?0xff3435:0x33ff83});
 }
 // Low-profile engine fairing and screened intake. Rotor centre stays unchanged.
 ell(orange,0,.86,.28,.66,.39,1.14,craft);
 ell(dark,0,.99,-.48,.42,.19,.22,craft);
 for(const sign of [-1,1]){
  const exhaust=mesh(new T.CylinderGeometry(.12,.16,.35,12),metal,sign*.48,.91,1.12,details);exhaust.rotation.x=Math.PI/2;
  ell(dark,sign*.48,.91,1.31,.115,.115,.035,details);
  for(let j=0;j<4;j++)box(dark,sign*.56,1.0,.03+j*.14,.035,.12,.06,details);
 }
 const tail=[[1.40,.42,.37,.22],[2.05,.38,.33,.23],[2.7,.29,.26,.30],[3.6,.22,.22,.40],[4.5,.16,.19,.49],[5.1,.11,.15,.56]];
 surface(tail,1.4,5.1,0,tau,0,stripe,true);
 // Tapered vertical fin and narrow horizontal stabilizer.
 const fin=[[4.08,.035,.12,.65],[4.45,.078,.50,.95],[4.83,.075,.74,1.08],[5.14,.045,.66,1.03],[5.27,.025,.24,.78]];
 surface(fin,4.08,5.27,0,tau,0,stripe,true);
 for(const sign of [-1,1]){
  const stab=box(paint,sign*.57,.49,3.73,1.14,.10,.52,craft);stab.rotation.y=sign*.12;
  box(orange,sign*1.04,.49,3.78,.21,.105,.48,craft);
 }
 const mount=new T.Group();mount.position.set(.16,1.02,4.97);mount.rotation.z=-Math.PI/2;craft.add(mount);
 const fan=new T.Group();mount.add(fan);
 mesh(new T.CylinderGeometry(.11,.11,.19,12),metal,0,0,0,fan);
 for(let j=0;j<2;j++){const b=box(dark,0,0,0,1.72,.05,.12,fan);b.rotation.y=j*Math.PI/2;}
 tube(craft,[0,1.03,0],[0,1.52,0],.11,metal);
 rotor(0,1.55,0,4.35);
 tube(details,[0,.80,1.4],[0,1.16,1.52],.022,dark);
 tube(details,[0,-.78,-1.7],[0,-.98,-1.9],.025,dark);
 return fan;
}
