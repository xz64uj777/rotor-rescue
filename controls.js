// Keep the neutral grip fixed until explicit calibration.
export function flightControls(field, settings, message, calibration = {}) {
  const input = {x: 0, z: 0, thrust: 0, yaw: 0};
  const actions = field.querySelector('.flightactions');
  const resetters = [], wrappers = [];
  function axis(label, key) {
    const wrapper = document.createElement('div');
    wrapper.className = 'flight-axis axis-' + key;
    wrapper.textContent = label;
    const vertical = key === 'thrust';
    const slider = document.createElement('div');
    slider.className = 'axis-track';
    slider.tabIndex = 0;
    slider.setAttribute('role','slider');
    slider.setAttribute('aria-label',label);
    slider.setAttribute('aria-orientation',vertical?'vertical':'horizontal');
    slider.setAttribute('aria-valuemin','-100');
    slider.setAttribute('aria-valuemax','100');
    const knob = document.createElement('i');
    slider.append(knob);
    wrapper.append(slider);
    field.append(wrapper); wrappers.push(wrapper);
    field.classList.add('has-' + key);
    function set(value) {
      input[key] = Math.max(-1,Math.min(1,value));
      slider.setAttribute('aria-valuenow',Math.round(input[key]*100));
      knob.style[vertical?'top':'left'] = (50+input[key]*(vertical?-40:40))+'%';
    }
    let pointer = null;
    function drag(e) {
      if(e.pointerId !== pointer)return;
      const r = slider.getBoundingClientRect();
      set(vertical ? (.5-(e.clientY-r.top)/r.height)/.4 : ((e.clientX-r.left)/r.width-.5)/.4);
    }
    function reset(){pointer=null;set(0)}
    slider.onpointerdown = e => {
      if(pointer!==null)return;
      e.preventDefault();pointer=e.pointerId;slider.setPointerCapture(pointer);drag(e);
    };
    slider.onpointermove = drag;
    slider.onpointerup = slider.onpointercancel = slider.onlostpointercapture = e => {
      if(e.pointerId===pointer)reset();
    };
    slider.onkeydown = e => {
      if(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].includes(e.key)){
        e.stopPropagation();e.preventDefault();set(['ArrowUp','ArrowRight'].includes(e.key)?1:-1);
      }
    };
    slider.onkeyup = slider.onblur = reset;
    reset();
    resetters.push(reset);
  }
  if (settings.thrust) {
    axis('Thrust ↑ / ↓','thrust');
    for (const key of ['e','q']) actions.querySelector('[data-key='+key+']').hidden = true;
  }
  if (settings.yaw) axis('Yaw ← / →','yaw');
  let active=true, sensorTimer, samples=[], sampleAngle, lastSample=0, filtered=false, manualCalibration=false;
  const pad = field.querySelector('.pad');
  const screenAngle=()=> (screen.orientation?.angle ?? window.orientation ?? 0)*Math.PI/180;
  function setNeutral(v){
    const len=Math.hypot(...v)||1;
    calibration.neutral=v.map(n=>n/len);
    manualCalibration=false;samples=[];clearTimeout(sensorTimer);input.x=input.z=0;filtered=false;
    pad.style.display='none';message('Tilt calibrated');
  }
  function waitForMotion(){
    clearTimeout(sensorTimer);
    pad.style.display='';
    // Only nudge for motion on devices that actually report orientation (phones/tablets); desktops fly with keys/arrows.
    if(!('DeviceOrientationEvent' in window)||window.matchMedia?.('(pointer:coarse)')?.matches===false)return;
    sensorTimer=setTimeout(()=>{if(active&&!calibration.neutral)message('No motion data yet. Move your device slightly; arrows remain available.');},1500);
  }
  function orient(e) {
    if (!active || !settings.tilt || !Number.isFinite(e.beta) || !Number.isFinite(e.gamma)) return;
    const angle = screenAngle();
    pad.style.display='none'; clearTimeout(sensorTimer);
    const rad=Math.PI/180,b=e.beta*rad,g=e.gamma*rad;
    // Gravity vector in device coordinates; avoids Euler angle wrap and cross-axis drift.
    const sideGravity=Math.cos(b)*Math.sin(g), pitchGravity=Math.sin(b);
    // Express both the grip and live gravity in screen axes before comparing them.
    const v=[sideGravity*Math.cos(angle)+pitchGravity*Math.sin(angle),
      pitchGravity*Math.cos(angle)-sideGravity*Math.sin(angle),Math.cos(b)*Math.cos(g)];
    calibration.latest={v,angle};
    if(manualCalibration)setNeutral(v);
    if (!calibration.neutral) {
      if(sampleAngle!==angle){samples=[];sampleAngle=angle}
      // Take a neutral reading only from a steady grip, never from a moving average in flight.
      if(samples.length && samples[0].reduce((sum,n,i)=>sum+n*v[i],0)<Math.cos(2*rad))samples=[];
      samples.push(v);
      if(samples.length<8){input.x=input.z=0;return}
      const mean=[0,1,2].map(i=>samples.reduce((sum,p)=>sum+p[i],0)/samples.length);
      setNeutral(mean);
    }
    const n=calibration.neutral;
    const dot=(a,b)=>a.reduce((sum,x,i)=>sum+x*b[i],0);
    // Tangent directions at the calibrated grip, with a fallback for near-vertical devices.
    let right=[n[2],0,-n[0]],length=Math.hypot(...right);
    right=length>.04?right.map(x=>x/length):[1,0,0];
    if(right[0]<0)right=right.map(x=>-x);
    const forward=[n[1]*right[2]-n[2]*right[1],n[2]*right[0]-n[0]*right[2],n[0]*right[1]-n[1]*right[0]];
    const side=Math.asin(Math.max(-1,Math.min(1,dot(v,right))))/rad;
    const pitch=Math.asin(Math.max(-1,Math.min(1,dot(v,forward))))/rad;
    const axisValue=(v,gain)=>Math.sign(v)*Math.min(1,Math.max(0,Math.abs(v)-(settings.deadzone??1.3))*(gain??settings.sensitivity??1)/20);
    const x=axisValue(side,settings.rollGain),z=axisValue(pitch,settings.pitchGain);
    const now=performance.now(),alpha=filtered?1-Math.exp(-Math.max(1,now-lastSample)/65):1;
    input.x+=(x-input.x)*alpha;input.z+=(z-input.z)*alpha;
    lastSample=now;filtered=true;
  }
  async function enable() {
    try {
      const sensor = window.DeviceOrientationEvent;
      if (!sensor) {if(active) message('Tilt unavailable. Choose Arrows in Flight Settings.');return}
      if (sensor.requestPermission && await sensor.requestPermission() !== 'granted') {
        if(active) message('Motion access declined. Choose Arrows in Flight Settings.');
        return;
      }
      if(active) window.addEventListener('deviceorientation',orient);
    } catch {if(active) message('Tilt unavailable. Choose Arrows in Flight Settings.')}
  }
  if (settings.tilt) {
    waitForMotion(); // Keep arrows usable until a real sensor reading arrives.
    enable();
  } else {delete calibration.latest;}
  input.reset = () => {input.x=input.z=0;filtered=false;resetters.forEach(reset=>reset())};
  input.calibrate = () => {
    if(!settings.tilt)return;
    const latest=calibration.latest;
    calibration.neutral=null;samples=[];input.reset();
    // Android may not emit another orientation event while the user holds still.
    // Use the last valid reading in the current screen orientation immediately.
    if(latest&&latest.angle===screenAngle()){setNeutral(latest.v);return}
    manualCalibration=true;waitForMotion();message('Hold your device steady to calibrate tilt.');
  };
  input.stop = () => {active=false;clearTimeout(sensorTimer);input.reset();window.removeEventListener('deviceorientation',orient);wrappers.forEach(w=>w.remove());field.classList.remove('has-yaw','has-thrust');pad.style.display='';for(const key of ['e','q'])actions.querySelector('[data-key='+key+']').hidden=false};
  return input;
}
