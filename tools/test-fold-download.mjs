import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try{
 const page=await browser.newPage({viewport:{width:884,height:1104}});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.addInitScript(()=>{localStorage.setItem('rotor-rescue-v1',JSON.stringify({credits:4000,owned:[0,7],craft:7,done:[],tilt:false,engine:'Classic WebGL',graphics:'Low',audio:false,difficulty:'Casual'}));});
 await page.goto(pathToFileURL(resolve('fold-playable/rotor-rescue-fold.html')).href);
 await page.locator('main h1').waitFor({timeout:30000});
 await page.getByRole('button',{name:'Missions',exact:true}).click();
 await page.locator('[data-act=brief16]').click();
 await page.locator('[data-act=fly16]').click();
 await page.locator('#flight canvas').first().waitFor({timeout:90000});
 await page.waitForFunction(()=>document.querySelector('#cameraView')?.title?.includes('Camera ·'),null,{timeout:90000});
 await page.screenshot({path:'fold-playable/flight-preview.png'});
 assert.deepEqual(errors,[]);
 console.log('Standalone HTML opens and launches Night Medevac from a local file.');
}finally{await browser.close();}
