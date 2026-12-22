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
tier=0
def part(name):
    global vertices,faces,colors,weights
    vertices,faces,colors,weights=parts.setdefault(name,([],[],[],[]))
def rings(j,rows,col,n=10,local=False,wave=0,rag=0):
    if tier:n=max(4,round(n*(.71 if tier==1 else .46)))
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
    if tier:n=max(4,round(n*(.71 if tier==1 else .46)))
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
# New gestures reuse lower-body contact and add independent chest and arm arcs.
def gestures():
    for ability,(baseClip,tilt,yaw,lift,spread) in enumerate([
        ('1H_Melee_Attack_Chop',.23,.14,-.22,.14),
        ('Spellcast_Shoot',.16,-.27,.16,-.23),
        ('Spellcast_Raise',-.22,.13,.34,.25),
        ('Spellcast_Long',.22,-.1,-.29,.18),
        ('Spellcast_Raise',.17,.32,-.27,-.24),
        ('Spellcast_Long',-.19,-.26,.33,.43)
    ],6):
        group=copy.deepcopy(next(c for c in doc['animations'] if c['name']==baseClip))
        group['name']='OathCast'+str(ability)
        for channel in group['channels']:
            j=channel['target']['node']
            offset={idx[20]:[tilt,yaw,0],idx[9]:[lift,0,spread],idx[16]:[lift,0,-spread]}.get(j)
            if offset is None or channel['target']['path']!='rotation':continue
            sampler=group['samplers'][channel['sampler']]
            a=doc['accessors'][sampler['output']]
            v=doc['bufferViews'][a['bufferView']]
            q=np.frombuffer(raw,'<f',offset=v['byteOffset'],count=a['count']*4).reshape(-1,4).copy()
            pulse=np.sin(np.linspace(0,pi,len(q)))[:,None]
            sampler['output']=add((Rotation.from_quat(q)*Rotation.from_rotvec(pulse*offset)).as_quat(),'VEC4')
        doc['animations'].append(group)
def vestment(k):
    part('Harness')
    metal=[bone,steel,brass,brass,steel,bone,(.43,.64,.13),brass,(.28,.75,.98),bone,brass][k]
    # Split diadem, reinforced collar and radiating spines, all in bind coordinates.
    for s in [-1,1]:
        if k in [3,10]:
            for i in range(5):
                x=s*(.095+i*.011)
                v=(.31 if k==3 else .158)-.021*i
                pin(18,[x,1.68,.08-i*.042],[x+s*(.085+.023*i),1.75+v,-.085-i*.04],.035,metal if i%2==0 else steel,.002)
                pin(20,[s*.09,1.45-i*.04,.19],[s*(.27 if k==3 else .21),1.49-i*.041,.1],.023,steel,.008)
            for i in range(4):
                pin(20,[0,1.14+i*.05,-.392+i*.026],[s*.22,1.26+i*.047,-.287+i*.018],.013,brass,.002)
            for j in [8 if s>0 else 15,24 if s>0 else 28]:
                for i in range(4):
                    y=.026+i*.053
                    r=(.095 if j>16 else .084)-.004*i
                    rings(j,[(y,0,0,r,r),(y+.039,0,0,r-.008,r-.007)],steel if i%2 else brass,10,True,.06)
        else:
            count=[2,3,4,0,4,3,5,3,2,5][k]
            for i in range(count if tier<2 else 1):
                a=(i+1)/(count+1)
                if k in [0,5,6]:
                    pin(18,[s*.078,1.59+a*.13,.094],[s*(.13+.07*a),1.39+.32*a,.245 if k==5 else .15],.036,metal,.002)
                elif k in [1,8]:
                    pin(20,[s*.21,1.47-i*.06,-.052],[s*(.4+.16*a),1.59-.29*a,-.34],.053,metal,.003)
                elif k in [2,9]:
                    pin(18,[s*.09,1.68,-.036],[s*.26*a,2.22-.29*a,-.14],.035,metal,.003)
                else:
                    pin(20,[s*.14,1.32+i*.047,.165],[s*.34,1.45+i*.032,.042],.041,metal,.018)
        if tier==0:
            for i in range(5):
                pin(20,[s*(.12+i*.017),1.53,-.11],[s*(.16+i*.027),1.48,-.17],.016,metal,.008)
    if k==3:
        part("Inferno")
        for i in range(19):
            a=2*pi*i/19
            pin(20,[cos(a)*.43,1.58+sin(a)*.43,-.344],[cos(a)*.69,1.58+sin(a)*.69,-.427],.023,ember,.002)
    if k!=10:return
    for i in range(9):
        part("Vestige"+str(3+i))
        c=[brass,steel,blood][i%3]
        for s in [-1,1]:
            if i<3:
                for n in range(3+i):
                    pin(20,[s*.153,1.49,-.098],[s*(.27+n*.029),1.68-.037*n,-.29],.048,c,.004)
            elif i<6:
                for n in range(i-1):
                    pin(24 if s>0 else 28,[s*.155,.18+.048*n,0],[s*.222,.24+n*.051,-.14],.031,c,.006)
            else:
                # The ring's reflected crest also appears on the clasp.
                shell(6,0,.09,.056,.026,.021,.021,c,8,True)
                shell(20,0,1.46,-.25,.052,.074,.035,c)
                pin(20,[0,1.47,-.27],[s*.134,1.51+(i-7)*.063,-.23],.017,c,.005)

