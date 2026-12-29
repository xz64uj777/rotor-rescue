// Visual-only heavy-lift aircraft. Original rotor and ground-contact coordinates retained.
import {falconSurface,falconPoint} from './falcon-airframe.mjs?v=rescue-livery1';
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
 const {mesh,box,ell,tube,rotor,metal,dark,mat,surface,body,wheel,nav}=kit(T,craft,details,h);
 const olive=0x747864,base=mat(olive,.69),lower=mat(0x555a49,.72),rubber=mat(0x252d2d,.75),glass=mat(0x334d57,.24,.32),tau=Math.PI*2;
 // CH-47-inspired skin: flat-sided cargo cabin, low blunt nose, and upswept aft ramp.
 const S=Object.assign([[-4.55,.64,.38,-.34],[-4.43,.82,.43,-.26],[-4.25,1.00,.54,-.16],[-4.00,1.15,.70,-.06],[-3.70,1.24,.89,.01],[-3.35,1.29,1.00,.02],[-2.75,1.33,1.02,.02],[-1.75,1.33,1.02,.02],[-.3,1.33,1.02,.02],[1.2,1.33,1.02,.02],[2.35,1.31,1.00,.04],[2.95,1.26,.91,.10],[3.5,1.13,.76,.19],[4.05,.87,.55,.29],[4.36,.49,.31,.36],[4.47,.10,.10,.38]],{profile:.40,roofTaper:.035});
 body(S,base);surface(S,-4.25,4.05,Math.PI+.16,tau-.16,.014,lower);
 // Surface-conforming glazing. Longitudinal edges slope into the nose; no roof-wide bubble.
 function patch(z0,z1,a0,a1,offset,material,parent=craft,slant=0){
  const positions=[],indices=[],rows=12,cols=12;
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
   const v=j/cols,a=a0+(a1-a0)*v,z=z0+(z1-z0)*i/rows+slant*(v-.5);
   positions.push(...falconPoint(S,z,a,offset));
  }
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=i*(cols+1)+j,b=a+1,c=a+cols+1;indices.push(a,b,c,b,c+1,c);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();const m=new T.Mesh(g,material);parent.add(m);return m;
 }
 function pane(z0,z1,a,b,slant=0){
  patch(z0,z1,a,b,.034,rubber,craft,slant);
  patch(z0+.055,z1-.055,a+.035,b-.035,.058,glass,craft,slant);
 }
 for(const side of [-1,1]){
  const angle=(a,b)=>side>0?[a,b]:[Math.PI-b,Math.PI-a];
  const w=(z0,z1,a,b,s=0)=>pane(z0,z1,...angle(a,b),s*side);
  w(-4.30,-3.58,.45,1.48,.18); // two sloping main windscreens
  w(-3.92,-3.24,.10,.43,.13); // cockpit side window
  w(-4.22,-3.66,-.56,-.13,-.10); // lower observation glazing
  w(-3.61,-3.08,-.08,.09);
  // Raised rescue door and service panel seams follow the actual skin.
  for(const z of [-3.04,-2.48,2.63,3.02])patch(z,z+.017,...angle(-.42,.42),.025,rubber,details);
  for(const a of [-.42,.42])patch(-3.04,-2.48,...angle(a,a+.016),.025,rubber,details);
  // Four cabin portholes; radial subdivisions follow the curved skin rather than cutting into it.
  function porthole(z,ry,rz,offset,material){
   const positions=[],indices=[],n=24,rings=5;
   const angleAt=y=>{const q=Math.max(-.99,Math.min(.99,(y-.02)/1.02));const a=Math.asin(Math.sign(q)*Math.pow(Math.abs(q),1/.40));return side>0?a:Math.PI-a;};
   positions.push(...falconPoint(S,z,angleAt(.30),offset));
   for(let k=1;k<=rings;k++)for(let j=0;j<n;j++){const a=tau*j/n;positions.push(...falconPoint(S,z+rz*k/rings*Math.cos(a),angleAt(.30+ry*k/rings*Math.sin(a)),offset));}
   for(let j=0;j<n;j++)indices.push(0,1+j,1+(j+1)%n);
   for(let k=1;k<rings;k++)for(let j=0;j<n;j++){const a=1+(k-1)*n+j,b=1+(k-1)*n+(j+1)%n,c=a+n,d=b+n;indices.push(a,b,c,b,d,c);}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();craft.add(new T.Mesh(g,material));
  }
  for(const z of [-1.86,-.58,.70,1.98]){porthole(z,.245,.23,.038,rubber);porthole(z,.204,.19,.061,glass);}
  // Long squared-off external fuel sponsons, independent of aircraft physics.
  const tank=Object.assign([[-2.78,.08,.10,-.47],[-2.56,.31,.32,-.49],[-2.16,.39,.38,-.50],[.15,.39,.38,-.50],[2.30,.38,.36,-.50],[2.75,.28,.26,-.47],[3.01,.06,.08,-.42]],{profile:.57});
  const sponson=body(tank,base);sponson.position.x=side*1.13;
  for(const z of [-2.13,-.45,1.20,2.36]){const seam=surface(tank,z,z+.023,-1.35,1.35,.018,lower);seam.position.x=side*1.13;}
  // Rear-mounted twin turboshaft nacelles with stepped intakes and exhaust collars.
  const nacelle=Object.assign([[1.35,.12,.13,.89],[1.53,.32,.31,.90],[1.80,.42,.38,.91],[2.28,.43,.39,.91],[2.85,.41,.36,.91],[3.35,.32,.29,.91],[3.53,.27,.26,.91]],{profile:.86});
  const eng=body(nacelle,base);eng.position.x=side*1.03;
  const inlet=mesh(new T.TorusGeometry(.26,.045,8,24),metal,side*1.03,.91,1.46,craft);
  ell(dark,side*1.03,.91,1.48,.24,.24,.04,craft);
  for(let j=0;j<7;j++){const f=box(0x626c6b,side*1.03,.91,1.44,.39,.025,.018,details);f.rotation.z=j*Math.PI/7;}
  const exhaust=mesh(new T.CylinderGeometry(.25,.29,.44,20),0x7e827a,side*1.03,.91,3.67,craft);exhaust.rotation.x=Math.PI/2;
  mesh(new T.TorusGeometry(.24,.035,8,24),metal,side*1.03,.91,3.90,craft);
  ell(dark,side*1.03,.91,3.88,.21,.21,.026,craft);
  for(const z of [1.89,3.24]){const ring=mesh(new T.TorusGeometry(z<2?.40:.31,.018,6,24),0x565c53,side*1.03,.91,z,details);}
  // Dual front tires and single aft tires; unchanged touchdown datum.
  for(const z of [-2.5,2.5]){
   tube(craft,[side*.92,-.57,z],[side*1.26,-1.03,z],.10,metal);
   tube(craft,[side*.84,-.48,z+.28],[side*1.26,-.88,z],.055,dark);
   tube(details,[side*1.12,-.84,z],[side*1.26,-1.03,z],.045,0xb0b5ae);
   if(z<0){wheel(side*1.26-.11,z,-1.03,.34,.18);wheel(side*1.26+.11,z,-1.03,.34,.18);}else wheel(side*1.26,z,-1.03,.34,.25);
  }
  for(let j=0;j<5;j++)box(0x3d473e,side*1.28,.65,-2.65+j*.075,.035,.11,.035,details);
  const handle=box(metal,side*1.32,.06,-2.70,.035,.035,.16,details);
  nav(side*1.49,-.25,.70,side<0?0xff3838:0x38ff80);
  tube(details,[side*1.22,.62,-1.95],[side*1.25,.62,1.9],.022,0x4b5147);
 }
 // Exterior panel lines and fittings follow the cabin instead of floating over it.
 const seam=mat(0x535a4d,.85),grille=mat(0x303b35,.8);
 const rivetPositions=[];
 for(const side of [-1,1]){
  const angle=(a,b)=>side>0?[a,b]:[Math.PI-b,Math.PI-a];
  for(const z of [-2.93,-2.36,-1.17,.08,1.33,2.52])
   patch(z,z+.012,...angle(-.68,.68),.021,seam,details);
  for(const a of [-.60,.62])patch(-2.85,2.54,...angle(a,a+.009),.022,seam,details);
  // Rivets along the upper cabin rail and the sponson edge.
  for(let z=-2.25;z<2.50;z+=.19){
   for(const a of [-.50,.51]){const theta=side>0?a:Math.PI-a;const p=falconPoint(S,z,theta,.034);rivetPositions.push(p);}
  }
  // Rectangular mesh screen, external rescue step, grab handles and door latch.
  for(const z of [-2.89,2.72]){
   for(let j=0;j<5;j++)patch(z+j*.06,z+j*.06+.023,...angle(.35,.55),.036,grille,details);
  }
  tube(details,[side*1.32,-.56,-2.98],[side*1.67,-.87,-2.98],.035,metal);
  tube(details,[side*1.32,-.56,-2.30],[side*1.67,-.87,-2.30],.035,metal);
  tube(details,[side*1.67,-.87,-2.98],[side*1.67,-.87,-2.30],.042,dark);
  tube(details,[side*1.32,.36,-3.00],[side*1.37,.36,-2.61],.025,metal);
  box(0xb4b8a8,side*1.34,.04,-2.53,.035,.05,.14,details);
  // Tail bumper, side antenna and roof access panels.
  tube(details,[side*.82,-.45,3.83],[side*.91,-.84,4.28],.07,dark);
  box(0x50584c,side*.56,1.14,-1.20,.62,.025,.46,details);
  box(0x50584c,side*.55,1.16,.82,.62,.025,.46,details);
 }
 // One instanced mesh keeps the fasteners inexpensive on mobile GPUs.
 const rivets=new T.InstancedMesh(new T.SphereGeometry(1,6,4),mat(0x4f584d,.86),rivetPositions.length);
 const rivetTransform=new T.Object3D();
 rivetPositions.forEach((p,i)=>{rivetTransform.position.set(...p);rivetTransform.scale.set(.024,.022,.025);rivetTransform.updateMatrix();rivets.setMatrixAt(i,rivetTransform.matrix);});
 rivets.instanceMatrix.needsUpdate=true;rivets.frustumCulled=false;details.add(rivets);
 // Angular nose glazing and reinforced lower front panel.
 patch(-4.53,-4.27,Math.PI+.30,tau-.30,.020,lower,details);
 tube(details,[-.62,-.22,-4.57],[.62,-.22,-4.57],.035,0x414b40);
 for(const side of [-1,1]){
  const theta=side>0?.34:Math.PI-.34;
  const a=falconPoint(S,-4.49,theta,.045),b=falconPoint(S,-4.18,theta,.045);
  tube(details,a,b,.028,0x475247);
 }
 // Nose sensor and protective fittings.
 ell(0x303a35,0,-.48,-4.56,.22,.12,.08,craft);
 ell(0xa1c3c7,0,-.48,-4.64,.10,.06,.02,details);
 tube(details,[-.72,-.60,-4.03],[-.98,-1.01,-4.25],.038,metal);
 tube(details,[.72,-.60,-4.03],[.98,-1.01,-4.25],.038,metal);
 // Front and aft gearbox pylons have flat upper decks and sloped leading edges.
 const front=Object.assign([[-3.69,.23,.10,.92],[-3.43,.54,.31,1.14],[-3.13,.66,.40,1.15],[-2.79,.69,.43,1.15],[-2.43,.64,.37,1.13],[-2.05,.48,.22,1.04],[-1.67,.10,.07,.98]],{profile:.54});
 const aft=Object.assign([[1.75,.15,.10,.95],[2.04,.42,.31,1.14],[2.38,.60,.52,1.32],[2.78,.73,.66,1.31],[3.15,.75,.66,1.31],[3.51,.68,.58,1.28],[3.89,.49,.38,1.20],[4.18,.10,.09,1.00]],{profile:.50});
 body(front,base);body(aft,base);
 for(const [x,y,z,r] of chinookMounts){
  const cap=mesh(new T.CylinderGeometry(.32,.38,.09,20),0x484f48,x,y-.13,z,craft);
  tube(craft,[x,y-.18,z],[x,y-.025,z],.125,metal);
  rotor(x,y,z,r);
 }
 // Rear ramp perimeter and panel structure remain readable from the chase camera.
 for(const z of [3.23,3.52,3.81,4.08])patch(z,z+.025,Math.PI+.40,tau-.40,.036,seam,details);
 for(const a of [Math.PI+.57,Math.PI+.88,Math.PI+1.19,Math.PI+1.50,Math.PI+1.81,Math.PI+2.12,Math.PI+2.43])
  patch(3.13,4.26,a,a+.014,.039,seam,details);
 for(const side of [-1,1]){
  box(0xb33a30,side*.70,-.35,3.97,.16,.13,.09,details);
  box(0xe5d6aa,side*.69,-.18,3.97,.10,.08,.09,details);
 }
 // Rotor transmission guards, blade pitch links and swashplate hardware.
 for(const [x,y,z] of chinookMounts){
  const collar=mesh(new T.CylinderGeometry(.30,.34,.14,20),metal,x,y-.10,z,details);
  for(let j=0;j<3;j++){
   const a=j*tau/3,px=Math.cos(a),pz=Math.sin(a);
   tube(details,[x+.18*px,y-.12,z+.18*pz],[x+.50*px,y-.04,z+.50*pz],.027,metal);
   ell(dark,x+.48*px,y-.04,z+.48*pz,.06,.045,.06,details);
  }
 }
 // Closed rear loading ramp with skin-following perimeter, hinges and tie-down points.
 for(const side of [-1,1]){
  const a=side>0?-.28:Math.PI+.26;patch(3.05,4.33,a,a+.022,.035,rubber,details);
 }
 patch(3.05,3.08,Math.PI+.27,tau-.27,.033,rubber,details);
 for(const x of [-.45,.45])box(0x444b40,x,-.21,4.02,.14,.075,.18,details);
 tube(details,[0,1.04,-.60],[0,1.36,-.55],.022,dark);
 tube(details,[0,1.04,.82],[0,1.26,.88],.020,dark);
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
