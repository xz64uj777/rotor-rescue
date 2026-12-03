// The first sensor reading after takeoff or resume defines the neutral grip.
export function flightControls(field, settings, message) {
  const input = {x: 0, z: 0, thrust: 0, yaw: 0};
  const actions = field.querySelector('.flightactions');
  const resetters = [];
  function axis(label, key) {
    const wrapper = document.createElement('label');
    wrapper.className = 'flight-axis axis-' + key;
    wrapper.textContent = label;
    const slider = document.createElement('input');
    Object.assign(slider, {type:'range', min:-100, max:100, value:0});
    slider.setAttribute('aria-label', label);
    wrapper.append(slider);
    field.append(wrapper);
    field.classList.add('has-' + key);
    const reset = () => {slider.value = 0; input[key] = 0};
    slider.oninput = () => {input[key] = Number(slider.value)/100};
    slider.onpointerdown = e => slider.setPointerCapture(e.pointerId);
    for (const event of ['pointerup','pointercancel','lostpointercapture','keyup','blur']) slider.addEventListener(event,reset);
    resetters.push(reset);
  }
  if (settings.thrust) {
    axis('Thrust ↑ / ↓','thrust');
    for (const key of ['e','q']) actions.querySelector('[data-key='+key+']').hidden = true;
  }
  if (settings.yaw) axis('Yaw ← / →','yaw');
  let neutral, active=true, previousAngle;
  const pad = field.querySelector('.pad');
  const panel = document.createElement('div');
  panel.className = 'tilt-panel';
  const status = document.createElement('span');
  const arrows = document.createElement('button');
  arrows.textContent = 'Use arrows';
  panel.append(status, arrows);
  let steering = settings.tilt;
  arrows.onclick = () => {
    steering = false;
    input.x = input.z = 0;
    window.removeEventListener('deviceorientation',orient);
    panel.remove();
    pad.style.display = '';
  };
  function orient(e) {
    if (!active || !steering || !Number.isFinite(e.beta) || !Number.isFinite(e.gamma)) return;
    const angle = (screen.orientation?.angle ?? window.orientation ?? 0)*Math.PI/180;
    if (!neutral || previousAngle!==angle) neutral = [e.gamma,e.beta];
    previousAngle = angle;
    const side = e.gamma-neutral[0], pitch = e.beta-neutral[1];
    const axisValue = v => Math.sign(v)*Math.min(1,Math.max(0,Math.abs(v)-2)*settings.sensitivity/20);
    input.x = axisValue(side*Math.cos(angle)+pitch*Math.sin(angle));
    input.z = axisValue(pitch*Math.cos(angle)-side*Math.sin(angle));
    if(status.textContent !== 'Tilt active') status.textContent = 'Tilt active';
  }
  async function enable() {
    try {
      const sensor = window.DeviceOrientationEvent;
      if (!sensor) {status.textContent = 'Tilt unavailable';return}
      if (sensor.requestPermission && await sensor.requestPermission() !== 'granted') {
        status.textContent = 'Motion access declined';
        return;
      }
      if(active && steering) window.addEventListener('deviceorientation',orient);
    } catch {status.textContent = 'Tilt unavailable'}
  }
  if (steering) {
    pad.style.display = 'none';
    status.textContent = 'Tilt · waiting for motion';
    field.append(panel);
    enable();
  }
  input.reset = () => {neutral=null;input.x=input.z=0;resetters.forEach(reset=>reset())};
  input.stop = () => {active=false;window.removeEventListener('deviceorientation',orient)};
  return input;
}