# Additional pieces share the existing skin. Hand-local grip always at y=0.
def armoury():
    for b in range(12,61):
        n=(b-1)%3
        trim=[brass,steel,blood][n]
        part('Vestige'+str(b))
        if b<34:
            j=12
            blade=b<17 or 22<=b<25
            bow=25<=b<28
            staff=28<=b<31
            start=-.85 if staff else -.31 if b in range(14,17) else -.205
            stop=.21 if blade or bow else 1.04 if staff else .76
            rings(j,[(start,0,0,.033,.033),(stop,0,0,.031,.031)],hide,10,True)
            for h in [start,.117,.167]+[.33,.51]*(not blade and not bow):
                shell(j,0,h,0,.05,.022,.05,trim,10,True)
            if blade:
                length=(.61 if b>=22 else 1.57 if b>=14 else 1.24)+n*.055
                w=.105 if b in range(14,17) else .066
                rings(j,[(.18,0,0,w,.029),(.32,0,0,w*1.25,.032),(length*.84,0,0,w*.63,.021),(length,0,0,.002,.002)],steel,6,True)
                for side in [-1,1]:
                    rings(j,[(.115,0,0,.06,.055),(.17,.13*side,0,.09,.031),(.25+n*.044,.22*side,0,.009,.007)],trim,8,True)
                shell(j,0,.18,0,.06,.064,.063,ember,8,True)
            elif bow:
                for side in [-1,1]:
                    rows=[(.12,0,.055),(.34,.12,.041),(.56,.15,.038),(.74,.08,.026),(.86,-.09,.029),(.99,-.13,.007)]
                    rings(j,[(side*y,x,0,w,w*.65) for y,x,w in rows[::side]],trim,10,True)
                    shell(j,.11,.35*side,0,.061,.05,.043,brass,10,True)
                    for k in range(n+1):
                        shell(j,.151,(.5+.046*k)*side,0,.063,.018,.04,steel,8,True)
                rings(j,[(-.96,-.13,0,.004,.004),(.96,-.13,0,.004,.004)],bone,5,True)
            elif b<22:
                for side in [-1,1]:
                    if b<19:
                        rows=[(.4,.33,.006),(.55,.22,.137),(.7,.155,.16),(.83,.24,.104),(.96,.37,.003)]
                        rings(j,[(y,x*side,0,w,w*.34) for y,x,w in rows],steel,10,True)
                    else:
                        shell(j,side*.148,.71,0,.184,.155,.126,iron,8,True)
                        shell(j,side*.29,.71,0,.067,.169,.147,trim,8,True)
                    for k in range(n+1):
                        shell(j,side*(.068+.058*k),.71,0,.019,.171,.133,brass,8,True)
                shell(j,0,.73,0,.091,.225,.114,trim,8,True)
            else:
                for side in [-1,1]:
                    rings(j,[(stop-.15,0,0,.045,.045),(stop,side*.128,0,.04,.042),(stop+.164,side*.098,0,.03,.04),(stop+.23,side*.145,0,.003,.003)],brass,9,True)
                shell(j,0,stop+.07,0,.083,.16,.072,[(.12,.95,.88),ember,(.5,.25,.94)][n],7,True)
        elif b in (34,35,36) or 49<=b<=56:
            for side in [-1,1]:
                if b==34:
                    for k in range(5):
                        shell(9 if side==1 else 16,side*(.27+k*.049),1.51-k*.032,0,.16,.07,.22,brass if k==1 else iron)
                elif b==35:
                    for k in range(4):
                        shell(24 if side==1 else 28,side*.151,.2+.053*k,-.02,.094,.027,.13,trim)
                elif 49<=b<=52:
                    rings(30,[(.91,0,0,.208,.154),(1,0,0,.21,.163)],hide,18)
                    for k in range(b-47):
                        shell(30,side*(.03+.032*k),.953,.161-k*.009,.025,.05,.026,trim)
                else:
                    pin(20,[side*.172,1.51,.1],[0,1.285,.21],.013,brass)
                    shell(20,0,1.285,.217,.051,.076,.036,trim,8)
        elif b<=40:
            rings(18,[(1.664,0,0,.148,.169),(1.734,0,0,.144,.16)],trim,18,False,.06)
            for k in range(b-34):
                a=2*pi*k/(b-34)
                pin(18,[.139*sin(a),1.7,.16*cos(a)],[.173*sin(a),1.93+.05*cos(a),.205*cos(a)],.043,trim,.003)
        elif b<=44:
            for j in [6,13]:
                for k in range(b-38):
                    shell(j,0,.018*k,0,.084,.025,.084,trim if k%2 else iron,10,True)
        elif b<=48:
            for scale,c,offset in [(1,trim,0),(.913,iron,.023),(.64,trim,.04),(.57,black,.053)]:
                rings(6,[(1.44+scale*y,.9,.24+offset,w*scale,.053) for y,w in [(-.51,.01),(-.26,.277),(.217,.354),(.343,.24),(.45,.015)]],c,12)
            shell(6,.9,1.44,.36,.112,.14,.092,brass)
            for k in range(b-41):
                a=2*pi*k/(b-41)
                shell(6,.9+.211*cos(a),1.44+.24*sin(a),.31,.025,.029,.03,trim)
        else:
            j=6
            shell(j,0,.19,0,.121,.186,.117,[(.29,.9,.68),ember,(.245,.4,.94)][n],10,True)
            for k in range(b-53):
                a=2*pi*k/(b-53)
                rings(j,[(-.12,0,0,.04,.042),(.17,.14*cos(a),.14*sin(a),.028,.022),(.39,.072*cos(a),.072*sin(a),.004,.004)],brass,7,True)
    for b in [0,1,12,13,17,18,22,23,24,31,32,33]:
        part("Left"+str(b))
        source=parts[['Oath','Gavel'][b] if b<2 else 'Vestige'+str(b)]
        for v,c in zip(source[0],source[2]):
            vertices.append((bind[idx[5]]@np.linalg.inv(bind[idx[12]])@np.append(v,1.))[:3])
            weights.append([idx[5],0,0,0])
            colors.append(c)
        faces.extend(source[1])


