#!/usr/bin/env python3
from pathlib import Path
import re

VER = 'better1'

# index
idx = Path('index.html')
html = idx.read_text()
if 'mission-better.css' not in html:
    html = html.replace('</head>', f'<link rel="stylesheet" href="mission-better.css?v={VER}"></head>', 1)
html = re.sub(r'app\.js\?v=[^"]+', f'app.js?v={VER}', html)
idx.write_text(html)
print('index')

# app.js — import + intel on briefing
app = Path('app.js')
a = app.read_text()
imp = f"import {{missionIntelHtml}} from './mission-better.mjs?v={VER}';\n"
if 'mission-better' not in a:
    lines = a.splitlines(True)
    for i, line in enumerate(lines):
        if line.startswith('import '):
            lines.insert(i, imp)
            a = ''.join(lines)
            break

# Insert intel HTML into briefingAircraft return chain after forecastBrief
marker = 'return forecastBrief(i,override)'
if marker in a and 'missionIntelHtml(' not in a:
    a = a.replace(
        marker,
        "const _cond=state.fleetCare?.[loanerMission(i)?missionAircraft(i):state.craft]?.condition;"
        "return missionIntelHtml(i,levels[i],{weather:(override||(state.weather==='Regional'?levels[i][4]:state.weather)),condition:_cond})+forecastBrief(i,override)",
        1,
    )
    print('briefing intel')
else:
    print('briefing skip', marker in a, 'missionIntelHtml' in a)

a = re.sub(r"flight\.js\?v=[^'\"]+", f'flight.js?v={VER}', a)
app.write_text(a)
print('app')

# flight.js
fl = Path('flight.js')
t = fl.read_text()
fimp = f"import {{missionEndLine,integrityLabel,integrityTone}} from './mission-better.mjs?v={VER}';\n"
if 'mission-better' not in t:
    lines = t.splitlines(True)
    for i, line in enumerate(lines):
        if line.startswith('import '):
            lines.insert(i, fimp)
            t = ''.join(lines)
            break

# Always show integrity chip (generalize medevac-only append)
old = "if(medevacMission)field.querySelector('#instruments').append(medevacStatus);"
new = (
    "field.querySelector('#instruments').append(medevacStatus);"
    "medevacStatus.id='airframeIntegrity';"
    "const _baseIntegrity=(s.fleetCare&&s.fleetCare[s.craft]&&Number.isFinite(s.fleetCare[s.craft].condition))?s.fleetCare[s.craft].condition:100;"
    "let flightIntegrity=_baseIntegrity;"
    "medevacStatus.textContent=integrityLabel(flightIntegrity);"
    "medevacStatus.dataset.tone=integrityTone(flightIntegrity);"
)
if old in t and 'flightIntegrity' not in t:
    t = t.replace(old, new, 1)
    print('integrity always on')
elif 'flightIntegrity' in t:
    print('integrity already')
else:
    print('integrity anchor missing', old in t)

# Update integrity in medevac threat block to use shared helpers if present
old_upd = "medevacStatus.textContent='Airframe '+Math.max(0,Math.round(100-threat.damage))+'%'+(threatZone?' · UNDER FIRE':'');"
if old_upd in t:
    t = t.replace(
        old_upd,
        "flightIntegrity=Math.max(0,_baseIntegrity-threat.damage);"
        "medevacStatus.textContent=integrityLabel(flightIntegrity,!!threatZone);"
        "medevacStatus.dataset.tone=integrityTone(flightIntegrity,!!threatZone);",
        1,
    )
    print('threat integrity update')

# Soft universal integrity tick near heading readout (landing sink wear)
hdg = "headingReadout.textContent='HDG '+String(Math.round((-craft.rotation.y*180/Math.PI+360)%360+360)%360).padStart(3,'0')+'°';"
if 'integrityLabel(flightIntegrity' not in t.split('threat')[0] and hdg in t and '/*better-integrity-tick*/' not in t:
    # only add a non-medevac refresh if flightIntegrity exists — inject after hdg once
    tick = (
        hdg
        + "/*better-integrity-tick*/"
        + "if(typeof flightIntegrity!=='undefined'&&medevacStatus&&!medevacMission){"
        + "medevacStatus.textContent=integrityLabel(flightIntegrity);"
        + "medevacStatus.dataset.tone=integrityTone(flightIntegrity);}"
    )
    t = t.replace(hdg, tick, 1)
    print('integrity tick')

# End radio: find a common success path is hard; hook msg on ended if pattern exists
# Add after practice-gated dispatch opener a stored end helper via monkey — skip if too risky

fl.write_text(t)
print('flight done')
