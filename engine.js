// Pinned renderer; classic local r160 remains independent of the network.
import * as classic from './assets/three.js';
const modernURL='https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.webgpu.min.js';
export async function selectEngine(preference='Auto', deps={}){
 const gpu=deps.gpu??globalThis.navigator?.gpu;
 const load=deps.load??(()=>import(modernURL));
 const classicFactory=deps.classic??(()=>new classic.WebGLRenderer({antialias:true,powerPreference:'high-performance'}));
 const makeClassic=(reason='')=>({T:classic,renderer:classicFactory(),label:'WebGL · r160',modern:false,reason});
 if(preference==='Classic WebGL'||(preference==='Auto'&&!gpu))return makeClassic();
 let candidate,abandoned=false,timer;
 const work=async()=>{const T=await load();if(abandoned)throw Error('Renderer setup cancelled');
 candidate=new T.WebGPURenderer({antialias:true,forceWebGL:preference==='Modern WebGL',powerPreference:'high-performance'});
 try{await candidate.init()}catch(error){candidate.dispose();throw error}
 // Initialization may allocate GPU resources after the fallback has started.
 if(abandoned){candidate.dispose();throw Error('Renderer setup cancelled')}
 const label=candidate.backend?.isWebGPUBackend?'WebGPU':'WebGL 2';
 return {T,renderer:candidate,label:label+' · r'+T.REVISION,modern:true,reason:preference==='WebGPU'&&label!=='WebGPU'?'WebGPU unavailable; using WebGL 2.':''};};
 try{return await Promise.race([work(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Renderer startup timed out')),10000)})]);}
 catch(error){abandoned=true;return makeClassic(String(error?.message||error));}
 finally{clearTimeout(timer)}
}