# Relic furniture. Socket-local tips use the same bind transform as their haft.
def heirlooms():
    gems=[(1,.43,.035),(.95,.02,.08),(.59,.39,1),(.23,.69,1),(.28,.97,1),
          (1,.16,.015),(.48,1,.09),(.97,.014,.07),(.35,1,.72),(.19,.84,.98),(.84,.21,1),(1,.69,.21)]
    for u in range(24):
        part('Heir'+str(u))
        gem=gems[u//2]
        trim=steel if u in (2,3,6,8,9,16,17,23) else brass
        def rod(a,b,r=.018,c=trim,t=.004,j=12):
            def xyz(p):return (bind[idx[j]]@[*p,1])[:3]
            pin(j,xyz(a),xyz(b),r,c,t)
        def rose(j,o,r,n,local=False):
            x,y,z=o
            def at(k,s):return [x+r*s*cos(2*pi*k/n),y+r*s*sin(2*pi*k/n),z]
            for k in range(n):
                line=rod if local else pin
                if local:
                    rod(at(k,.72),at(k+1,.72),.013,trim,.013,j)
                    rod(at(k,.6),at(k+.22,1),.021,gem,.002,j)
                else:
                    pin(j,at(k,.72),at(k+1,.72),.014,trim)
                    pin(j,at(k,.56),at(k+.22,1),.023,gem,.002)
            shell(j,x,y,z,r*.31,r*.38,.046,gem,7,local)
        if u==0: # ram teeth
            for s in (-1,1):
                for y in (.61,.72,.83):
                    rod((s*.28,y,0),(s*.48,y+.06,0),.062,brass)
                rose(12,(0,.714,s*.155),.161,6,True)
        elif u in (2,12,14):
            length={2:.665,12:.61,14:1.24}[u]
            for s in (-1,1):
                for k in range({2:2,12:3,14:1}[u]):
                    rod((s*.085,.17+.047*k,0),(s*(.18+.037*k),.45-.045*k,.01),.036,trim)
                rod((0,.21,s*.037),(0,length*.93,s*.015),.017,gem)
            rose(12,(0,.17,.063),.099,4+u%3,True)
        elif u==4:
            for s in (-1,1):
                rose(12,(.11,.48*s,0),.134,5,True)
                for k in range(4):
                    rod((.07,s*(.52+k*.075),0),(.36-k*.05,s*(.73+k*.077),0),.032,steel)
        elif u in (6,8,10,16):
            h=.83 if u==8 else 1.11
            rose(12,(0,h,.037),.225,{6:4,8:6,10:9,16:7}[u],True)
            for s in (-1,1):
                if u==6:
                    for a,b in zip([(.21,.08),(.34,.26),(.24,.23)],[(.34,.26),(.24,.23),(.36,.49)]):
                        rod((s*a[0],h+a[1],0),(s*b[0],h+b[1],0),.033,gem,.015)
                elif u==16:
                    for k in range(3):
                        rod((.16*s,h-.052*k,0),(.34*s,h-.12*k,.04),.044,bone)
                    shell(12,s*.05,h+.05,.156,.026,.036,.02,black,7,True)
                else:
                    for k in range(3):
                        rod((s*(.03+k*.057),h+.118,0),(s*(.05+k*.10),h+(.46 if u==8 else .37)-.075*k,.045),.045,gem if k!=1 else brass)
        elif u in (1,11,3):
            for s in (-1,1):
                j=9 if s>0 else 16
                if u==3:
                    j=7 if s>0 else 14
                    for k in range(3):
                        rod((0,.02,.06),(.105*(k-1),-.23,.13),.035,steel,.005,j)
                    shell(j,0,0,.084,.05,.045,.022,gem,7,True)
                else:
                    for k in range(4):
                        pin(j,[s*(.26+.04*k),1.50,.04],[s*(.32+.088*k),1.79-.055*k,-.098],.066,trim if k%2 else gem,.004)
            if u!=3:rose(20,(0,1.36,.232),.15,6 if u==1 else 9)
        elif u in (9,23):
            for k in range(-3,4):
                pin(18,[k*.05,1.74,.098],[k*(.081 if u==9 else .11),1.94+(.15-.043*abs(k))*(1 if u==9 else -1),.071],.04,gem if k%2 else trim,.002)
            rose(18,(0,1.776,.191),.093,5)
        elif u==22:
            rose(6,(.9,1.41,.43),.30,8)
            for s in (-1,1):
                pin(6,[.9+s*.22,1.49,.33],[.9+s*.34,1.99,.27],.069,steel,.005)
        elif u in (18,21):
            for k in range(6):
                a=k*pi/3
                rod((.103*cos(a),.08,.103*sin(a)),(.238*cos(a),.36+.08*(k%2),.238*sin(a)),.032,gem,.004,6)
            rose(6,(0,.24,.146),.215,4 if u==21 else 8,True)
        else:
            # Signets project a heraldic clasp on the back of the mantle.
            signet=u in (5,17,19,20)
            center=(0,1.343,-.353) if signet else (0,1.26,.257)
            rose(20,center,.193 if signet else .145,{5:5,7:4,13:7,15:3,17:8,19:6,20:4}[u])
            for s in (-1,1):
                for k in range(u%3+1):
                    z=center[2]
                    pin(20,[s*.064,center[1],z],[s*(.119+.048*k),center[1]-.183+.05*k,z+(-.061 if signet else 0)],.022,trim,.004)
        if u in (2,8,12,14):
            source=parts['Heir'+str(u)]
            part('Twin'+str(u))
            transfer=bind[idx[5]]@np.linalg.inv(bind[idx[12]])
            for v,c in zip(source[0],source[2]):
                vertices.append((transfer@np.append(v,1.))[:3])
                weights.append([idx[5],0,0,0])
                colors.append(c)
            faces.extend(source[1])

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
        if label.startswith("Rank"):
            influence[:,1]=np.where(np.array(joints)[:,1]==idx[30],np.clip((1.4-p[:,1])*1.16,0,.89),0)
            influence[:,0]-=influence[:,1]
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
    vestment(10 if kind==4 else kind)
    if kind==4:gestures();armoury();heirlooms()
    export(name)

# Bake the three skinned distances into the same GLB, retaining hand and mantle weights.
def regalia(k):
    part('Insignia')
    if k==7:
        vs,fs=json.loads(Path("scripts/crest.json").read_text())
        for i,(x,y,z) in enumerate(vs):
            vertices.append([x+.42,y+1.15,z+.22])
            weights.append([idx[6],0,0,0])
            colors.append([brass,brass,steel,iron,brass,ember][i//24])
        faces.extend(fs)
        for s in [-1,1]:pin(6,[.42,1.15,.38],[.42+s*.22,1.35,.31],.035,brass,.008)
        # Centre the grip on the left hand, rather than a fixed world-space offset.
        for v in vertices:
            v[0]+=.48; v[1]+=.29; v[2]-=.118
        pin(6,[.90,1.44,0],[.90,1.44,.16],.049,iron)
    for s in [-1,1]:
        arm=9 if s==1 else 16
        if k==4:
            for i in range(4):
                shell(arm,s*(.29+i*.038),1.51-i*.044,0,.189,.117,.221,brass if i==1 else iron)
                pin(arm,[s*.33,1.55,0],[s*(.39+i*.086),1.97-i*.076,0],.056,steel,.003)
            rings(18,[(1.62,0,0,.165,.2),(1.84,0,0,.16,.15),(1.93,0,0,.083,.06)],iron,12,False,.16)
        if k==5:
            shell(18,0,1.62,.211,.149,.116,.215,bone)
            pin(18,[s*.11,1.67,.03],[s*.315,1.902,-.248],.081,bone,.009)
            for i in range(4):
                pin(18,[s*.091,1.60,.221+i*.04],[s*.08,1.49,.241+i*.037],.022,bone,.002)
                pin(arm,[s*.32,1.56-i*.041,0],[s*.51,1.67-i*.085,-.39],.074,hide,.004)
                pin(6 if s>0 else 13,[s*1,1.44,i*.036],[s*1.24,1.34,i*.04],.024,bone,.002)
        if k==6:
            for i in range(5):
                shell(20,s*(.18+i*.031),1.54-i*.046,-.115,.079,.087,.088,(.24,.41,.066))
                pin(18,[s*.06,1.66,.126],[s*.053,1.47,.39],.058,bone,.004)
        if k==8:
            for i in range(7):
                pin(20,[s*.19,1.46-i*.04,-.08],[s*(.62-i*.061),1.79-i*.17,-.81],.077,(.079,.294,.42),.002)
            pin(18,[s*.102,1.65,.118],[s*.244,1.937,-.15],.049,steel,.003)
        if k==9:
            for i in range(6):
                pin(20,[s*.237,1.53,-.11],[s*(.34+.054*i),2.2-.1*i,-.15],.046,bone,.008)
                shell(20,s*(.34+.054*i),2.2-.1*i,-.15,.044,.069,.044,(.16,1,.72))
    if k==9:
        rings(30,[(.06,0,0,.47,.414),(.56,0,0,.34,.26),(.96,0,0,.21,.166)],(.06,.028,.108),24,False,.13,.056)
for k,name in enumerate(['Ash','Knife','Choir',None,'Bastion','Fang','Rot','Aegis','Wraith','Rift']):
    if not name:continue
    doc,raw=copy.deepcopy(base),binary.copy()
    levels={}
    for tier in range(3):
        parts={}
        suit([0,1,2,3,3,0,2,0,1,2][k])
        if k>=4:regalia(k)
        vestment(k)
        v,f,c,w=[],[],[],[]
        for label,(vs,fs,cs,ws) in parts.items():
            if label=='Inferno' or (tier==2 and label=='Reliquary' and k==4):continue
            f.extend(np.array(fs)+len(v))
            v.extend(vs);c.extend(cs)
            for j in ws:
                if label=='Mantle':j[1]=idx[30]
            w.extend(ws)
        levels['Rank'+str(tier)]=(v,f,c,w)
    parts=levels
    export(name)
