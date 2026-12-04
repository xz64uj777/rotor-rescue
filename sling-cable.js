export const CABLE_MIN=2,CABLE_MAX=30;
export function adjustCable(length,command,dt,anchorHeight,groundHeight,hookHeight,offset,rate=1.8){
 if(!command||dt<=0)return length;
 const requested=Math.max(CABLE_MIN,Math.min(CABLE_MAX,length+Math.sign(command)*rate*Math.min(dt,.1)));
 if(command<0)return Math.min(length,requested);
 const contact=Math.hypot(offset,Math.max(0,anchorHeight-groundHeight-hookHeight));
 return Math.max(length,Math.min(requested,contact));
}
