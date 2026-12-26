// Raven SAR-6: original H145 D2-inspired procedural airframe, matched to the hangar artwork.
// All geometry is visual; the existing aircraft origin, rotor radius and mission physics are retained.
export const ravenSections=[
 [-2.48,.035,.045,-.29],[-2.39,.39,.23,-.24],[-2.18,.78,.48,-.13],
 [-1.88,1.03,.76,.01],[-1.53,1.22,.92,.03],[-1.08,1.31,.98,.02],
 [-.55,1.36,1.01,0],[.25,1.37,1.01,0],[1.05,1.34,.99,.02],
 [1.62,1.20,.90,.07],[2.02,.93,.72,.13],[2.33,.54,.48,.21],[2.48,.25,.28,.28],[2.56,.025,.035,.30]
];
// H145 D3-inspired nose and fuller clamshell-door cabin, on the existing flight datum.
export const h145Sections=[[-2.48,0.028,0.045,-0.30],[-2.37,0.42,0.23,-0.24],[-2.15,0.82,0.49,-0.14],[-1.82,1.07,0.75,0.015],[-1.47,1.23,0.89,0.04],[-1.02,1.31,0.96,0.03],[-0.52,1.36,0.995,0.015],[0.25,1.37,1,0.015],[1.05,1.36,0.99,0.02],[1.65,1.27,0.94,0.06],[2.03,1.02,0.79,0.1],[2.32,0.72,0.58,0.15],[2.48,0.38,0.35,0.22],[2.56,0.025,0.035,0.3]];
const mix=(a,b,t)=>a+(b-a)*t;
export function ravenSurface(z,angle,offset=0,variant='raven'){
 const h145=variant==='h145'||variant==='me9',q=h145?h145Sections:ravenSections;let i=0;
 while(i<q.length-2&&z>q[i+1][0])i++;
 const a=q[i],b=q[i+1],t=Math.max(0,Math.min(1,(z-a[0])/(b[0]-a[0])));
 const w=mix(a[1],b[1],t),h=mix(a[2],b[2],t),cy=mix(a[3],b[3],t);
 // Rounded cabin cross-section, with slightly flatter doors than a pure ellipse.
 const shape=v=>Math.sign(v)*Math.pow(Math.abs(v),h145?.52:.64);
 return [(w+offset)*shape(Math.cos(angle))*(1-.11*Math.max(0,Math.sin(angle))),cy+(h+offset)*shape(Math.sin(angle)),z];
}
export function buildRaven(T,craft,details,{mesh,box,ell,tube,rotor},variant='raven'){
 const medevac=variant==='me9',h145=medevac||variant==='h145',sampleCabin=(z,angle,offset=0)=>ravenSurface(z,angle,offset,variant);
 const orange=medevac?0xd82734:h145?0xc82e32:0xe76019,cream=medevac?0xf7faf9:h145?0xf3f5f2:0xf1eee1,dark=0x252d31,metal=0x8b9293;
 const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.13,side:T.DoubleSide});
 const glazing=new T.MeshStandardMaterial({color:0x203744,metalness:.38,roughness:.15,side:T.DoubleSide});
 const gasket=new T.MeshStandardMaterial({color:0x222b2e,roughness:.82,side:T.DoubleSide});
 const trim=new T.MeshStandardMaterial({color:0x627b86,roughness:.25,metalness:.35,side:T.DoubleSide});
 const color=new T.Color();
 function surface(nz,na,sample,material,parent=craft,colors=null){
  const p=[],ix=[],rgb=[];
  for(let j=0;j<=nz;j++)for(let i=0;i<=na;i++){
   const u=j/nz,v=i/na,point=sample(u,v);p.push(...point);
   if(colors){color.set(colors(point,u,v));rgb.push(color.r,color.g,color.b);}
  }
  for(let j=0;j<nz;j++)for(let i=0;i<na;i++){const a=j*(na+1)+i,b=a+1,c=a+na+1,d=c+1;ix.push(a,b,c,b,d,c);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  if(colors)g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(ix);g.computeVertexNormals();
  const m=new T.Mesh(g,material);m.castShadow=true;parent.add(m);return m;
 }
 // Color bands are painted into the curved skin, not stacked blocks.
 surface(72,48,(u,v)=>sampleCabin(mix(-2.48,2.56,u),v*Math.PI*2),paint,craft,(p)=>{
  const [x,y,z]=p;
  const nose=z<-.94-y*.83;
  const aftStripe=z>1.86-y*.73&&z<2.20-y*.73;
  if(medevac){const lowerBelt=y<-.48&&y>-.83,redNose=z< -1.65-y*.45&&y<.18,tailStripe=z>1.55+y*.6&&z<1.94+y*.6;return lowerBelt||redNose||tailStripe?orange:cream;}
  return h145?(y>.74||z<-.95-y*.62||z>1.65-y*.55&&z<2.12-y*.55?orange:cream):(nose||aftStripe||y>.73?orange:cream);
 });
 function panel(side,z0,z1,a0,a1,material,offset=.025){
  // Round the corners and follow the actual cabin surface.
  return surface(14,10,(u,v)=>{
   const corner=.14,edge=Math.min(u,1-u);
   const inset=edge<corner?corner*(1-Math.sqrt(Math.max(0,1-((corner-edge)/corner)**2))):0;
   const a=mix(a0,a1,inset+(1-2*inset)*v);
   return sampleCabin(mix(z0,z1,u),side>0?a:Math.PI-a,offset);
  },material);
 }
 function window(side,z0,z1,a0,a1){
  panel(side,z0-.035,z1+.035,a0-.028,a1+.028,gasket,.026);
  panel(side,z0,z1,a0,a1,glazing,.045);
  // A slim upper reflection follows the glass rather than a flat rectangular decal.
  panel(side,z0+.09,z1-.09,a1-.10,a1-.06,trim,.052);
 }
 for(const side of [-1,1]){
  // Split wraparound windscreen, orange center pillar, chin and cabin windows.
  window(side,h145?-2.25:-2.28,h145?-1.25:-1.30,.28,1.49);
  window(side,-1.20,-.48,.06,.71);
  window(side,-.35,h145?.68:.57,.05,.59);
  window(side,h145?.80:.69,h145?1.55:1.40,.08,.57);
  window(side,-2.08,-1.48,-.58,-.23);
  // Door seams, handles, boarding step and small equipment access panels.
  for(const z of h145?[-.43,1.63]:[-.43,1.48]){
   const a=sampleCabin(z,-.56,.019),b=sampleCabin(z,.77,.019);
   if(side<0){a[0]*=-1;b[0]*=-1;}
   const mid=sampleCabin(z,.10,.023);mid[0]*=side;
   tube(details,a,mid,.009,0x6c655e);tube(details,mid,b,.009,0x6c655e);
  }
  for(const z of [-.52,.66])box(dark,side*1.38,-.19,z,.075,.065,.22,details);
  if(h145){
   const railA=sampleCabin(-.40,.76,.04),railB=sampleCabin(1.57,.76,.04);railA[0]*=side;railB[0]*=side;tube(details,railA,railB,.023,metal);
   for(const z of [1.71,2.03]){const p=sampleCabin(z,-.16,.055);p[0]*=side;box(metal,...p,.055,.08,.14,details);}
  }
  tube(craft,[side*1.15,-.70,-.55],[side*1.43,-.79,-.55],.037,metal);
  tube(craft,[side*1.16,-.72,1.17],[side*1.43,-.79,1.17],.037,metal);
  tube(craft,[side*1.43,-.79,-.57],[side*1.43,-.79,1.19],.04,dark);
  // Skid sole is exactly at the existing 1.36 m touchdown datum.
  const skidX=side*1.19;
  for(const z of [-1.25,1.12]){
   tube(craft,[side*.67,-.75,z],[side*.94,-1.03,z],.065,dark);
   tube(craft,[side*.94,-1.03,z],[skidX,-1.29,z+.12],.065,dark);
  }
  tube(craft,[skidX,-1.29,-1.94],[skidX,-1.29,1.79],.07,dark);
  tube(craft,[skidX,-1.29,-1.94],[skidX,-1.17,-2.18],.07,dark);
  tube(craft,[skidX,-1.17,-2.18],[skidX,-1.03,-2.29],.065,dark);
  tube(craft,[skidX,-1.29,1.79],[skidX,-1.24,1.98],.07,dark);
  for(const z of [-1.2,1.24])box(metal,skidX,-1.22,z,.18,.07,.24,details);
 }
 // Sculpted upper engine cowling, paired intakes and metal exhaust outlets.
 // Sculpted, squared engine deck instead of overlapping bubble meshes.
 const deck=[[-1.20,.24,.09,.91],[-.85,.70,.23,1.03],[-.32,.91,.29,1.07],[.48,1.03,.29,1.05],[1.29,.94,.25,1.01],[1.85,.54,.15,.93]];
 surface(32,32,(u,v)=>{const z=mix(-1.2,1.85,u);let i=0;while(i<deck.length-2&&z>deck[i+1][0])i++;const a=deck[i],b=deck[i+1],t=(z-a[0])/(b[0]-a[0]),ang=v*2*Math.PI,sh=n=>Math.sign(n)*Math.pow(Math.abs(n),.65);return [mix(a[1],b[1],t)*sh(Math.cos(ang)),mix(a[3],b[3],t)+mix(a[2],b[2],t)*sh(Math.sin(ang)),z];},paint,craft,()=>medevac?cream:orange);
 for(const side of [-1,1]){
  ell(medevac?cream:orange,side*.64,1.01,.67,.42,.28,1.28,craft);
  ell(dark,side*.76,1.04,-.44,.31,.26,.16,craft);
  ell(metal,side*.76,1.04,-.49,.29,.23,.10,craft);
  ell(0x182227,side*.76,1.04,-.55,.24,.18,.09,craft);
  const outlet=mesh(new T.CylinderGeometry(.22,.27,.34,20),metal,side*.70,.99,1.93,craft);outlet.rotation.x=Math.PI/2;
  const hole=mesh(new T.CircleGeometry(.185,20),0x172025,side*.70,.99,2.105,craft);
  for(let i=0;i<7;i++)box(dark,side*1.08,1.03,.23+i*.10,.035,.20,.045,details);
 }
 // Tapered, slightly upswept tail boom with a hollow duct, never a solid disc.
 const boom=[[1.85,.43,.37,.38],[2.30,.35,.29,.43],[3.0,.25,.23,.48],[4.12,.19,.18,.57],[4.66,.16,.16,.64]];
 surface(30,24,(u,v)=>{
  const z=mix(1.85,4.66,u);let i=0;while(i<boom.length-2&&z>boom[i+1][0])i++;
  const a=boom[i],b=boom[i+1],t=(z-a[0])/(b[0]-a[0]),ang=v*2*Math.PI;
  return [mix(a[1],b[1],t)*Math.cos(ang),mix(a[3],b[3],t)+mix(a[2],b[2],t)*Math.sin(ang),z];
 },paint,craft,(_,u)=>medevac&&u<.72?cream:orange);
 const ductY=.67,ductZ=4.69;
 if(h145){
  // Rear clamshell door split and hinge line follow the curved cabin surface.
  for(const theta of [Math.PI*.5,Math.PI*1.5])for(let z=1.72;z<2.46;z+=.10){const p=sampleCabin(z,theta,.018),q=sampleCabin(Math.min(z+.1,2.48),theta,.018);tube(details,p,q,.012,dark);}
 }
 if(h145){
 const duct=mesh(new T.TorusGeometry(.60,.145,14,48),orange,0,ductY,ductZ,craft);duct.rotation.y=Math.PI/2;duct.scale.y=1.12;
 const lining=mesh(new T.TorusGeometry(.48,.035,10,40),dark,0,ductY,ductZ,craft);lining.rotation.y=Math.PI/2;lining.scale.y=1.12;
 }
 // Fin above/below the duct with tapered leading edge.
 function fin(points,thickness){
  const s=new T.Shape();points.forEach(([z,y],i)=>i?s.lineTo(z,y):s.moveTo(z,y));s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:thickness,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:2,steps:1});
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color:orange,roughness:.38,metalness:.10}));m.rotation.y=-Math.PI/2;m.position.x=thickness/2;m.castShadow=true;craft.add(m);
 }
 if(h145){
 fin([[4.22,1.22],[4.69,1.98],[5.10,1.98],[5.02,1.24]],.15);
 fin([[4.48,-.04],[4.58,-.28],[4.97,-.29],[5.16,.16]],.12);
 }else{
  fin([[4.20,.54],[4.64,1.67],[5.04,1.72],[4.97,.50]],.13);
 }
 for(const side of [-1,1]){
  if(!h145)box(orange,side*1.24,.69,4.28,.08,.62,.46,craft);
  const stab=box(orange,side*.64,.53,4.26,1.23,.095,.40,craft);stab.rotation.y=side*.14;
  const nav=ell(side<0?0xff332b:0x29ff89,side*1.22,.54,4.27,.07,.045,.08,craft);
  nav.material=new T.MeshBasicMaterial({color:side<0?0xff332b:0x29ff89});
 }
 const fanMount=new T.Group();fanMount.position.set(h145?0:.19,h145?ductY:1.12,ductZ);fanMount.rotation.z=-Math.PI/2;craft.add(fanMount);
 const fan=new T.Group();fanMount.add(fan);
 const fanHub=mesh(new T.CylinderGeometry(.11,.11,.24,16),metal,0,0,0,fan);
 if(!h145){box(dark,0,0,0,1.78,.055,.14,fan);}
 else{
 for(let i=0;i<10;i++){
  const b=new T.Group();b.rotation.y=i*Math.PI/5+(i%2?.035:-.035);fan.add(b);
  const blade=box(0x4c585d,.29,0,0,.36,.045,.085,b);blade.rotation.x=.30;
 }
 const fanDisc=new T.Mesh(new T.CircleGeometry(.475,40),new T.MeshBasicMaterial({color:0x71828b,transparent:true,opacity:.10,side:T.DoubleSide,depthWrite:false}));fanDisc.rotation.x=-Math.PI/2;fanMount.add(fanDisc);
 }
 // External rescue hoist housing and its mounting bracket. The active simulated
 // winch cable stays at the existing gameplay attachment point.
 tube(craft,[1.03,.66,.55],[1.47,.89,.55],.075,metal);
 tube(craft,[1.03,.67,1.0],[1.47,.89,.84],.065,metal);
 ell(dark,1.49,.94,.68,.25,.24,.43,craft);
 ell(0x555d5d,1.49,.71,.75,.14,.12,.17,craft);
 box(dark,1.48,.58,.76,.09,.17,.12,details);
 // Small weather/sensor turret, antennae and wire-strike protection.
 ell(dark,.48,-.85,-1.68,.23,.22,.25,craft);
 ell(0x728d99,.48,-.88,-1.87,.12,.10,.055,craft);
 tube(details,[0,1.02,-1.47],[0,1.34,-1.74],.024,metal);
 tube(details,[0,-.78,-1.78],[0,-1.01,-2.02],.024,metal);
 tube(details,[.10,.78,3.41],[.10,1.18,3.56],.013,metal);
 // Distinct SAR / medical rescue liveries and aircraft identity.
 // Text is optional if the browser cannot supply a 2D drawing context.
 if(typeof document!=='undefined'){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
  const ctx=canvas.getContext('2d');
  if(ctx){
   ctx.clearRect(0,0,512,128);ctx.fillStyle='#283b43';ctx.font='bold 49px sans-serif';ctx.textAlign='center';ctx.fillText(medevac?'NIGHT MEDEVAC':'ROTOR RESCUE',256,53);ctx.font='bold 34px sans-serif';ctx.fillText(medevac?'LIFELINE ME-9':h145?'AIRBUS H145':'BK117 B-2',256,103);
   const texture=new T.CanvasTexture(canvas);if(T.SRGBColorSpace)texture.colorSpace=T.SRGBColorSpace;
   const marking=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2});
   for(const side of [-1,1]){
    const m=surface(16,8,(u,v)=>sampleCabin(mix(-.43,1.21,side>0?u:1-u),side>0?mix(-.55,-.22,1-v):Math.PI-mix(-.55,-.22,1-v),.037),marking,details);
    const uv=[];for(let j=0;j<=16;j++)for(let i=0;i<=8;i++)uv.push(j/16,1-i/8);m.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));m.castShadow=false;
   }
   // Flight cleanup already disposes geometry/materials; dispose this shared map
   // once through a material dispose listener.
   marking.addEventListener('dispose',()=>texture.dispose());
  }
 }
 // Retain original rotor size and simulated clearance. The flight renderer selects four or five blades by aircraft ID.
 tube(craft,[0,1.37,-.12],[0,1.70,-.12],.105,metal);
 rotor(0,1.73,-.12,4.35);
 ell(orange,0,1.83,-.12,h145?.32:.26,h145?.12:.09,h145?.32:.26,craft);
 if(h145){
  // Bearingless five-blade head cover and medical-service markings on both cabin sides.
  for(const side of [-1,1]){
   const x=side*1.31;
   if(medevac){box(0xb82f37,x,-.37,1.22,.035,.34,.34,details);box(0xf7faf9,x+side*.027,-.37,1.22,.028,.25,.075,details);box(0xf7faf9,x+side*.029,-.37,1.22,.028,.075,.25,details);}
   else{box(0xf6f6f1,x,-.37,.98,.033,.27,.27,details);box(0xc82e32,x+side*.024,-.37,.98,.026,.19,.062,details);box(0xc82e32,x+side*.024,-.37,.98,.026,.062,.19,details);}
  }
 }
 return fan;
}
