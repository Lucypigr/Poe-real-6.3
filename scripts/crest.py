"""blender -b -t 2 -P scripts/crest.py. Export a fluted kite shield in socket coordinates."""
import bpy, json, math
from pathlib import Path
verts=[]
faces=[]
for j,(r,depth) in enumerate([(1,0),(1,.046),(.9,.062),(.84,.043),(.16,.122),(.01,.145)]):
    for i in range(24):
        a=i*math.pi/12
        verts.append([r*.36*math.sin(a)*(1+.34*math.cos(a)),r*.63*math.cos(a),depth+.009*(i%2)])
        if j:
            A=(j-1)*24+i
            B=(j-1)*24+(i+1)%24
            faces.append((A,A+24,B+24,B))
faces.append(tuple(range(24)))
mesh=bpy.data.meshes.new("West Gate")
mesh.from_pydata(verts,[],faces)
mesh.validate()
mesh.calc_loop_triangles()
Path("scripts/crest.json").write_text(json.dumps([[list(v.co) for v in mesh.vertices],[list(t.vertices) for t in mesh.loop_triangles]]))
