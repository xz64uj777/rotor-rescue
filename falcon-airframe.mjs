// Falcon H1: visual-only airframe. Coordinates retain the original flight origin,
// skid clearance, rotor radius, cockpit camera and centreline hoist mount.
export const falconSections=[
 [-2.55,.045,.055,-.34],[-2.35,.43,.22,-.27],[-2.05,.65,.43,-.19],
 [-1.65,.76,.66,-.08],[-1.15,.84,.87,.02],[-.45,.86,.94,.02],
 [.35,.85,.91,.01],[1.05,.79,.77,.02],[1.65,.58,.53,.08],
 [2.05,.34,.32,.15],[2.25,.12,.13,.18]
];
const tau=Math.PI*2;
const lerp=(a,b,t)=>a+(b-a)*t;
export function falconPoint(sections,z,theta,offset=0){
 const first=sections[0],last=sections[sections.length-1];
 z=Math.max(first[0],Math.min(last[0],z));
 let i=1;while(i<sections.length-1&&sections[i][0]<z)i++;
 const a=sections[i-1],b=sections[i],t=(z-a[0])/(b[0]-a[0]);
 // Slightly squared cabin cross-section, with a narrower roof and rounder nose.
 const c=Math.cos(theta),q=Math.sin(theta),p=sections===falconSections?.82:(sections.profile??1);
 const roof=1-(sections===falconSections?.13:(sections.roofTaper??0))*Math.max(0,q);
 return [(lerp(a[1],b[1],t)+offset)*Math.sign(c)*Math.pow(Math.abs(c),p)*roof,
 lerp(a[3],b[3],t)+(lerp(a[2],b[2],t)+offset)*Math.sign(q)*Math.pow(Math.abs(q),p),z];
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
 // H125-inspired two sloping windshields: the painted roof remains solid.
 for(const [a,b] of [[.40,1.51],[1.63,2.74]]){
  surface(S,-2.30,-1.31,a,b,.022,seal);
  surface(S,-2.25,-1.37,a+.045,b-.045,.037,window);
 }
 // Doors have separate upper windows and a small lower pilot visibility pane.
 for(const sign of [-1,1]){
  const angle=(a,b)=>sign>0?[a,b]:[Math.PI-b,Math.PI-a];
  for(const [z0,z1,low,high] of [[-1.14,-.39,.11,.76],[-.25,.84,.10,.69],[-1.46,-.54,-.63,-.22]]){
   const [a,b]=angle(low,high);surface(S,z0,z1,a,b,.022,seal);
   const [c,d]=angle(low+.035,high-.035);surface(S,z0+.045,z1-.045,c,d,.036,window);
  }
  for(const [z0,z1] of [[-1.19,-.34],[-.32,.94]]){
   const [a,b]=angle(-.70,-.68);surface(S,z0,z1,a,b,.024,seal);
   for(const zz of [z0,z1]){const [c,d]=angle(-.68,.78);surface(S,zz,zz+.018,c,d,.024,seal);}
  }
  const p=falconPoint(S,.65,sign>0?-.12:Math.PI+.12,.045);
  box(metal,p[0],p[1],p[2],.055,.045,.19,details);
  const lamp=ell(sign<0?0xff3435:0x33ff83,sign*.82,-.29,.84,.07,.07,.10,craft);
  lamp.material=new T.MeshBasicMaterial({color:sign<0?0xff3435:0x33ff83});
 }
 // Single Arriel-style engine cowling and one rear-facing exhaust.
 const cowling=[[-.56,.11,.08,.88],[-.35,.34,.22,.98],[.16,.47,.27,1.00],[.78,.43,.25,1.00],[1.27,.32,.20,.95],[1.55,.19,.13,.90]];
 surface(cowling,-.56,1.55,0,tau,0,stripe,true);
 for(const sign of [-1,1])for(let j=0;j<4;j++){
  const z=.07+j*.12,p=falconPoint(cowling,z,sign>0?.30:Math.PI-.30,.016);
  box(dark,p[0],p[1],p[2],.026,.11,.045,details);
 }
 const exhaust=mesh(new T.CylinderGeometry(.17,.20,.34,16),metal,0,1.02,1.49,details);exhaust.rotation.x=Math.PI/2;
 ell(dark,0,1.02,1.67,.158,.158,.028,details);
 const tail=[[1.40,.39,.32,.22],[2.05,.30,.27,.23],[2.7,.25,.22,.28],[3.6,.19,.18,.37],[4.5,.14,.15,.46],[5.1,.10,.13,.56]];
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
