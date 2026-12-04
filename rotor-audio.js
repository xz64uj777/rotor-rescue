// Continuous aircraft audio. No recording or sample buffer is played.
export function createRotorAudio(craft=0) {
 let ctx, master, pulse, wobble, drive, slap, body, turbine, turbine2, air, airFilter, noise, closed=false, enabled=false;
 let flight={grounded:true,climb:0,speed:0,yaw:0,loaded:false,agl:0};
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 function build(){
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)return false;
  ctx=new AC();
  const gain=(v=0)=>{const n=ctx.createGain();n.gain.value=v;return n};
  const filter=(type,hz,q=.7)=>{const n=ctx.createBiquadFilter();n.type=type;n.frequency.value=hz;n.Q.value=q;return n};
  const osc=(hz,type='sine')=>{const n=ctx.createOscillator();n.frequency.value=hz;n.type=type;n.start();return n};
  master=gain(0);const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-18;limiter.knee.value=18;limiter.ratio.value=3;master.connect(limiter).connect(ctx.destination);
  // Fourier coefficients of an asymmetric, rounded blade-pressure pulse.
  const real=new Float32Array(25),imag=new Float32Array(25);
  for(let k=1;k<25;k++)for(let j=0;j<256;j++){
   const t=j/256, x=Math.min(Math.abs(t-.17),1-Math.abs(t-.17)), v=Math.exp(-.5*(x/.032)**2)-.38*Math.exp(-.5*((t-.26)/.072)**2);
   real[k]+=2*v*Math.cos(2*Math.PI*k*t)/256;imag[k]+=2*v*Math.sin(2*Math.PI*k*t)/256;
  }
  pulse=ctx.createOscillator();pulse.setPeriodicWave(ctx.createPeriodicWave(real,imag,{disableNormalization:true}));pulse.frequency.value=14.6;pulse.start();
  body=gain(.18);const low=filter('highpass',38);const warm=filter('lowpass',440);pulse.connect(low).connect(warm).connect(body).connect(master);
  slap=gain(.15);const mod=gain(.54);pulse.connect(mod).connect(slap.gain);
  const slapFilter=filter('bandpass',210,.72);slapFilter.connect(slap).connect(master);
  air=gain(.055);airFilter=filter('lowpass',950);airFilter.connect(air).connect(master);
  turbine=gain(.025);turbine2=gain(.012);drive=osc(185,'triangle');const upper=osc(387,'sine');drive.connect(turbine).connect(master);upper.connect(turbine2).connect(master);turbine2.tone=upper;
  // Small irregular pressure/rpm variations, without restarting the rotor.
  wobble=osc(.31);const jitter=gain(.19);wobble.connect(jitter).connect(pulse.frequency);
  const drift=osc(.127);const driftGain=gain(.12);drift.connect(driftGain).connect(pulse.frequency);
  if(ctx.audioWorklet&&typeof AudioWorkletNode!=='undefined'){
   const current=ctx;
   current.audioWorklet.addModule(new URL('./rotor-noise.js?v=rotor13',import.meta.url)).then(()=>{
    if(closed||ctx!==current)return;
    noise=new AudioWorkletNode(current,'rotor-air-noise',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[1]});
    noise.connect(slapFilter);const high=filter('highpass',260);noise.connect(high).connect(airFilter);
   }).catch(()=>{});
  }
  return true;
 }
 function smooth(param,value,time=.12){if(ctx&&Number.isFinite(value))param.setTargetAtTime(value,ctx.currentTime,time)}
 function update(next){
  flight=next;if(!ctx||closed)return;
  const climb=clamp(next.climb/7,-1,1),speed=clamp(next.speed/17,0,1),yaw=clamp(Math.abs(next.yaw||0),0,1);
  const load=clamp((next.grounded?.17:.48)+.23*Math.max(0,climb)+.14*speed+.12*yaw+(next.loaded?.17:0),0,1);
  // Governed main rotor: load changes the blade slap and turbine much more than RPM.
  const rate=craft===4?15.8:craft===1?23:craft===2?12.8:14.6;
  smooth(pulse.frequency,rate*(next.grounded?.975:1+.012*climb),.3);
  smooth(body.gain,(craft===4?.3:craft===1?.13:.22)+load*.1);
  smooth(slap.gain,.15+load*.19+(next.agl<5?.035:0));
  smooth(drive.frequency,(craft===4?145:craft===1?245:185)*(1+load*.12),.22);
  smooth(turbine2.tone.frequency,(craft===4?315:craft===1?512:387)*(1+load*.10),.22);
  smooth(turbine.gain,.018+load*.018);
  smooth(turbine2.gain,.006+load*.009);
  smooth(air.gain,.026+speed*.115+load*.035);
  smooth(airFilter.frequency,650+speed*1750+load*250);
 }
 function play(){
  if(closed)return;
  try{if(!ctx&&!build())return;enabled=true;if(ctx.state==='suspended')ctx.resume().catch(()=>{});smooth(master.gain,.76,.07);update(flight)}catch(e){if(ctx){ctx.close().catch(()=>{});ctx=null;}}
 }
 function pause(){enabled=false;if(ctx&&master)smooth(master.gain,0,.045)}
 function dispose(){if(closed)return;closed=true;enabled=false;if(ctx)ctx.close().catch(()=>{});ctx=null}
 return {play,pause,dispose,update};
}
