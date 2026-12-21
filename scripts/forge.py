"""Build five multipart suits on a common retargeted KayKit motion rig.
Run after assets.py. Local Y follows each bone, actor faces +Z in bind pose.
"""
import json,struct,copy
from pathlib import Path
from math import sin,cos,pi
import numpy as np
from scipy.spatial.transform import Rotation
out=Path("public")
b=(out/"Knight.glb").read_bytes()
l=int.from_bytes(b[12:16],"little")
src=json.loads(b[20:20+l])
nodes=src["nodes"]
joints=src["skins"][0]["joints"][:24]
def read(i):
    a=src['accessors'][i]
    offset=src['bufferViews'][a['bufferView']].get('byteOffset',0)+a.get('byteOffset',0)+l+28
    return np.frombuffer(b,'<f',count=a['count']*dict(SCALAR=1,VEC3=3,VEC4=4)[a['type']],offset=offset).reshape(a['count'],-1).copy()
# Drop unused IK controls and preserve baked deformation joint tracks.
idx={i:j for j,i in enumerate(joints)}
rig=[]
old={}
for i in joints:
    n=nodes[i]
    old[i]=np.array(n.get("translation",[0.,0.,0.]))
    t=old[i].copy()
    if i==30:t[1]=.88
    if i==20:t[1]=.265
    if i==18:t[1]=.215
    if i in [29,25]:t[0]*=.62;t[1]=.045
    if i in [24,28]:t[1]=.412
    if i in [23,27]:t[1]=.395
    if i in [16,9]:t[1]=.104
    if i in [8,15]:t[1]=.30
    if i in [12,5]:t[1:]=[.075,-.018]
    joint=dict(name=n['name'],translation=t.tolist(),rotation=n.get('rotation',[0,0,0,1]))
    kids=[idx[j] for j in n.get('children',[]) if j in idx]
    if kids:joint['children']=kids
    rig.append(joint)
parents={j:i for i,n in enumerate(rig) for j in n.get('children',[])}
def matrices(pose):
    mats=[]
    for i,n in enumerate(pose):
        m=np.eye(4)
        m[:3,:3]=Rotation.from_quat(n['rotation']).as_matrix()
        m[:3,3]=n['translation']
        mats.append(mats[parents[i]]@m if i else m)
    return np.array(mats)
bind=matrices(rig)
base=dict(asset=dict(version="2.0",generator="Oath Forge"),nodes=rig,bufferViews=[],accessors=[],animations=[])
binary=bytearray()
def add(arr,typ,ctype=5126):
    a=np.array(arr,dtype={5126:'<f',5123:'<u2',5121:'u1'}[ctype])
    views=doc["bufferViews"]
    acc=dict(bufferView=len(views),componentType=ctype,type=typ,count=len(a))
    if typ in ['VEC3','SCALAR']:
        acc.update(min=a.reshape(len(a),-1).min(0).tolist(),max=a.reshape(len(a),-1).max(0).tolist())
    views.append(dict(buffer=0,byteLength=a.nbytes,byteOffset=len(raw)))
    raw.extend(a.tobytes())
    raw.extend(bytes(-len(raw)%4))
    doc['accessors'].append(acc)
    return len(doc['accessors'])-1
doc,raw=base,binary
base["skins"]=[dict(joints=list(range(len(rig))),inverseBindMatrices=add(np.linalg.inv(bind).transpose(0,2,1),'MAT4'))]
times={}
for clip in src['animations']:
    anim=dict(name=clip['name'],channels=[],samplers=[])
    tracks={}
    for c in clip['channels']:
        i,k=c['target']['node'],c['target']['path']
        if i not in idx or k=='scale':continue
        sp=clip['samplers'][c['sampler']]
        v=read(sp['output'])
        if k=='translation':v+=np.array(rig[idx[i]][k])-old[i]
        if k=='translation' and np.allclose(v,rig[idx[i]][k],atol=1e-5) and i!=30:continue
        tracks[idx[i],k]=read(sp['input'])[:,0],v
    # Ground soles frame by frame on locomotion tracks, keep airborne actions intact.
    if clip['name'] not in ['Death_A','Dodge_Forward']:
        ts=max((t for t,v in tracks.values()),key=len)
        hips=[]
        for time in ts:
            pose=copy.deepcopy(rig)
            for (i,k),(t,v) in tracks.items():pose[i][k]=v[np.argmin(abs(t-time))].copy()
            mat=matrices(pose)
            floor=min((mat[idx[f]]@np.linalg.inv(bind[idx[f]])@[x,0,z,1])[1] for f,x in [(23,.105),(27,-.105)] for z in [-.082,.179])
            pos=pose[1]['translation']
            pos[1]-=floor
            hips.append(pos)
        tracks[1,'translation']=ts,hips
    for (i,k),(t,v) in tracks.items():
        if t.tobytes() not in times:times[t.tobytes()]=add(t,'SCALAR')
        anim['channels'].append(dict(sampler=len(anim['samplers']),target=dict(node=i,path=k)))
        anim['samplers'].append(dict(input=times[t.tobytes()],output=add(v,'VEC4' if k=='rotation' else 'VEC3')))
    base['animations'].append(anim)
