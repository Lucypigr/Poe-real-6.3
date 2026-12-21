# Run from repo root with numpy and Pillow
from pathlib import Path
import subprocess as sp, struct,json,shutil
from PIL import Image,ImageDraw
import numpy as np
out=Path('public')
def pack(folder,name,rev):
 p=Path('..')/folder
 if not p.exists():
  sp.run(['git','clone','https://github.com/KayKit-Game-Assets/KayKit-'+name,str(p)],check=True)
  sp.run(['git','-C',str(p),'checkout',rev],check=True)
 assert sp.check_output(['git','-C',str(p),'rev-parse','HEAD'],text=True).strip()==rev
 shutil.copy(p/'LICENSE.txt',out/(folder+'.txt'))
 return next((p/'addons').iterdir())
h=pack('hero','Character-Pack-Adventures','672074b73ba276876a19e8816ecdc5241817ab47')
s=pack('dead','Character-Pack-Skeletons-1.0','15b62b9bad122f72926c10fb14d622c73819fa54')
d=pack('dungeon','Dungeon-Remastered','b0ca9bd96a8072ab36a3a5464f00ed1e06a16d07')
for n in 'pillar_decorated wall_archedwindow_gated wall_broken rubble_large torch_lit banner_patternA_red stairs_wide candle_triple table_medium_tablecloth_decorated_B'.split():
 shutil.copy(d/('Assets/gltf/'+n+'.gltf.glb'),out/(n+'.glb'))
for n in 'Axe Blade Staff'.split():
 for ext in ['bin','gltf']:
  shutil.copy(s/('Assets/gltf/Skeleton_'+n+'.'+ext),out)
shutil.copy(s/'Assets/gltf/skeleton_texture.png',out)
for n in 'Knight Minion Rogue Mage Warrior'.split():
 p=(h if n=='Knight' else s)/'Characters/gltf'/(( '' if n=='Knight' else 'Skeleton_')+n+'.glb')
 b=p.read_bytes()
 length=struct.unpack_from('<I',b,12)[0]
 doc=json.loads(b[20:20+length])
 if n!="Knight":
  from skin import batch
  b=batch(doc,b,28+length)
 clips='Idle Running_A Walking_A 1H_Melee_Attack_Slice_Horizontal Spellcast_Raise Spellcast_Shoot Spellcast_Long 2H_Melee_Attack_Spin Dodge_Forward Hit_A Death_A 1H_Melee_Attack_Chop'.split()
 doc['animations']=[a for a in doc['animations'] if a['name'] in clips]
 acc,views={},{}
 raw=bytearray()
 def compact(obj):
  if isinstance(obj,list):
   for o in obj: compact(o)
  if not isinstance(obj,dict):return
  for k,v in obj.items():
   if k=='bufferView':
    if v not in views:
     views[v]=len(views)
     view=doc['bufferViews'][v]
     off=view.get('byteOffset',0)+28+length
     view['byteOffset']=len(raw)
     raw.extend(b[off:off+view['byteLength']])
     raw.extend(bytes(-len(raw)%4))
    obj[k]=views[v]
   elif k in ('indices','inverseBindMatrices','input','output') or k.isupper():
    if v not in acc:
     acc[v]=len(acc)
     compact(doc['accessors'][v])
    obj[k]=acc[v]
   else:compact(v)
 for k in ('meshes','skins','animations','images'):compact(doc[k])
 doc['accessors']=[doc['accessors'][i] for i in acc]
 doc['bufferViews']=[doc['bufferViews'][i] for i in views]
 doc['buffers'][0]['byteLength']=len(raw)
 j=json.dumps(doc,separators=(',',':')).encode()
 j+=b' '*(-len(j)%4)
 (out/(n+'.glb')).write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(j)+len(raw),len(j),b'JSON')+j+struct.pack('<I4s',len(raw),b'BIN\0')+raw)
 print(n,len(raw),len(doc['animations']))
# Periodic multi-scale stone height field
rng=np.random.default_rng(67)
def noise(n,size=1024):
 return np.array(Image.fromarray(rng.normal(size=(n,n)).astype('f')).resize((size,size),Image.Resampling.BICUBIC))
y,x=np.mgrid[:1024,:1024]
grain=sum(noise(i)*a for i,a in [(8,10),(32,7),(96,7),(320,6),(1024,4)])
u=x+128*(y//256%2)
gap=np.minimum(128-abs(u%256-128),128-abs(y%256-128))+grain*.1
height=np.clip(gap,0,9)*6+grain*.47
tone=80+height+grain*.8+rng.normal(0,12,(4,4))[y//256,u//256%4]
def save(a,file):Image.fromarray(np.clip(a,0,255).astype('uint8')).save(out/file,quality=91)
save(tone[:,:,None]*[.82,.87,.94],'ash.webp')
dy,dx=np.gradient(height)
norm=np.stack([-dx,dy,np.full_like(dx,6)],2)
save(128+127*norm/np.linalg.norm(norm,axis=2,keepdims=True),'relief.webp')
# Fire atlas, evolving turbulent fronts
atlas=Image.new('RGB',(1024,1024))
y,x=np.mgrid[-1:1:256j,-1:1:256j]
f=noise(14,256)*.11+noise(38,256)*.055+noise(92,256)*.03
for i in range(16):
 t=i/16
 r=np.hypot(x,y+.25*t)+np.roll(f,-i*4,0)*(.4+t)
 v=np.clip((.22+.64*t-r)*6,0,1)*np.clip((r-.99*t+.66)*6,0,1)*(1-t**3)
 v*=np.clip((1-np.hypot(x,y))*9,0,1)
 atlas.paste(Image.fromarray((255*np.stack([v**.5,v**2,v**6*.8],2)).astype('uint8')),(256*(i%4),256*(i//4)))
atlas.save(out/'pyre.webp',quality=92)
