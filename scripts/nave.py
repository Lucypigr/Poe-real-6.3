"""blender -b -t 3 -P scripts/nave.py . Stone modules in metres, Z up."""
import bpy,bmesh,random,math,os
from mathutils import Vector,Matrix
from math import pi,sin,cos
random.seed(933)
def begin():
    global points,faces,pigments
    bpy.ops.wm.read_factory_settings(use_empty=True)
    points,faces,pigments=[],[],[]
stone=(.62,.62,.63);bronze=(.62,.33,.108);iron=(.095,.086,.075)
def stack(rows,n=8,c=stone,a=0):
    first=len(points)
    for z,x,y,w,h in rows:
        for i in range(n):
            t=2*pi*i/n+a
            points.append((x+cos(t)*w,y+sin(t)*h,z))
            pigments.append(c)
    top=len(points)-n
    faces.append(list(reversed(range(first,first+n))))
    faces.append(list(range(top,top+n)))
    for j in range(first,top,n):
        for i in range(n):
            k=(i+1)%n
            faces.append([j+i,j+k,j+k+n,j+i+n])
def block(x,y,z,w,h,l,c=stone):
    stack([(t,x,y,w*.70711,h*.70711) for t in (z-l/2,z+l/2)],4,c,pi/4)
def shaft(x,y,z,z2,r,r2,c=stone,n=8):
    stack([(z,x,y,r,r),(z2,x,y,r2,r2)],n,c)
def band(path,r,c=stone):
    start=len(points)
    for j,p in enumerate(path):
        v=(Vector(path[min(len(path)-1,j+1)])-Vector(path[max(0,j-1)])).normalized()
        a=v.cross(Vector((0,1,0))).normalized();b=v.cross(a)
        for i in range(6):
            points.append(tuple(Vector(p)+r*(a*cos(i*pi/3)+b*sin(i*pi/3))))
            pigments.append(c)
            if j:
                u=start+6*(j-1)
                k=(i+1)%6
                faces.append([u+i,u+k,u+6+k,u+6+i])
def arc(x,y,z,w,h,r,c=stone):
    for s in (-1,1):
        band([(x+s*w*(1-(j/10)**2),y,z+h*j/10) for j in range(11)],r,c)
def save(name,bevel):
    data=bpy.data.meshes.new(name)
    data.from_pydata(points,[],faces)
    obj=bpy.data.objects.new(name,data)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active=obj;obj.select_set(True)
    col=data.color_attributes.new(name="Tint",type='FLOAT_COLOR',domain='POINT')
    # Bake hemispherical fill and foot darkening into the module's linear colours.
    data.update()
    for v,c in zip(data.vertices,pigments):
        f=(.77+.23*v.normal.z)*(.52+.48*min(1,max(0,v.co.z)*1.4))
        col.data[v.index].color=(*[a*f for a in c],1)
    if bevel:
        # The same masonry before bevel subdivision for small screens.
        uv=data.uv_layers.new()
        for f in data.polygons:
            i=max(range(3),key=lambda i:abs(f.normal[i]))
            for k in f.loop_indices:
                p=data.vertices[data.loops[k].vertex_index].co
                uv.data[k].uv=(p[(i+1)%3]*.43,p[(i+2)%3]*.43)
        bpy.ops.export_scene.gltf(filepath=os.path.abspath('public/'+name+'Lite.glb'),export_format='GLB',export_vertex_color='ACTIVE',export_materials='NONE',export_yup=True)
        data.uv_layers.remove(uv)
        mod=obj.modifiers.new('Chipped arris','BEVEL')
        mod.width=bevel;mod.segments=1;mod.angle_limit=.85
        bpy.ops.object.modifier_apply(modifier=mod.name)
    data=obj.data
    uv=data.uv_layers.new()
    for f in data.polygons:
        i=max(range(3),key=lambda i:abs(f.normal[i]))
        for k in f.loop_indices:
            p=data.vertices[data.loops[k].vertex_index].co
            uv.data[k].uv=(p[(i+1)%3]*.43,p[(i+2)%3]*.43)
    bpy.ops.export_scene.gltf(filepath=os.path.abspath('public/'+name+'.glb'),export_format='GLB',export_vertex_color='ACTIVE',export_materials='NONE',export_yup=True)
