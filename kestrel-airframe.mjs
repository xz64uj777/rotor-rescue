// Kestrel M4: dedicated visual-only rescue multicopter. Original skid and rotor coordinates retained.
export const kestrelSections=[[-1.75,0.08,0.1,0.02],[-1.58,0.53,0.42,0.03],[-1.3,0.83,0.58,0.04],[-0.92,1.04,0.71,0.02],[-0.45,1.13,0.73,0],[0.35,1.12,0.72,0],[0.92,0.94,0.61,0.02],[1.4,0.58,0.43,0.06],[1.65,0.09,0.1,0.08]];
export const kestrelRotorMounts=[[-2.3,0.85,-1.8],[-2.3,0.85,1.8],[2.3,0.85,-1.8],[2.3,0.85,1.8]];
export function kestrelSurface(z0,z1,a0,a1,offset=0,closed=false){
 const S=kestrelSections, zs=[z0,...S.map(s=>s[0]).filter(z=>z>z0&&z<z1),z1],n=Math.max(2,Math.ceil((a1-a0)*48/(2*Math.PI))),positions=[],indices=[];
 for(const z of zs){let k=1;while(k<S.length-1&&S[k][0]<z)k++;const a=S[k-1],b=S[k],t=(z-a[0])/(b[0]-a[0]),v=j=>a[j]+(b[j]-a[j])*t;
  for(let j=0;j<=n;j++){const q=a0+(a1-a0)*j/n;positions.push((v(1)+offset)*Math.cos(q),v(3)+(v(2)+offset)*Math.sin(q),z);}
 }
 for(let k=0;k<zs.length-1;k++)for(let j=0;j<n;j++){const a=k*(n+1)+j,b=a+1,d=a+n+1,e=d+1;indices.push(a,b,d,b,e,d);}
 if(closed)for(const end of [0,zs.length-1]){const a=end*(n+1),center=positions.length/3;positions.push(0,(positions[a*3+1]+positions[(a+n/2)*3+1])/2,zs[end]);for(let j=0;j<n;j++)indices.push(...(end?[center,a+j,a+j+1]:[center,a+j+1,a+j]));}
 return {positions,indices};
}
export function buildKestrel(T,craft,details,{mesh,box,ell,tube,rotor}){
 const ivory=0xf0ead3,yellow=0xf2c343,dark=0x303c42,metal=0x777f80,glass=0x355b6a,tau=Math.PI*2;
 const mat=(color,roughness=.48,metalness=.13)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
 const skin=mat(ivory),paint=mat(yellow),seal=mat(dark,.6),window=mat(glass,.18,.35);
 function surface(z0,z1,a0,a1,offset,material,closed=false){const data=kestrelSurface(z0,z1,a0,a1,offset,closed);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(data.positions,3));g.setIndex(data.indices);g.computeVertexNormals();const m=new T.Mesh(g,material);craft.add(m);return m;}
 surface(-1.75,1.65,0,tau,0,skin,true);
 surface(-1.58,1.4,Math.PI+.14,tau-.14,.025,paint);
 for(const [a,b] of [[.13,.72],[.80,1.52],[1.62,2.34],[2.42,3.01]]){
  surface(-1.56,-.61,a,b,.027,seal);surface(-1.51,-.66,a+.028,b-.028,.043,window);
 }
 for(const side of [-1,1]){
  const angle=(a,b)=>side>0?[a,b]:[Math.PI-b,Math.PI-a];
  for(const [z0,z1] of [[-.52,.07],[.18,.85]]){const [a,b]=angle(.08,.57);surface(z0,z1,a,b,.027,seal);const [c,d]=angle(.115,.535);surface(z0+.04,z1-.04,c,d,.043,window);}
  const [a,b]=angle(-.42,.60);for(const z of [-.57,.93])surface(z,z+.024,a,b,.030,seal);
  const [c,d]=angle(-.42,-.39);surface(-.57,.95,c,d,.030,seal);
  box(metal,side*1.08,-.19,.63,.075,.06,.20,details);
  for(let j=0;j<4;j++)box(dark,side*.88,.43,1.0+j*.085,.04,.09,.05,details);
 }
 // Roof avionics enclosure, central beacon and low-profile rear cooling intake.
 ell(yellow,0,.77,.52,.57,.33,.66,craft);ell(dark,0,.82,1.02,.34,.13,.16,craft);
 for(const side of [-1,1])tube(craft,[side*.72,.22,-.69],[side*.72,.22,.69],.105,metal);
 for(const [x,y,z] of kestrelRotorMounts){
  const sx=Math.sign(x),sz=Math.sign(z);
  // Streamlined load-bearing arms, diagonal brace, motor housing and mast.
  tube(craft,[sx*.69,.18,sz*.60],[x,.54,z],.20,yellow);
  tube(craft,[sx*.83,-.25,sz*.72],[x*.91,.36,z*.91],.08,metal);
  const fair=ell(yellow,x*.70,.43,z*.70,.27,.23,.69,craft);fair.rotation.y=Math.atan2(x,z);
  ell(yellow,x,.55,z,.42,.25,.42,craft);
  mesh(new T.CylinderGeometry(.24,.31,.18,16),dark,x,.73,z,craft);
  mesh(new T.CylinderGeometry(.10,.12,.12,12),metal,x,.79,z,craft);
  for(let j=0;j<5;j++){const a=j*tau/5;box(dark,x+Math.cos(a)*.34,.56,z+Math.sin(a)*.34,.055,.10,.055,details);}
  const nav=ell(sx<0?0xff3636:0x39ff81,x+sx*.39,.54,z,.09,.075,.09,craft);nav.material=new T.MeshBasicMaterial({color:sx<0?0xff3636:0x39ff81});
  rotor(x,y,z,1.65);
 }
 // Underbelly rescue fairing remains clear of original centreline hoist.
 ell(dark,0,-.62,.18,.48,.20,.48,craft);
 for(const side of [-1,1])box(metal,side*.65,-.48,.82,.12,.08,.37,details);
}
