// Local advisory flight recorder. No changes to simulation or mission outcomes.
const finite=v=>typeof v==='number'&&Number.isFinite(v);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const value=v=>finite(v)?v:null;
export function createFlightRecorder(){
 const samples=[];let frozen=null;
 function record(q,force=false){
  if(frozen||!finite(q.t))return;
  const row={t:q.t,speed:value(q.speed),alt:value(q.alt),vertical:value(q.vertical),fuel:value(q.fuel),tension:value(q.tension),peakTension:value(q.tension),swing:value(q.swing),cable:value(q.cable),pitch:value(q.pitch),roll:value(q.roll),thrust:value(q.thrust),hover:!!q.hover,fault:['power','hydraulics'].includes(q.fault)?q.fault:null};
  for(const key of ['rawBeta','rawGamma','heading','vx','vz','slingX','slingZ'])row[key]=value(q[key]);
  const last=samples[samples.length-1];
  if(last&&row.t<last.t)samples.length=0;
  if(last&&row.t>=last.t&&row.t-last.t<.25&&!force){
   if(row.tension!==null)last.peakTension=Math.max(last.peakTension??0,row.tension);
   return;
  }
  if(last&&row.t===last.t){row.peakTension=Math.max(last.peakTension??0,row.peakTension??0);if(last.peakTension===null&&row.tension===null)row.peakTension=null;samples.pop();}
  samples.push(row);
  while(samples.length&&(samples[0].t<row.t-20||samples.length>84))samples.shift();
 }
 function capture(q){if(!frozen){record(q,true);frozen=samples.map(r=>({...r}));}return frozen.map(r=>({...r}));}
 return {record,capture,snapshot:()=>samples.map(row=>({...row}))};
}
const fmt=(v,suffix='',digits=0)=>finite(v)?v.toFixed(digits)+suffix:'—';
const pct=v=>finite(v)?fmt(clamp(v,-1,1)*100,'%'):'—';
export function incidentDetails(report){
 const rows=Array.isArray(report?.samples)?report.samples.filter(r=>r&&finite(r.t)).slice(-84):[];
 if(!rows.length)return '';
 const last=rows[rows.length-1],peaks=rows.map(r=>r.peakTension).filter(finite),speeds=rows.map(r=>r.speed).filter(finite);
 const selected=[last];for(const ago of [.25,.5,.75,1,1.25,1.5,1.75,2,3,5,10,15,20]){const row=rows.findLast(r=>r.t<=last.t-ago);if(row&&!selected.includes(row))selected.push(row);}
 const line=r=>'<tr><td>'+fmt(r.t-last.t,'s',1)+'</td><td>'+fmt(r.speed)+'</td><td>'+fmt(r.alt)+'</td><td>'+fmt(r.vertical)+'</td><td>'+pct(r.thrust)+'</td><td>'+fmt(r.tension,'%')+'</td></tr>';
 return '<details class="panel" style="padding:10px;margin:10px 0"><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:700">Flight recorder · view details</summary><p class="copy">Last '+fmt(last.t-rows[0].t,' seconds',1)+' of recorded flight. Peak speed '+fmt(speeds.length?Math.max(...speeds):null,' mph')+' · peak cable tension '+fmt(peaks.length?Math.max(...peaks):null,'%')+'.</p><p class="copy"><strong>At incident:</strong> '+fmt(last.speed,' mph')+' · '+fmt(last.alt,' ft AGL')+' · vertical '+fmt(last.vertical,' ft/min')+' · fuel '+fmt(last.fuel,'%')+'<br>Cable '+fmt(last.cable,' ft')+' · swing '+fmt(last.swing,'°')+' · tension '+fmt(last.tension,'%')+'<br>Pitch command '+pct(last.pitch)+' (− forward) · roll '+pct(last.roll)+' (− left) · thrust '+pct(last.thrust)+' (− descend)<br>Hover assist '+(last.hover?'ON':'OFF')+' · fault '+(last.fault==='power'?'engine power':last.fault==='hydraulics'?'hydraulics':'none')+'</p><div style="overflow-x:auto"><table style="border-collapse:collapse;width:100%;font-size:11px;font-variant-numeric:tabular-nums;text-align:right"><thead><tr><th>Time</th><th>mph</th><th>AGL ft</th><th>ft/min</th><th>Thrust</th><th>Tension</th></tr></thead><tbody>'+selected.map(line).join('')+'</tbody></table></div><p class="copy">Negative vertical speed = descent. — means unavailable. Cable tension is simulated. This is telemetry, not a certified cause analysis.</p></details>';
}