begin()
for level in range(11):
    x=-2.02
    while x<1.99:
        w=min(2.02-x,random.uniform(.51,1.055))
        block(x+w/2,0,level*.39+.194,w-.012,.49+random.uniform(-.042,.042),.38,tuple(k*random.uniform(.73,1) for k in stone))
        x+=w
for s in [-1,1]:
    for j in range(3):
        x=s*(.82+.098*j)
        shaft(x,-.34,0,2.49,.083,.078)
        arc(0,-.34,2.49,abs(x),1.3+.115*j,.061,bronze if j==1 else stone)
        for z in [.36,2.32,2.46]:shaft(x,-.34,z,z+.086,.129,.119,bronze)
    x=.395*s
    arc(x,-.355,2.49,.385,.654,.047)
    block(x,-.29,1.59,.748,.065,1.89,iron)
    for j in range(-1,2):
        shaft(x+.22*j,-.389,.63,2.49,.026,.027,bronze,5)
    block(x,-.391,1.32,.78,.066,.056,bronze)
    block(x,-.391,2.29,.78,.066,.066,bronze)
for z,w,h in [(.21,.97,.41),(.51,.8,.13),(4.17,.74,.21),(4.34,.91,.135)]:block(0,0,z,4.045,w,h)
band([(.229*cos(t*pi/12),-.37,3.24+.229*sin(t*pi/12)) for t in range(25)],.038,bronze)
save('Lancet',.017)
begin()
block(0,0,.14,1.54,1.54,.28)
for z,r,h in [(.27,.83,.18),(.45,.75,.125),(.58,.686,.26),(.84,.647,.08),(.92,.594,2.12),(3.04,.714,.146),(3.18,.744,.154),(3.334,.816,.25)]:
    shaft(0,0,z,z+h,r,r*.958,stone,12)
for i in range(8):
    x=.54*cos(i*pi/4);y=.54*sin(i*pi/4)
    shaft(x,y,.6,3.3,.127,.093)
    for z in [.67,.83,2.85,3]:shaft(x,y,z,z+.062,.149,.147,bronze)
    shaft(x,y,3.52,4.3+.33*(i%2),.133,.009)
    shaft(x,y,3.54,3.68,.145,.108,bronze)
shaft(0,0,3.52,4.13,.45,.287)
shaft(0,0,4.13,4.99,.298,.01,bronze)
save('Cluster',.012)
begin()
for z,w,h,y in [(.15,3.46,.3,1.8),(.34,3.2,.12,1.59),(.75,2.9,.76,1.35),(1.21,3.37,.18,1.63),(1.34,3.2,.08,1.59)]:block(0,0,z,w,y,h)
for j in range(-3,4):
    x=j*.395
    shaft(x,-.72,.32,.89,.05,.055,bronze)
    arc(x+.199,-.72,.89,.198,.254,.031,bronze)
    shaft(x,.42,1.35,2.29+1.3*cos(j*.51),.124,.014,bronze)
for r in [.96,1.065]:
    band([(r*cos(i*pi/24),.34,2.73+r*sin(i*pi/24)) for i in range(49)],.044,bronze)
save('Reliquary',.02)
begin()
for i in range(29):
    x=random.uniform(-1.4,1.4);y=random.uniform(-.42,.42);w=random.uniform(.032,.218)
    stack([(-.025,x,y,w,.71*w),(.48*w,x+.04,y,w*.809,w*.74),(.89*w,x,y+.055,w*.382,w*.459)],5,stone,i)
save('Scree',0)
