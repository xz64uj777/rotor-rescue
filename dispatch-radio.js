export function createDispatchRadio(isEnabled,env=globalThis){
 const synth=env.speechSynthesis,Utterance=env.SpeechSynthesisUtterance;
 let unlocked=false,active=null,pending=null,closed=false;
 const heard=new Map();
 function pump(){
  if(closed||!unlocked||!isEnabled()||active||!pending||!synth||!Utterance)return;
  const cue=pending;pending=null;
  try{
   const u=new Utterance(cue.text);u.lang='en-US';u.rate=.96;u.pitch=.85;u.volume=.88;
   const voices=synth.getVoices?.()||[];
   const voice=voices.find(v=>v.localService&&/^en-US$/i.test(v.lang))||voices.find(v=>v.localService&&/^en/i.test(v.lang))||voices.find(v=>/^en-US$/i.test(v.lang));
   if(voice)u.voice=voice;
   active=u;const done=()=>{if(active===u){active=null;pump()}};u.onend=done;u.onerror=done;synth.speak(u);
  }catch{active=null;}
 }
 function say(text,priority=false){
  if(closed||!isEnabled()||!synth||!Utterance)return;
  const now=Date.now(),last=heard.get(text);if(last!==undefined&&now-last<18000)return;
  heard.set(text,now);if(!pending||priority||!pending.priority)pending={text,priority};pump();
 }
 function unlock(){unlocked=true;pump()}
 function silence(){pending=null;if(active){active=null;try{synth?.cancel()}catch{}}}
 function sync(){if(!isEnabled())silence();else pump()}
 function dispose(){closed=true;silence();heard.clear()}
 return {say,unlock,silence,sync,dispose};
}
