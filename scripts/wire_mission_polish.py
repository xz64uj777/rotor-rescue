#!/usr/bin/env python3
from pathlib import Path
import re

# index.html
idx = Path('index.html')
html = idx.read_text()
if 'mission-polish.css' not in html:
    html = html.replace('</head>', '<link rel="stylesheet" href="mission-polish.css?v=polish1"></head>', 1)
html = re.sub(r'app\.js\?v=[^"]+', 'app.js?v=polish1', html)
idx.write_text(html)
print('index ok')

# app.js
app = Path('app.js')
a = app.read_text()
imp = "import {fleetRoleChip} from './mission-polish.mjs?v=polish1';\n"
if 'mission-polish' not in a:
    if a.startswith('import '):
        lines = a.splitlines(True)
        for i, line in enumerate(lines):
            if line.startswith('import '):
                lines.insert(i, imp)
                a = ''.join(lines)
                break
    else:
        a = imp + a

old_ops = "<h3>'+a[0]+'</h3><span class=\"chip\">Equipped</span>"
new_ops = "<h3>'+a[0]+'</h3>'+fleetRoleChip(state.craft)+'<span class=\"chip\">Equipped</span>"
if old_ops in a and 'fleetRoleChip(state.craft)' not in a:
    a = a.replace(old_ops, new_ops, 1)
    print('ops chip')
else:
    print('ops chip skip', old_ops in a)

old_h = "<h3>'+f[0]+'</h3><div class=\"micro\">"
new_h = "<h3>'+f[0]+'</h3>'+fleetRoleChip(i)+'<div class=\"micro\">"
if old_h in a and 'fleetRoleChip(i)' not in a:
    a = a.replace(old_h, new_h, 1)
    print('hangar chip')
else:
    print('hangar chip skip', old_h in a)

a = re.sub(r"flight\.js\?v=[^'\"]+", 'flight.js?v=polish1', a)
app.write_text(a)
print('app ok', 'fleetRoleChip' in a)

# flight.js
fl = Path('flight.js')
t = fl.read_text()
fimp = "import {missionDispatchLine,isPatientMission,patientAboardText} from './mission-polish.mjs?v=polish1';\n"
if 'mission-polish' not in t:
    lines = t.splitlines(True)
    for i, line in enumerate(lines):
        if line.startswith('import '):
            lines.insert(i, fimp)
            t = ''.join(lines)
            break

anchor = "signalReadout=field.querySelector('#flightSignal');"
mount = (
    "signalReadout=field.querySelector('#flightSignal');"
    "const patientCue=document.createElement('div');"
    "patientCue.className='patient-aboard';patientCue.hidden=true;"
    "patientCue.setAttribute('role','status');field.append(patientCue);"
)
if "patientCue.className='patient-aboard'" not in t and anchor in t:
    t = t.replace(anchor, mount, 1)
    print('patient cue mounted')
else:
    print('patient mount skip', anchor in t)

m = re.search(r"const radio=createDispatchRadio\([^;]+\);", t)
if m and 'missionDispatchLine(id)' not in t:
    insert = (
        m.group(0)
        + "if(!practice){const _open=missionDispatchLine(id);msg('Dispatch: '+_open);}"
    )
    t = t[: m.start()] + insert + t[m.end() :]
    print('dispatch opener')
else:
    print('dispatch skip', bool(m))

hdg = "headingReadout.textContent='HDG '+String(Math.round((-craft.rotation.y*180/Math.PI+360)%360+360)%360).padStart(3,'0')+'°';"
if "patientCue.hidden=!showPatient" not in t and hdg in t:
    block = (
        hdg
        + "if(typeof patientCue!=='undefined'&&patientCue){"
        + "const showPatient=isPatientMission(id)&&!!aboard;"
        + "patientCue.hidden=!showPatient;"
        + "if(showPatient){"
        + "const crit=!!(typeof medevacMission!=='undefined'&&medevacMission&&typeof medevac!=='undefined'&&medevac&&medevac.critical);"
        + "patientCue.dataset.critical=crit?'true':'false';"
        + "patientCue.textContent=patientAboardText({count:1,critical:crit});"
        + "}}"
    )
    t = t.replace(hdg, block, 1)
    print('patient tick')
else:
    print('patient tick skip', hdg in t)

fl.write_text(t)
print('flight ok')
