// Expanded rural regions with collision-matched terrain. All coordinates are game meters.
export const regionalBounds=Object.freeze({minX:-1100,maxX:1100,minZ:-1120,maxZ:960,scale:.4});
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const bump=(x,z,cx,cz,sx,sz,h)=>h*Math.exp(-(((x-cx)/sx)**2+((z-cz)/sz)**2));
export const expandedRegion=(region,industrial=false)=>!industrial&&region>=0&&region<=2;
export const regionalBlend=(x,z)=>smooth(Math.max(Math.abs(x)-480,-z-640,z-320),0,170);
const riverX=z=>-850+86*Math.sin(z*.0045)+32*Math.sin(z*.009);
const features=[
 [{name:'West Alpine Lake',x:-850,z:-840,kind:'water'},{name:'Juniper Pass',x:680,z:-810,kind:'pass'},{name:'Ridge Village',x:750,z:505,kind:'village'}],
 [{name:'Black Pine Lake',x:-850,z:-840,kind:'water'},{name:'North Woods',x:590,z:-850,kind:'forest'},{name:'Pine Hamlet',x:750,z:505,kind:'village'}],
 [{name:'North Headland',x:-650,z:-865,kind:'pass'},{name:'West Bluff',x:-850,z:-270,kind:'pass'},{name:'Harbor Hamlet',x:-660,z:650,kind:'village'}]
];
export const landmarks=region=>features[region]||[];
export function regionalHeight(region,x,z,original){
 const blend=regionalBlend(x,z);if(blend===0||!expandedRegion(region))return original;
 let h=8+6*Math.sin(x*.006+z*.004)+5*Math.cos(z*.007-x*.004)+2*Math.sin(x*.034+z*.026);
 if(region===0){
  h+=bump(x,z,-1070,-760,160,330,67)+bump(x,z,-630,-870,145,220,58)+bump(x,z,390,-1050,240,180,73)+bump(x,z,945,-780,180,270,82)+bump(x,z,940,120,210,400,61)+bump(x,z,-490,680,260,190,48);
  const pass=680+65*Math.sin((z+810)*.007),w=(1-smooth(Math.abs(x-pass),45,130))*(1-smooth(Math.abs(z+830),170,340));
  h=mix(h,13+3*Math.cos(z*.011),w);
 }else if(region===1){
  h+=bump(x,z,710,-810,270,240,31)+bump(x,z,-1020,440,170,310,25)+bump(x,z,870,80,230,240,26)+bump(x,z,-600,-600,190,160,16);
 }else{
  h+=bump(x,z,-650,-865,200,210,46)+bump(x,z,-850,-270,220,300,37)+bump(x,z,-310,660,160,200,24);
  const shore=28+Math.sin(z*.012)*12+95*Math.sin(z*.003)*smooth(Math.abs(z),540,850);
  h=mix(Math.max(1,h*.74),-4,smooth(x,shore-14,shore+14));
 }
 if(region!==2){h=mix(-3.8,h,smooth(Math.abs(x-riverX(z)),17,48));h=mix(-5,h,smooth(Math.hypot((x+850)/1.18,z+840),78,136));}
 const p=features[region][2],d=Math.hypot(x-p.x,z-p.z);
 if(d<110)h=mix(region===0?15:region===1?9:12,h,smooth(d,48,110));
 return mix(original,Math.max(-6,Math.min(96,h)),blend);
}
// Match PlaneGeometry triangles. At shared edges the adjoining tile uses the
// same subdivision along the shared axis: no T-junctions or collision gaps.
export function terrainHeight(x,z,raw,expanded=false,legacyStep=4){
 const sx=expanded?(x< -640||x>=640?16:4):legacyStep;
 const sz=expanded?(z< -640||z>=640?16:4):legacyStep;
 const x0=Math.floor(x/sx)*sx,z0=Math.floor(z/sz)*sz;
 const u=(x-x0)/sx,v=(z-z0)/sz;
 // Mesh vertices need one sample. Interior points only use their containing triangle.
 if(u+v<=1){
  const h00=raw(x0,z0);
  if(u===0&&v===0)return h00;
  const dx=u===0?0:(raw(x0+sx,z0)-h00)*u;
  const dz=v===0?0:(raw(x0,z0+sz)-h00)*v;
  return h00+dx+dz;
 }
 const h11=raw(x0+sx,z0+sz);
 return h11+(raw(x0,z0+sz)-h11)*(1-u)+(raw(x0+sx,z0)-h11)*(1-v);
}
export function outerTiles(){
 const ranges=[[-1280,-640,16],[-640,640,4],[640,1280,16]],tiles=[];
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!==1||j!==1){const [minX,maxX,sx]=ranges[i],[minZ,maxZ,sz]=ranges[j];tiles.push({minX,maxX,minZ,maxZ,sx,sz,nx:(maxX-minX)/sx,nz:(maxZ-minZ)/sz});}
 return tiles;
}
export const newWater=(region,x,z,h)=>expandedRegion(region)&&h<-.2&&(region===2||x< -550);
export function peripheralExposure(region,x,z,h){
 const b=regionalBlend(x,z);
 return b===0?1:1+b*(region===0?mix(-.18,.25,smooth(h,12,65)):region===1?mix(-.12,.12,smooth(h,8,30)):.12);
}
export function exteriorTrees(region,height,random=Math.random,count=1150){
 const out=[],p=features[region][2];
 for(let i=0;i<count*3&&out.length<count;i++){
  const x=(random()-.5)*2380,z=(random()-.5)*2380;
  if(regionalBlend(x,z)<.8||Math.hypot(x-p.x,z-p.z)<100)continue;
  const g=height(x,z);if(g<1||g>(region===0?57:62))continue;
  if(random()>.48+.28*Math.sin(x*.014+z*.006)*Math.cos(z*.012))continue;
  out.push({x,z,h:3.2+random()*7.5});
 }
 return out;
}
export function makeTreeIndex(trees,size=24){
 const bins=new Map();
 for(const t of trees){const key=Math.floor(t.x/size)+','+Math.floor(t.z/size);if(!bins.has(key))bins.set(key,[]);bins.get(key).push(t);}
 return {bins,size};
}
export function nearTrees(index,x,z){
 const ix=Math.floor(x/index.size),iz=Math.floor(z/index.size),out=[];
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const list=index.bins.get((ix+a)+','+(iz+b));if(list)out.push(...list);}
 return out;
}
export function villageLayout(region){
 const p=features[region][2];
 return {center:p,buildings:[[-23,-18],[-23,0],[-23,18],[23,-22],[23,0],[23,22],[-8,28],[9,28]].map(([dx,dz],i)=>({x:p.x+dx,z:p.z+dz,h:3.8+(i%3)*.55,color:[0xc9baa0,0xe0d4b9,0x9daca4,0xb6b3a0][i%4],roof:[0x835b46,0x52656a,0x716553][i%3]}))};
}
