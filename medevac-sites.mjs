// Lightweight, decorative medical-site geometry for mission 16. Do not register
// these props as collision blocks or modify the transfer point/landing checks.
const hospitalLayout=Object.freeze({
 ward:Object.freeze({x:19,z:-2,w:8.5,d:11.5,h:3.35}),
 light:Object.freeze({x:14.5,z:9,height:4.5}),
 generator:Object.freeze({x:22,z:8})
});
const clinicLayout=Object.freeze({
 ward:Object.freeze({x:-18,z:2,w:6.6,d:7.4,h:2.8}),
 light:Object.freeze({x:-14,z:-7,height:3.6})
});

function buildMedicalSite(T,{scene,box,tube,height},site,layout,hospital){
 const group=new T.Group();
 group.name=hospital?'Field hospital props':'Coastal clinic props';
 group.position.set(site.x,0,site.z);scene.add(group);
 const red=0xb82f37,ivory=0xe6e8da,trim=0x415354,roof=0xd4dbd8;
 const warm=new T.MeshBasicMaterial({color:0xffdfa0});
 const sign=new T.MeshBasicMaterial({color:0xfafff2});
 const redSign=new T.MeshBasicMaterial({color:0xc33940});
 const ground=(x,z)=>height(site.x+x,site.z+z);
 const part=(color,x,y,z,w,h,d,material=null)=>{
  const m=box(color,x,y,z,w,h,d,group);
  if(material)m.material=material;
  return m;
 };
 // Level the decorative plinth against the sampled footprint without changing terrain.
 const {x,z,w,d,h}=layout.ward,heights=[ground(x,z)];
 for(const dx of [-w/2,w/2])for(const dz of [-d/2,d/2])heights.push(ground(x+dx,z+dz));
 const floor=Math.max(...heights)+.14,base=Math.min(...heights)-.12;
 part(trim,x,(floor+base)/2,z,w+.12,floor-base,d+.12);
 part(ivory,x,floor+h/2,z,w,h,d);
 part(trim,x,floor+.23,z,w+.04,.46,d+.04);
 part(roof,x,floor+h+.13,z,w+.35,.26,d+.35);
 part(red,x,floor+h-.18,z,w+.08,.28,d+.08);
 // A white medical plus on a red roof panel reads from the air.
 const panel=hospital?3.8:2.75,top=floor+h+.27;
 part(red,x,top,z,panel,.055,panel,redSign);
 part(ivory,x,top+.04,z,panel*.72,.035,panel*.22,sign);
 part(ivory,x,top+.045,z,panel*.22,.035,panel*.72,sign);
 // Door faces the landing area, with glowing rectangular windows along the ward.
 const face=hospital?-1:1,front=x+face*(w/2+.02);
 part(trim,front,floor+1.05,z,.105,2.1,1.35);
 part(warm.color.getHex(),front+face*.058,floor+1.58,z,.035,.65,.75,warm);
 const windows=hospital?[-4,-2,2,4]:[-2.25,2.25];
 for(const offset of windows){
  part(trim,front,floor+h*.61,z+offset,.09,1.1,1.48);
  part(0xffdfa0,front+face*.06,floor+h*.61,z+offset,.035,.85,1.2,warm);
 }
 // Awning and entrance light keep the front identifiable during night approach.
 part(trim,front+face*.48,floor+2.35,z,.95,.11,2.0);
 part(0xffdfa0,front+face*.44,floor+2.24,z,.18,.08,.45,warm);
 for(const signZ of [-.34,.34]){
  // Small horizontal trim on the side opposite the entrance.
  part(red,x-face*(w/2+.012),floor+h-.62,z+signZ, .045,.28,.52);
 }
 // Generator on the hospital's service side. All pieces are non-colliding visuals.
 if(layout.generator){
  const gen=layout.generator,g=ground(gen.x,gen.z);
  part(trim,gen.x,g+.12,gen.z,2.45,.24,1.6);
  part(0xc49b55,gen.x,g+.83,gen.z,2.15,1.22,1.38);
  part(trim,gen.x,g+1.46,gen.z,2.22,.15,1.46);
  for(let i=0;i<5;i++)part(trim,gen.x-1.09,g+.88,gen.z-.42+i*.21,.04,.56,.10);
  tube(group,[gen.x+.65,g+1.4,gen.z+.35],[gen.x+.65,g+1.88,gen.z+.35],.055,trim);
 }
 // One actual point light per site; glowing fixtures give a strong visual cue
 // without shadow-casting light overhead on mobile GPUs.
 const lamp=layout.light,lg=ground(lamp.x,lamp.z),ly=lg+lamp.height;
 part(trim,lamp.x,lg+.14,lamp.z,.65,.28,.65);
 tube(group,[lamp.x,lg+.14,lamp.z],[lamp.x,ly,lamp.z],.1,trim);
 part(trim,lamp.x,ly,lamp.z,hospital?1.65:.85,.13,.22);
 for(const dx of hospital?[-.63,.63]:[0]){
  part(trim,lamp.x+dx,ly-.08,lamp.z,.40,.27,.29);
  part(0xffdfa0,lamp.x+dx,ly-.22,lamp.z,.35,.055,.25,warm);
 }
 const light=new T.PointLight(0xffe8bf,hospital?72:45,hospital?38:28,2);
 light.position.set(lamp.x,ly-.26,lamp.z);group.add(light);
 return group;
}

export function buildMedevacHospital(T,helpers,site){
 return buildMedicalSite(T,helpers,site,hospitalLayout,true);
}
export function buildMedevacClinic(T,helpers,site){
 return buildMedicalSite(T,helpers,site,clinicLayout,false);
}
