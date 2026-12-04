// Gameplay physics, SI units.
export const platform={x:265,z:-285,y:12},shoreCargo={x:-35,z:-85};
// Ship pose is measured at the centre of the forward landing pad.
export function shipPose(t){
 const a=t*.085,vx=3.23*Math.cos(a),vz=-3.825*Math.sin(a);
 return {x:170+38*Math.sin(a),z:-130+45*Math.cos(a),y:4+.65*Math.sin(t*.85),vx,vz,vy:.5525*Math.cos(t*.85),heading:Math.atan2(-vx,-vz)};
}
export function shipDeck(x,z,s){
 const dx=x-s.x,dz=z-s.z,c=Math.cos(s.heading),sn=Math.sin(s.heading);
 const lx=c*dx-sn*dz,lz=sn*dx+c*dz;
 return Math.abs(lx)<=14&&lz>=-17&&lz<=33;
}
export function insideDeck(x,z,d,hx,hz){return Math.abs(x-d.x)<=hx&&Math.abs(z-d.z)<=hz}
export function offshoreSurface(x,z,g,s){return Math.max(g,insideDeck(x,z,platform,14,14)?12:g,shipDeck(x,z,s)?s.y:g)}
export function platformRelease(s,x,z,y){return s&&Math.abs(y-12)<.15&&Math.hypot(x-265,z+285)<=4}
export function shipLanding(s,x,z,vx,vz,vy){return Math.hypot(x-s.x,z-s.z)<=7&&Math.hypot(vx-s.vx,vz-s.vz)<=2.3&&Math.abs(vy-s.vy)<=1.8&&vy<=s.vy}
export function stepSling(q,l,dt,dx,dz,damping=1,limit=.62){if(dt<=0)return {...q};l=Math.max(.05,l);const n=Math.ceil(dt/.02),h=dt/n,cap=l*limit;let {x,z,vx,vz}=q;for(let i=0;i<n;i++){const k=9.81/Math.max(.8,l),drag=Math.exp(-damping*h);vx=(vx-k*x*h-dx/n)*drag;vz=(vz-k*z*h-dz/n)*drag;x+=vx*h;z+=vz*h;const r=Math.hypot(x,z);if(r>cap){x*=cap/r;z*=cap/r;const o=Math.max(0,(vx*x+vz*z)/cap);vx-=o*x/cap;vz-=o*z/cap}}return {x,z,vx,vz}}
