"""Offline material conversion, run with Python, numpy and Pillow."""
import sys,hashlib,subprocess,pathlib,json
import numpy as np
from PIL import Image
cache=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else 'evidence/m06')
cache.mkdir(parents=True,exist_ok=True)
sums=json.load(open('scripts/realms.json'))
y,x=np.mgrid[-512:512,-512:512]/512
r=np.hypot(x,y)
a=np.arctan2(y,x)
for d,name in enumerate(['stone_floor','mixed_rock_tiles','metal_plate','snow_02','forest_floor','dark_rock']):
 def read(k):
  key=name+'_'+k+'_1k.jpg'
  f=cache/key
  if not f.exists():subprocess.run(['curl','-fsSL','https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/'+name+'/'+key,'-o',str(f)],check=True)
  assert hashlib.sha256(f.read_bytes()).hexdigest()==sums[key]
  im=np.asarray(Image.open(f).convert('RGB').resize((512,512)))
  return np.tile(im,(2,2,1)).astype('f')
 def write(k,p):
  Image.fromarray(np.uint8(np.clip(p,0,255))).save('public/court'+str(d)+k+'.webp',quality=88)
 color=read('diff');metal=read('arm');normal=read('nor_gl')
 wear=color[:,:,0]/255
 n=[8,12,16,6,5,9][d]
 v=(a*n/np.pi+1)%2-1
 edge=np.maximum(abs(x),abs(y))
 band=(abs(r-.474)<.005)|(abs(r-.51)<.009)|(abs(r-.375)<.007)|(abs(r-.32+.21*abs(v))<.006)|(abs(edge-.884)<.009)
 band|=(r>.39)&(r<.457)&(np.cos(a*n*5)>.47)
 if d==2:
  band|=(abs(x%0.32-.16)<.009)|(abs(y%0.32-.16)<.009)
 if d==4:band&=wear>.18
 c=np.array([[210,146,57],[172,166,142],[239,95,22],[40,125,190],[137,222,92],[153,97,252]])[d]
 color[band]=c*(.52+wear[band,None])
 metal[band]=[230,90,201]
 normal[band]=[126,128,245]
 write('',color);write('arm',metal);write('n',normal)
 # No orientation-dependent shadow painted across the door thresholds.
 ao=1-.52*edge**7+.18*np.exp(-((abs(x)-.69)**2+(abs(y)-.72)**2)*20)
 write('ao',ao*201)
