// The first sensor reading after takeoff or resume defines the neutral grip.
export function flightControls(field, settings, message) {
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
  let neutral, active=true, previousAngle, sensorTimer;
  const pad = field.querySelector('.pad');
  function orient(e) {
    if (!active || !settings.tilt || !Number.isFinite(e.beta) || !Number.isFinite(e.gamma)) return;
    const angle = (screen.orientation?.angle ?? window.orientation ?? 0)*Math.PI/180;
    if (!neutral || previousAngle!==angle) neutral = [e.gamma,e.beta];
    previousAngle = angle; pad.style.display='none'; clearTimeout(sensorTimer);
    const side = e.gamma-neutral[0], pitch = e.beta-neutral[1];
    const axisValue = v => Math.sign(v)*Math.min(1,Math.max(0,Math.abs(v)-2)/20);
    input.x = axisValue(side*Math.cos(angle)+pitch*Math.sin(angle));
    input.z = axisValue(pitch*Math.cos(angle)-side*Math.sin(angle));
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
    pad.style.display = ''; // Keep arrows usable until a real sensor reading arrives.
    sensorTimer=setTimeout(()=>{if(active&&!neutral)message('No motion data yet. Arrows remain available.');},1500);
    enable();
  }
  input.reset = () => {neutral=null;input.x=input.z=0;resetters.forEach(reset=>reset())};
  input.stop = () => {active=false;clearTimeout(sensorTimer);input.reset();window.removeEventListener('deviceorientation',orient);wrappers.forEach(w=>w.remove());field.classList.remove('has-yaw','has-thrust');pad.style.display='';for(const key of ['e','q'])actions.querySelector('[data-key='+key+']').hidden=false};
  return input;
}