# Linear vertex pigments. Lamellar edges, seams and fluting share one draw per part.
iron=(.076,.106,.146); black=(.021,.016,.021); brass=(.7,.36,.10); bone=(.64,.52,.33)
steel=(.43,.51,.6);blood=(.38,.009,.013); ember=(1,.12,.006); hide=(.089,.035,.017)
def part(name):
    global vertices,faces,colors,weights
    vertices,faces,colors,weights=parts.setdefault(name,([],[],[],[]))
def rings(j,rows,col,n=10,local=False,wave=0,rag=0):
    start=len(vertices)
    for k,(y,x,z,w,h) in enumerate(rows):
        for a in range(n):
            ang=2*pi*a/n
            r=1+wave*cos(ang*6)
            v=[x+w*sin(ang)*r,y+(rag*sin(ang*7+1) if k==0 else 0),z+h*cos(ang)*r,1]
            vertices.append((bind[idx[j]]@v)[:3] if local else v[:3])
            colors.append(np.array(col)*(.72+.26*(a%2))*(.68 if k==0 else 1))
            weights.append([idx[j],0,0,0])
            if k:
                A=start+(k-1)*n+a;B=start+(k-1)*n+(a+1)%n
                faces.extend([(A,B,A+n),(B,B+n,A+n)])
    top=start+(len(rows)-1)*n
    for a in range(1,n-1):faces.extend([(start,start+a+1,start+a),(top,top+a,top+a+1)])
def shell(j,x,y,z,w,h,d,c,n=10,local=False):
    rings(j,[(y+h*t,x,z,w*r,d*r) for t,r in [(-1,.44),(-.35,1),(.52,.92),(1,.38)]],c,n,local)
def pin(j,a,b,w,c,w2=None,n=6):
    axis=np.subtract(b,a);axis/=np.linalg.norm(axis)
    u=np.cross(axis,[0,0,1] if abs(axis[2])<.95 else [0,1,0]);u/=np.linalg.norm(u)
    v=np.cross(u,axis)
    start=len(vertices)
    for k,p in enumerate([a,b]):
        for i in range(n):
            r=w if k==0 else (w if w2 is None else w2)
            ang=2*pi*i/n
            vertices.append(np.array(p)+r*(u*sin(ang)+v*cos(ang)))
            colors.append(np.array(c)*(.64+.36*(i%2)))
            weights.append([idx[j],0,0,0])
            A=start+i;B=start+(i+1)%n
            if k:faces.extend([(A,B,A+n),(B,B+n,A+n)])
