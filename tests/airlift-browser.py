"""Run against a local static server: python tests/airlift-browser.py http://localhost:8405."""
import os
import sys
from playwright.sync_api import sync_playwright

# Start at controlled sling positions. Flight frames still compute contact, zone,
# HUD, touchdown, awards and storage using the game code.
fixture = """
window.liftTest = {
 pose(zone, gap) {
  const p={base:{x:0,z:0},depot,plant,pumpDrop,wrong:{x:10,z:38}}[zone];
  x=p.x;z=p.z-hoistMount.z;y=supportSurface(p.x,p.z)+10;
  craft.rotation.set(0,0,0);craft.position.set(x,y,z);craft.updateMatrixWorld(true);
  grounded=false;vx=vy=vz=0;slingLifted=true;aboard=true;
  if(industrial && industrialStage===0)industrialStage=1;
  if(industrial && industrialStage===2)industrialStage=3;
  slingLength=10+hoistMount.y-harnessHeight-gap;slingX=slingZ=swingVx=swingVz=0;
 },
 state(){return {supported:loadSupported,ready:releaseReady,aboard,stage:industrialStage,
  zone:cargoRelease.zone,label:winch.textContent,returning:currentAirliftPhase().returning}},
 land(){x=z=vx=vz=0;y=padSurface(0,0)+1.36;vy=-.3;grounded=false},
 replayFinish(){finish(true,'Duplicate callback')},
 emergency(){emergency.click();emergency.click()},
 skip(){skipPump.click()}
};
"""
def run(page, mission, ending):
    page.goto(sys.argv[1])
    page.evaluate("""localStorage.setItem('rotor-rescue-v1',JSON.stringify({
        craft:2,owned:[0,2],credits:1000,graphics:'Low',engine:'Classic WebGL',tilt:false,audio:false
    }))""")
    page.reload()
    page.locator('nav [data-page=Missions]').click()
    page.locator(f'[data-act=brief{mission}]').click()
    page.locator(f'[data-act=fly{mission}]').click()
    page.wait_for_function("!!window.liftTest")
    def step(n):
        page.evaluate("""n=>{for(let i=0;i<n&&window.flightFrame;i++){
            const f=flightFrame;window.flightFrame=null;f(window.flightTime+=50)
        }}""", n)
    def pose(zone, gap):
        page.evaluate("([z,g])=>liftTest.pose(z,g)", [zone, gap])
        step(8)
        return page.evaluate("liftTest.state()")
    def release():
        page.keyboard.press('c')
    credits = lambda: page.evaluate("JSON.parse(localStorage.getItem('rotor-rescue-v1')).credits")
    zone = 'plant' if mission==9 else ending if ending!='emergency' else 'base'
    state=pose(zone,2)
    assert not state['supported'] and not state['ready'],state
    release()
    assert page.evaluate("liftTest.state().aboard")
    state=pose('wrong',0)
    assert state['supported'] and not state['ready'],state
    release()
    assert page.evaluate("liftTest.state().aboard")
    if ending=='emergency':
        page.evaluate("liftTest.emergency()")
        assert not page.evaluate("liftTest.state().aboard")
    else:
        state=pose(zone,0)
        assert state['supported'] and state['ready'] and state['label']=='Release now',state
        release()
        assert not page.evaluate("liftTest.state().aboard")
        assert credits()==1000
        if ending=='skip':
            page.evaluate("liftTest.skip()")
        if ending=='pump':
            state=pose('pumpDrop',0)
            assert state['zone']=='pump' and state['ready'],state
            release()
        assert page.evaluate("liftTest.state().returning")
    page.evaluate("liftTest.land()")
    step(3)
    earned=credits()-1000
    if ending=='emergency':
        assert earned==0 and 'without payout' in page.locator('#overlay').inner_text().lower()
    else:
        assert earned=={'skip':4875,'pump':5813,'depot':2425,'base':2075}[ending],earned
        report=page.locator('#overlay').inner_text()
        bonus={'skip':0,'pump':750,'depot':350,'base':0}[ending]
        assert ('+'+str(bonus)) in report and 'MISSION SUCCESS' in report.upper(),report
        page.evaluate("liftTest.replayFinish()")
        assert credits()==1000+earned
    print(mission,ending,earned,flush=True)

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),
                              args=['--no-sandbox','--enable-unsafe-swiftshader'])
    for mission,ending in [(16,'base'),(16,'depot'),(9,'skip'),(9,'pump'),(16,'emergency'),(9,'emergency')]:
        page=browser.new_page(ignore_https_errors=True,viewport={'width':750,'height':500})
        page.add_init_script("""const raf=window.requestAnimationFrame.bind(window);
          window.requestAnimationFrame=f=>{if(f.name!=='frame')return raf(f);
            window.flightFrame=f;window.flightTime??=performance.now();return 98765}""")
        def patch(route):
            response=route.fetch()
            marker='frame(last)'
            source=response.text()
            assert source.count(marker)==1
            route.fulfill(response=response,body=source.replace(marker,fixture+marker))
        page.route('**/flight.js*',patch)
        run(page,mission,ending)
        page.close()
    browser.close()
