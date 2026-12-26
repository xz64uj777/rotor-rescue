// GitHub-only offline preview: bundle the original modules and packaged art into
// one file. The normal web build and production Pages configuration are unchanged.
import {build} from 'esbuild';
import {readFile,readdir,mkdir,writeFile} from 'node:fs/promises';
import {resolve,basename,extname} from 'node:path';
const root=resolve(import.meta.dirname,'..'),out=resolve(root,'fold-playable');
const read=path=>readFile(resolve(root,path),'utf8');
const types={'.webp':'image/webp','.ttf':'font/ttf','.svg':'image/svg+xml','.wav':'audio/wav'};
const assets={};
for(const name of await readdir(resolve(root,'assets'))){
 const mime=types[extname(name)];if(!mime)continue;
 assets[name]='data:'+mime+';base64,'+(await readFile(resolve(root,'assets',name))).toString('base64');
}
const images=Object.fromEntries(Object.entries(assets).filter(([name])=>name.endsWith('.webp')));
const noise='data:text/javascript;base64,'+Buffer.from(await read('rotor-noise.js')).toString('base64');
const result=await build({absWorkingDir:root,entryPoints:['app.js'],bundle:true,write:false,format:'esm',platform:'browser',target:'es2022',plugins:[{
 name:'offline-assets',
 setup(context){
  context.onLoad({filter:/\/(app|fleet-previews|rotor-audio)\.(js|mjs)$/},async({path})=>{
   const name=basename(path);let source=await readFile(path,'utf8');
   if(name==='app.js'){
    const before=source;
    source=source.replace("img=i=>'background-image:url(assets/'+(i===14?'cablecar':levels[i][3])+'.webp?v=rotor56)'","img=i=>'background-image:url('+offlineImages[(i===14?'cablecar':levels[i][3])+'.webp']+')'");
    source=source.replace(/function airStyle\(i\)\{[^\n]+\}/,"function airStyle(i){return 'background-image:url('+offlineImages[['air','quad','atlas','chinook','skycrane','raven','raven','raven'][i]+'.webp']+');background-size:cover;background-position:center'}");
    if(source===before||source.includes("background-image:url(assets/"))throw Error('Offline art transformation missed app.js');
    source='const offlineImages='+JSON.stringify(images)+';\n'+source;
    source=source.replace("engine:'Auto'","engine:'Classic WebGL'");
   }else if(name==='fleet-previews.mjs')source=source.replace("'assets/chinook.webp?v=rotor84'",JSON.stringify(images['chinook.webp']));
   else source=source.replace("new URL('./rotor-noise.js?v=rotor13',import.meta.url)",JSON.stringify(noise));
   return {contents:source,loader:'js',resolveDir:root};
  });
 }
}]});
let css=(await read('fonts.css'))+'\n'+(await read('style.css'));
css=css.replace(/url\((['"]?)assets\/([^)'"]+)\1\)/g,(match,quote,name)=>assets[name]?'url("'+assets[name]+'")':match);
let html=await read('index.html');
html=html.replace(/<link rel="stylesheet"[^>]+>/g,'').replace('</head>',()=>'<style>'+css+'</style></head>');
html=html.replace(/<script type="module" src="app\.js[^"]*"><\/script>/,()=>'<script type="module">'+result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script>');
if(html.includes('src="app.js')||html.includes('url(assets/'))throw Error('Offline bundle still references external game assets');
await mkdir(out,{recursive:true});
await writeFile(resolve(out,'rotor-rescue-fold.html'),html);
await writeFile(resolve(out,'README.txt'),'ROTOR RESCUE - isolated Fold playtest\nExtract this ZIP, then open rotor-rescue-fold.html using Chrome. No production game files are changed. A file-based test has separate browser storage, so your normal GitHub Pages career is not loaded. Mobile file handling, tilt sensors, speech and audio worklets may be restricted by the browser. Choose Classic WebGL if needed.\n');
console.log('Wrote self-contained preview:',html.length,'characters');
