export function selectDispatchVoice(voices,preferred=''){
 const english=voices.filter(v=>/^en(?:[-_]|$)/i.test(v.lang||''));
 const exact=english.find(v=>v.voiceURI===preferred);
 if(exact)return exact;
 const rank=v=> (/natural|neural|premium|enhanced|online|wavenet/i.test(v.name)?100:0)+(/google/i.test(v.name)?30:0)+(/^en[-_]US$/i.test(v.lang)?12:0)+(v.default?3:0)+(!v.localService?2:0);
 return english.slice().sort((a,b)=>rank(b)-rank(a))[0];
}
export function dispatchUtterance(text,env=globalThis,preferred=''){
 const u=new env.SpeechSynthesisUtterance(text);
 u.lang='en-US';u.rate=.92;u.pitch=1;u.volume=.88;
 const voice=selectDispatchVoice(env.speechSynthesis?.getVoices?.()||[],preferred);
 if(voice){u.voice=voice;u.lang=voice.lang;}
 return u;
}
export function createDispatchRadio(isEnabled,env=globalThis,getVoice=()=> ''){
 const synth=env.speechSynthesis,Utterance=env.SpeechSynthesisUtterance;
 let unlocked=false,active=null,pending=null,closed=false;
 let interrupted=null,wordStart=0;
 const heard=new Map();
 function pump(){
  if(closed||!unlocked||!isEnabled()||active||(!interrupted&&!pending)||!synth||!Utterance)return;
  const cue=interrupted||pending;if(interrupted)interrupted=null;else pending=null;
  try{
   const u=dispatchUtterance(cue.text,env,getVoice());
   active=u;wordStart=0;u.onboundary=e=>{if(active===u&&e.name==="word")wordStart=e.charIndex};const done=()=>{if(active===u){active=null;pump()}};u.onend=done;u.onerror=done;synth.speak(u);
  }catch{active=null;}
 }
 function say(text,priority=false){
  if(closed||!isEnabled()||!synth||!Utterance)return;
  const now=Date.now(),last=heard.get(text);if(last!==undefined&&now-last<18000)return;
  heard.set(text,now);if(!pending||priority||!pending.priority)pending={text,priority};pump();
 }
 function unlock(){unlocked=true;pump()}
 function suspend(){if(active){interrupted={text:active.text.slice(wordStart)};active=null;try{synth.cancel()}catch{}}}
 function silence(){interrupted=null;pending=null;if(active){active=null;try{synth?.cancel()}catch{}}}
 function sync(){if(!isEnabled())silence();else pump()}
 function dispose(){closed=true;silence();heard.clear()}
 return {say,unlock,suspend,silence,sync,dispose};
}
