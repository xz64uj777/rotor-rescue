// Fresh stochastic air pressure on every sample; there is no repeating audio clip.
class RotorAirNoise extends AudioWorkletProcessor {
 constructor(){super();this.seed=(Math.random()*4294967296)>>>0||1;this.slow=0;}
 process(inputs,outputs){
  const output=outputs[0][0];if(!output)return true;
  let s=this.seed, slow=this.slow;
  for(let i=0;i<output.length;i++){
   s^=s<<13;s^=s>>>17;s^=s<<5;
   const white=(s>>>0)/2147483648-1;
   slow+=.09*(white-slow);output[i]=.48*white+.9*slow;
  }
  this.seed=s;this.slow=slow;return true;
 }
}
registerProcessor('rotor-air-noise',RotorAirNoise);
