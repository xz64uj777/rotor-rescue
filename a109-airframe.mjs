// A109 Power air ambulance. Stations and wheel positions use the game's flight datum.
import {falconSurface} from './falcon-airframe.mjs';
export function buildA109(T,craft,details,{mesh,ell,tube,box,rotor}){
 const white=0xf5f4ed,red=0xb82e37,glass=0x213e50,rubber=0x263138,metal=0x87979c;
 const cabin=[[-3.16,.045,.05,-.36],[-2.83,.48,.29,-.29],[-2.30,.78,.49,-.18],[-1.55,.93,.78,-.01],[-.78,1.01,.85,.01],[.6,1.04,.86,0],[1.42,.94,.77,.05],[2.18,.62,.54,.13],[2.65,.33,.32,.24],[3,.18,.20,.34]];
 function panel(stations,z0,z1,a,b,offset,color,closed=false){
  const data=falconSurface(stations,z0,z1,a,b,offset,closed),g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(data.positions,3));g.setIndex(data.indices);g.computeVertexNormals();
  const skin=mesh(g,color,0,0,0,craft);skin.material.side=T.DoubleSide;return skin;
 }
 const tau=2*Math.PI;
 panel(cabin,-3.16,3,0,tau,0,white,true);
 panel(cabin,-3.10,2.72,Math.PI+.22,tau-.22,.014,red);
 for(const side of [-1,1]){
  for(const [front,rear,low,high] of [[-2.73,-1.52,.32,1.54],[-1.48,-.55,.08,.94],[-.47,.51,.09,.73],[.61,1.44,.12,.69]]){
   panel(cabin,front,rear,side>0?low:Math.PI-high,side>0?high:Math.PI-low,.027,glass);
  }
  ell(white,.43*side,.85,.5,.44,.31,1.16,craft);
  ell(rubber,.43*side,.92,-.47,.26,.16,.16,craft);
  ell(metal,.43*side,.94,1.5,.21,.17,.32,craft);
  ell(rubber,.43*side,.94,1.74,.15,.12,.09,craft);
  ell(white,side*.90,-.52,.85,.23,.21,.68,craft);
 }
 function wheel(x,z,r){
  tube(craft,[x*.82,-.57,z+.15],[x,-1.36+r,z],.06,metal);
  const tire=mesh(new T.CylinderGeometry(r,r,.15,16),rubber,x,-1.36+r,z,craft);tire.rotation.z=Math.PI/2;
 }
 wheel(0,-1.99,.20);wheel(-.98,.94,.24);wheel(.98,.94,.24);
 const boom=[[2.52,.29,.26,.29],[3.5,.21,.19,.44],[4.6,.15,.15,.57],[5.55,.10,.12,.67]];
 panel(boom,2.52,5.55,0,tau,0,white,true);
 const fin=[[4.72,.035,.10,.68],[5.12,.075,.52,.94],[5.46,.07,.65,1.17],[5.71,.035,.23,1.60]];
 panel(fin,4.72,5.71,0,tau,0,red,true);
 for(const side of [-1,1]){const stab=box(red,side*.65,.55,3.98,1.30,.075,.38,craft);stab.rotation.y=side*.17;}
 const mount=new T.Group();mount.position.set(-.17,1.13,5.42);mount.rotation.z=Math.PI/2;craft.add(mount);
 const tail=new T.Group();mount.add(tail);box(rubber,0,0,0,1.72,.05,.12,tail);
 tube(craft,[0,.98,0],[0,1.48,0],.10,metal);rotor(0,1.51,0,4.35);
 return tail;
}