def suit(kind):
    dead,rogue,priest,king,hero=[kind==i for i in range(5)]
    cloth=[hide,(.042,.035,.066),bone,(.19,.009,.004),blood][kind]
    trim=brass if not rogue else steel
    metal=iron if not king else (.16,.089,.052)
    part("Harness")
    for s in (-1,1):
        thigh,shin,foot,arm,fore,hand=(25,24,23,9,8,6) if s>0 else (29,28,27,16,15,13)
        for j,h,r in [(thigh,.415,.098),(shin,.40,.082),(arm,.30,.074),(fore,.31,.064)]:
            if dead:r*=.62
            rings(j,[(y*h,0,0,r*e,r*e) for y,e in [(-.1,.7),(.18,1.05),(.6,.93),(.93,.65),(1.13,.56)]],bone if dead else black,8,True)
            for t,col in [(.16,metal),(.67,metal),(.19,trim)]:
                rings(j,[(t*h,0,0,r*1.22,r*1.25),((t+(.05 if col==trim else .28))*h,0,0,r*.99,r*1.1)],col,8,True)
        shell(hand,0,.069,0,.065,.092,.068,metal,8,True)
        shell(shin,0,.015,-.058,.086,.108,.051,metal,8,True)
        rings(foot,[(0,.105*s,.056,.078,.143),(.045,.105*s,.054,.083,.151),(.12,.105*s,.015,.074,.10),(.19,.105*s,0,.06,.068)],metal,10)
        shell(foot,.105*s,.053,.144,.074,.049,.077,trim,8)
        size=.21 if king else .126 if not dead else .084
        for y in [.14,.053,-.026]:
            rings(arm,[(y,0,0,size*1.12,size*1.25),(y+.035,0,0,size*1.08,size*1.2),(y+.11,0,0,size*.73,size*.87)],metal,10,True,.06)
            rings(arm,[(y,0,0,size*1.15,size*1.28),(y+.016,0,0,size*1.15,size*1.28)],trim,10,True)
        if king or dead:
            for k in range(3):
                pin(arm,[s*(.23+.044*k),1.54,0],[s*(.31+.095*k),1.91-.05*k,-.04],.059,trim,.003)
    for j,y,w,h in [(30,.912,.186,.155),(21,1.1,.16,.168),(20,1.318,.231 if not king else .3,.21)]:
        shell(j,0,y,0,w,h,w*.73,black if dead or rogue else metal,12)
    for y in [.946,1.035,1.12]:
        rings(21,[(y,0,0,.193,.151),(y+.063,0,0,.172,.134)],hide if y<1 else metal)
        rings(21,[(y,0,0,.196,.154),(y+.012,0,0,.196,.154)],brass)
    for s in [-1,1]:
        for i in range(5 if dead else 3):
            pin(20,[0,1.255+i*.043,.166],[s*(.156+i*.016),1.302+i*.042,.064],.017 if dead else .011,bone if dead else trim,.01)
    pin(20,[0,1.16,.153],[0,1.48,.17],.014,trim)
    for s in [-1,1]:
        for i in range(5):
            shell(21,s*(.037+i*.031),.993,.15-i*.012,.01,.01,.01,trim,5)
        if dead:
            for i in range(5):
                pin(20,[0,1.196+i*.047,.197],[s*.233,1.274+i*.041,.068],.021,bone,.009)
        if hero or king:
            for i in range(4):
                pin(18,[s*(.031+i*.019),1.701,.166-i*.007],[0,1.849,-.032],.006,brass)
            for i in range(4):
                pin(30,[s*.05,.939,.18],[s*(.071+i*.049),.682,.249-i*.024],.012,trim,.005)
    shell(20,0,1.415,.17,.037,.057,.025,ember)
    rings(30,[(.647 if priest else .68,0,-.02,.312,.275),(.94,0,0,.202,.165)],cloth,20,False,.08,.062)
    shell(20,0,1.515,0,.096,.143,.094,black)
    # Visor and gorget
    shell(18,0,1.667,.018,.118,.142,.127,bone if dead else metal,12)
    shell(18,0,1.664,.119,.106,.052,.048,black)
    for s in [-1,1]:
        pin(18,[0,1.653,.171],[s*.085,1.68,.145],.011,ember,.006)
        for i in range(3):
            pin(18,[s*.022*i,1.58,.133],[s*.023*i,1.635,.161],.009,bone if dead else trim)
    if rogue or priest:
        rings(18,[(1.50,0,-.052,.192,.147),(1.72,0,-.016,.158,.152),(1.847,0,.015,.113,.103),(1.915,0,.078,.004,.01)],cloth,14,False,.05)
    elif not dead:
        rings(18,[(1.692,0,.019,.136,.165),(1.714,0,.019,.138,.167),(1.718,0,.019,.13,.156)],trim,16)
        rings(18,[(1.703,0,0,.134,.156),(1.792,0,0,.098,.112),(1.856,0,0,.009,.026)],metal,16,False,.07)
        pin(18,[0,1.71,.18],[0,1.87,-.04],.018,trim)
    if hero or priest or king:
        part('Mantle')
        rings(20,[(1.40,0,-.046,.288,.192),(1.5,0,-.035,.243,.204),(1.567,0,0,.127,.124)],cloth,20,False,.06)
        rings(20,[(.33,0,-.564,.414,.127),(.77,0,-.429,.323,.107),(1.24,0,-.222,.278,.077),(1.495,0,-.136,.225,.093)],cloth,42,False,.161,.13)
        for s in [-1,1]:
            pin(20,[0,1.25,-.318],[s*.117,1.39,-.264],.012,trim)
            pin(20,[0,1.25,-.318],[s*.116,1.053,-.36],.01,trim,.003)
        pin(20,[0,.70,-.571],[0,1.42,-.267],.01,trim)
        for s in [-1,1]:
            for i in range(6):
                y=.46+i*.123
                x=s*(.321-i*.014)
                z=-.608+i*.047
                pin(20,[x,y,z],[x-s*.044,y+.058,z+.014],.009,trim)
                pin(20,[x-s*.044,y+.058,z+.014],[x-s*.014,y+.123,z+.047],.007,trim)
    if king or priest:
        part('Reliquary')
        for i in range(21):
            a=i*pi/20
            def at(r):return [cos(a)*r,1.589+sin(a)*r,-.18]
            if priest:
                pin(20,at(.243),at(.451 if i%2 else .37),.012,brass,.002)
                if i:pin(20,at(.317),prev,.011,brass)
                prev=at(.317)
            elif i%2==0:
                x,z=cos(a*2)*.185,sin(a*2)*.17
                pin(18,[x,1.62,z],[x*1.32,2.112-.15*(i%4==0),z*1.32],.045,brass,.003)
        if king:
            part('Inferno')
            for s in [-1,1]:
                for i in range(5):pin(20,[s*.08,1.47,-.07],[s*(.15+.093*i),2.02+.17*cos(i*3),-.21],.048,ember,.002)
    for weapon in (range(3) if hero else [3+kind]):
        part(['Oath','Gavel','Reaper','Hatchet','Stiletto','Crozier','Bellfall'][weapon])
        def shaft(y,z,w,d,c):
            rings(12,[(y,0,0,w,w),(z,0,0,d,d)],c,8,True)
        staff=weapon==5
        shaft(-.74 if staff else -.237,.9 if weapon in (1,2,3,5,6) else .22,.033,.032,hide)
        for y in [-.21,.125,.178]:shaft(y,y+.038,.046,.045,brass)
        if weapon in (0,4):
            rings(12,[(.15,0,0,.082,.027),(.3,0,0,.069,.027),(.58 if rogue else 1.17,0,0,.051,.018),(.72 if rogue else 1.381,0,0,.001,.001)],steel,4,True)
            for s in [-1,1]:
                rings(12,[(.123,0,0,.05,.046),(.168,s*.145,0,.082,.033),(.263,s*.229,0,.014,.018)],brass,6,True)
        elif staff:
            for s in [-1,0,1]:
                rings(12,[(.72,0,0,.055,.06),(.928,s*.146,0,.036,.045),(1.16,s*.125,0,.002,.003)],brass,7,True)
        else:
            for s in ([1,-1] if weapon in (1,6) else [1]):
                rings(12,[(.44,s*.336,0,.008,.005),(.67,s*.172,0,.166,.054),(.85,s*.147,0,.164,.044),(.99,s*(.68 if weapon==2 else .31),0,.005,.003)],steel,8,True)
            shaft(.858,1.11,.061,.003,brass)
