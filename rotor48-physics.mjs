// Gameplay physics, SI units.
export const platform={x:265,z:-285,y:12},shoreCargo={x:-35,z:-85};
export function shipPose(t){return {x:170+18*Math.sin(t*.055),z:-130+24*Math.sin(t*.04),y:4+.65*Math.sin(t*.85),vx:.99*Math.cos(t*.055),vz:.96*Math.cos(t*.04),vy:.5525*Math.cos(t*.85)}}
export function insideDeck(x,z,d,hx,hz){return Math.abs(x-d.x)<=hx&&Math.abs(z-d.z)<=hz}
export function offshoreSurface(x,z,g,s){return Math.max(g,insideDeck(x,z,platform,14,14)?12:g,insideDeck(x,z,s,9,19)?s.y:g)}
export function platformRelease(s,x,z,y){return s&&Math.abs(y-12)<.15&&Math.hypot(x-265,z+285)<=4}
export function shipLanding(s,x,z,vx,vz,vy){return insideDeck(x,z,s,6,7)&&Math.hypot(vx-s.vx,vz-s.vz)<=2.3&&Math.abs(vy-s.vy)<=1.8&&vy<=s.vy}
export function stepSling(q,l,dt,dx,dz,damping=1,limit=.62){if(dt<=0)return {...q};l=Math.max(.05,l);const n=Math.ceil(dt/.02),h=dt/n,cap=l*limit;let {x,z,vx,vz}=q;for(let i=0;i<n;i++){const k=9.81/Math.max(.8,l),drag=Math.exp(-damping*h);vx=(vx-k*x*h-dx/n)*drag;vz=(vz-k*z*h-dz/n)*drag;x+=vx*h;z+=vz*h;const r=Math.hypot(x,z);if(r>cap){x*=cap/r;z*=cap/r;const o=Math.max(0,(vx*x+vz*z)/cap);vx-=o*x/cap;vz-=o*z/cap}}return {x,z,vx,vz}}
