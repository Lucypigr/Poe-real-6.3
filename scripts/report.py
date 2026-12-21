"""Generate paired rows from the raw compare.mjs logs. Durations in ms."""
import json
from pathlib import Path
def read(tag):
    return {(api,n):json.loads(payload) for api,n,payload in
            (line.split(' ',2) for line in Path('evidence/'+tag+'.log').read_text().splitlines()
             if line.startswith(('gl ','gpu ')))}
baseline=read('before')
candidate=read('after')
assert len(baseline)==len(candidate)==8
print('|後端|怪物|FPS|平均幀 ms|P95 ms|場景 CPU ms|動畫 ms|Draw Calls|Active Meshes|三角面估計|骨架|材質|')
print('|---|---|---|---|---|---|---|---|---|---|---|---|')
for key,a in baseline.items():
    b=candidate[key]
    assert a['resolution']==b['resolution'] and a['frames']==b['frames']
    def fields(row):
        t,cpu,anim,draw,active,tri=row['avg']
        return [round(1000/t,2),t,round(row['p95'],1),cpu,anim,draw,active,tri,row['skeletons'],row['materials']]
    fmt='|'.join(str(x) if x==y else f'{x} → {y}' for x,y in zip(fields(a),fields(b)))
    print('|'+('WebGPU' if key[0]=='gpu' else 'WebGL 2')+'|'+('前庭' if key[1]=='0' else key[1])+'|'+fmt+'|')