def export(name):
    doc.update(meshes=[],materials=[dict(name='Chased iron',pbrMetallicRoughness=dict(metallicFactor=.35,roughnessFactor=.414),doubleSided=False)],scenes=[dict(nodes=[0])],scene=0)
    for label,(points,faces,colors,joints) in parts.items():
        p=np.array(points)
        f=np.array(faces)
        normal=np.zeros_like(p)
        n=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]])
        n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-10)
        for j in range(3):np.add.at(normal,f[:,j],n)
        normal/=np.maximum(np.linalg.norm(normal,axis=1,keepdims=True),1e-10)
        # Distribute the hanging mantle between chest and pelvis.
        influence=np.zeros((len(p),4))
        influence[:,0]=1
        if label=="Mantle":
            influence[:,1]=np.clip((1.4-p[:,1])*1.16,0,.89)
            influence[:,0]-=influence[:,1]
            for w in joints:w[1]=idx[30]
        uv=np.stack([p[:,0]+p[:,2]*.57,p[:,1]+p[:,2]*.37],axis=1)*1.7
        attr=dict(TEXCOORD_0=add(uv,'VEC2'),POSITION=add(p,'VEC3'),NORMAL=add(normal,'VEC3'),COLOR_0=add(colors,'VEC3'),JOINTS_0=add(joints,'VEC4',5121),WEIGHTS_0=add(influence,'VEC4'))
        doc['scenes'][0]['nodes'].append(len(doc['nodes']))
        doc['nodes'].append(dict(name=label,skin=0,mesh=len(doc['meshes'])))
        doc['meshes'].append(dict(name=label,primitives=[dict(material=0,attributes=attr,indices=add(f.flatten(),'SCALAR',5123))]))
    doc['buffers']=[dict(byteLength=len(raw))]
    data=json.dumps(doc,separators=(',',':')).encode()
    data+=b' '*(-len(data)%4)
    (out/(name+'.glb')).write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(data)+len(raw),len(data),b'JSON')+data+struct.pack('<I4s',len(raw),b'BIN\0')+raw)
    print(name,sum(len(p[1]) for p in parts.values()),len(raw))
for kind,name in enumerate(['Husk','Shade','Cantor','Vesper','Votary']):
    parts={}
    doc,raw=copy.deepcopy(base),binary.copy()
    suit(kind)
    export(name)
