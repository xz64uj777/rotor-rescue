// Visual-only heavy-lift aircraft. Original rotor and ground-contact coordinates retained.
import {falconSurface,falconPoint} from './falcon-airframe.mjs?v=rotor83';
function kit(T,craft,details,h){
 const {mesh,box,ell,tube,rotor}=h,metal=0x899397,dark=0x293236;
 const mat=(color,roughness=.48,metalness=.12)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
 function surface(S,z0,z1,a0,a1,offset,material,closed=false){
  const d=falconSurface(S,z0,z1,a0,a1,offset,closed),g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(d.positions,3));g.setIndex(d.indices);g.computeVertexNormals();const m=new T.Mesh(g,material);craft.add(m);return m;
 }
 function body(S,m){return surface(S,S[0][0],S[S.length-1][0],0,Math.PI*2,0,m,true)}
 function wheel(x,z,y=-1.03,r=.34,w=.25){
  const tire=mesh(new T.CylinderGeometry(r,r,w,20),dark,x,y,z,craft);tire.rotation.z=Math.PI/2;
  const hub=mesh(new T.CylinderGeometry(r*.48,r*.48,w+.02,16),metal,x,y,z,details);hub.rotation.z=Math.PI/2;
 }
 function window(S,z0,z1,a,b){surface(S,z0,z1,a,b,.025,mat(dark,.65));surface(S,z0+.04,z1-.04,a+.025,b-.025,.043,mat(0x304d5a,.17,.36));}
 function nav(x,y,z,color){const m=ell(color,x,y,z,.08,.07,.09,details);m.material=new T.MeshBasicMaterial({color});}
 return {...h,metal,dark,mat,surface,body,wheel,window,nav};
}
export const chinookMounts=[[0,1.65,-2.6,4.5],[0,2.05,3.1,4.5]];
export const skycraneMount=[0,2.15,-.25,6.1];
export function buildChinook(T,craft,details,h){
 const {mesh,box,ell,tube,rotor,metal,dark,mat,surface,body,wheel,window,nav}=kit(T,craft,details,h);
 const olive=0x78836c,base=mat(olive,.64),lower=mat(0x4a5747,.68),tau=Math.PI*2;
 const S=Object.assign([[-4.55,.05,.05,-.12],[-4.35,.58,.52,.03],[-4.02,1.04,.85,.02],[-3.55,1.24,1.02,.02],[-2.7,1.32,1.08,.04],[-1.8,1.33,1.08,.04],[1.9,1.33,1.08,.04],[2.75,1.30,1.04,.04],[3.4,1.16,.88,.10],[3.95,.92,.64,.17],[4.35,.60,.40,.26],[4.47,.10,.10,.29]],{profile:.49,roofTaper:.06});
 body(S,base);surface(S,-4.02,3.95,Math.PI+.14,tau-.14,.022,lower);
 for(const [a,b] of [[.18,.68],[.76,1.50],[1.64,2.38],[2.46,2.96]])window(S,-4.28,-3.37,a,b);
 body([[-3.55,.32,.15,.98],[-3.15,.72,.30,1.17],[-2.60,.79,.37,1.22],[-2.02,.62,.24,1.12],[-1.64,.15,.08,1.05]],base);
 body([[1.65,.25,.13,.98],[2.16,.61,.52,1.28],[2.72,.80,.64,1.33],[3.28,.75,.63,1.33],[3.85,.52,.39,1.17],[4.16,.10,.08,.98]],base);
 for(const side of [-1,1]){
  const a=side>0?.04:Math.PI-.49,b=side>0?.49:Math.PI-.04;
  // Round/oval CH-47 cabin portholes conform to the body, not rectangular decals.
  for(const z of [-2.18,-1.32,-.46,.40,1.26,2.12]){
   for(const [radius,offset,color] of [[1,.026,dark],[.84,.046,0x304d5a]]){
    const pos=[...falconPoint(S,z,side>0?.24:Math.PI-.24,offset)],ix=[];
    for(let j=0;j<32;j++){const t=j*Math.PI/16;pos.push(...falconPoint(S,z+radius*.235*Math.cos(t),side>0?.24+radius*.245*Math.sin(t):Math.PI-.24-radius*.245*Math.sin(t),offset));}
    for(let j=0;j<32;j++)ix.push(0,1+j,1+(j+1)%32);
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();craft.add(new T.Mesh(g,mat(color,.34)));
   }
  }
  ell(0x5d6a53,side*1.15,-.51,.35,.36,.31,3.20,craft);
  ell(olive,side*1.10,.64,2.52,.48,.44,1.20,craft);
  ell(dark,side*1.10,.64,1.38,.34,.29,.16,craft);
  const outlet=mesh(new T.CylinderGeometry(.23,.29,.38,16),metal,side*1.13,.68,3.58,details);outlet.rotation.x=Math.PI/2;
  ell(dark,side*1.13,.68,3.79,.20,.20,.03,details);
  for(const z of [-2.5,2.5]){tube(craft,[side*.93,-.53,z],[side*1.26,-1.03,z],.11,metal);tube(craft,[side*.88,-.46,z+.28],[side*1.26,-.85,z],.06,dark);wheel(side*1.26,z);}
  for(const z of [-2.73,2.68])box(dark,side*1.29,-.05,z,.055,.95,.035,details);
  nav(side*1.43,-.26,.70,side<0?0xff3838:0x38ff80);
 }
 const ramp=box(0x4b5648,0,-.20,3.98,1.48,.86,.12,details);ramp.rotation.x=-.38;
 for(let i=0;i<5;i++)box(0x303b32,0,-.57+i*.15,4.05,1.30,.035,.04,details);
 for(const [x,y,z,r] of chinookMounts){tube(craft,[x,y-.27,z],[x,y-.04,z],.13,metal);rotor(x,y,z,r);}
}
export function buildSkycrane(T,craft,details,h){
 const {mesh,box,ell,tube,rotor,metal,dark,mat,surface,body,wheel,window,nav}=kit(T,craft,details,h);
 const orange=0xe77122,paint=mat(orange,.43),tau=2*Math.PI;
 const cab=Object.assign([[-4.65,.07,.08,-.22],[-4.46,.58,.32,-.15],[-4.12,.91,.64,-.02],[-3.72,1.07,.80,.05],[-3.25,1.10,.82,.03],[-2.85,.91,.70,.05],[-2.35,.66,.52,.17],[-1.95,.31,.30,.38]],{profile:.56,roofTaper:.08});
 body(cab,paint);
 for(const [a,b] of [[.13,.56],[.64,1.48],[1.66,2.50],[2.58,3.01]])window(cab,-4.38,-3.54,a,b);
 for(const side of [-1,1]){
  const a=side>0?.05:Math.PI-.58,b=side>0?.58:Math.PI-.05;window(cab,-3.22,-2.55,a,b);
  window(cab,-4.13,-3.48,side>0?-.62:Math.PI+.20,side>0?-.20:Math.PI+.62);
  ell(0x35454b,side*.64,-.37,-2.60,.22,.22,.42,craft);
  box(metal,side*.87,-.19,-2.77,.05,.06,.17,details);
 }
 // Exposed elevated spine leaves the central cargo bay open and cable unobstructed.
 body([[-2.85,.39,.37,.57],[-2.1,.67,.40,.88],[-1.05,.69,.44,1.05],[.40,.61,.38,1.04],[1.60,.53,.32,1.04],[2.75,.40,.25,1.05],[3.85,.27,.22,1.09],[4.65,.18,.19,1.12],[5.25,.12,.15,1.13]],paint);
 for(const side of [-1,1]){
  // Exposed turbine assembly: cylindrical compressor casing, intake rim and pipework.
  const engine=mesh(new T.CylinderGeometry(.34,.43,2.30,24),metal,side*.66,1.39,-.68,craft);engine.rotation.x=Math.PI/2;
  const mouth=mesh(new T.TorusGeometry(.30,.065,10,28),0xb9b9b1,side*.66,1.39,-1.86,craft);
  ell(dark,side*.66,1.39,-1.83,.28,.28,.04,craft);
  for(const z of [-1.43,-.84,-.20]){const band=mesh(new T.TorusGeometry(.36,.034,8,24),dark,side*.66,1.39,z,craft);}
  tube(craft,[side*.48,1.07,-1.55],[side*.85,1.07,.22],.055,0xa6a6a0);
  const outlet=mesh(new T.CylinderGeometry(.23,.28,.42,18),metal,side*.66,1.36,.58,details);outlet.rotation.x=Math.PI/2;
  ell(dark,side*.66,1.36,.81,.20,.20,.035,details);
  for(let i=0;i<5;i++)box(dark,side*1.02,1.36,-.83+i*.15,.035,.12,.06,details);
  for(const z of [.25,2]){tube(craft,[side*.35,.99,z],[side*1.85,-.90,.88],.13,orange);tube(craft,[side*.35,.99,z],[side*1.20,-.26,.88],.09,metal);}
  tube(craft,[side*1.85,-.88,.60],[side*1.85,-.88,1.20],.11,metal);
  for(const z of [.65,1.12])wheel(side*1.85,z,-1.03,.33,.27);
  tube(craft,[side*.44,-.39,-3.15],[side*.65,-1.03,-3.15],.11,metal);
  wheel(side*.65,-3.15,-1.02,.34,.26);
  nav(side*1.83,-.86,.91,side<0?0xff3838:0x38ff80);
  const stab=box(orange,side*.65,1.05,4.34,1.30,.09,.58,craft);stab.rotation.y=side*.12;
 }
 // Belly hoist and exposed fairlead above the unchanged (.0,.25,.6) attachment.
 ell(dark,0,.62,.60,.37,.31,.50,craft);
 tube(craft,[0,.60,.25],[0,.60,.95],.17,metal);
 body([[4.22,.03,.12,1.19],[4.55,.10,.45,1.46],[4.93,.10,.75,1.68],[5.30,.07,.73,1.66],[5.48,.025,.18,1.35]],paint);
 const mount=new T.Group();mount.position.set(.17,1.68,5.14);mount.rotation.z=-Math.PI/2;craft.add(mount);
 const fan=new T.Group();mount.add(fan);mesh(new T.CylinderGeometry(.12,.12,.20,14),metal,0,0,0,fan);
 for(let i=0;i<4;i++){const blade=new T.Group();blade.rotation.y=i*Math.PI/2;fan.add(blade);box(dark,.54,0,0,1.08,.055,.12,blade);}
 tube(craft,[0,1.50,-.25],[0,2.12,-.25],.17,metal);rotor(...skycraneMount);
 return fan;
}
