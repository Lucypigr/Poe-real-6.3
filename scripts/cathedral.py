"""Python 3, Pillow, numpy. Run from repository root. Pass a local cache as argv[1]."""
import sys,hashlib,subprocess,pathlib,json,shutil
from PIL import Image,ImageDraw
import numpy as np
cache=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else 'evidence/sources')
cache.mkdir(parents=True,exist_ok=True)
sources=json.load(open('scripts/chapel.json'))
for name,(url,md5) in sources.items():
 f=cache/name
 if not f.exists():subprocess.run(['curl','-fsSL',url,'-o',f],check=True)
 assert hashlib.md5(f.read_bytes()).hexdigest()==md5
 if name.endswith('hdr'):shutil.copyfile(f,'public/chapel.hdr')
 if name.startswith('medieval'):Image.open(f).save('public/wall-'+name.split('_02_')[1][:-7]+'.webp',quality=90)
rng=np.random.default_rng(1101)
W,H=1280,3328
def noise(w):
 return np.asarray(Image.fromarray(rng.random((int(w*2.6),w),dtype='f')).resize((W,H),Image.Resampling.BICUBIC))
def put(name,a):
 Image.fromarray(np.uint8(np.clip(a,0,255))).save('public/'+name+'.webp',quality=93,method=4)
z,x=np.mgrid[:H,:W].astype('f')
z=40-z/64;x=x/64-10;u=abs(x)
age=noise(7)*.47+noise(35)*.33+noise(120)*.14+noise(640)*.06
wear=noise(20)*.4+noise(260)*.33+noise(920)*.27
wet=np.clip((.36-age)*14,0,1)
a=np.abs(np.abs(z%1-.5)-np.abs(u-2.48)*1.64)
inlay=(abs(u-2.5)<.33)
brass=((a<.058)&inlay)|(abs(abs(u-2.5)-.36)<.04)
rug=(u<1.26+.21*(wear-.5))&(z>7+age*2)&(z<21-wear*3)&(wear>.26)
brass|=rug&((abs(u-1.08)<.045)|(abs(u-.93)<.021)|(abs((u+z)%.72-.36)<.025)&(abs((u-z)%.72-.36)<.19))
for center,r,k in [(0,3.63,8),(27,5,12)]:
 t=np.arctan2(x,z-center);d=np.hypot(x,z-center)/r
 b=np.abs((t*k/np.pi+1)%2-1)
 inlay=np.where(d<1.06,(d<1)|(abs(d-1.044)<.01),inlay)
 fil=(abs(d-.99)<.011)|(abs(d-.9)<.009)|(abs(d-.712)<.014)|(abs(d-.285)<.009)|(abs(d-.207)<.012)
 fil|=(abs(d-.804-.063*np.cos(t*k*2))<.008)|(abs(d-.804+.063*np.cos(t*k*2))<.008)
 fil|=(abs(d-.69+.74*b)<.017)&(d>.23)|(abs(d-.53+.35*(1-b))<.012)&(d>.24)
 fil|=(d>.92)&(d<.967)&(np.cos(t*k*8)>.4)|(d>.33)&(d<.65)&(b<.065)
 brass=np.where(d<1.06,fil,brass)
brass&=(wear>.305)
m=Image.new('L',(W,H));p=ImageDraw.Draw(m)
for i in range(85):
 X,Y=rng.uniform(0,W),rng.uniform(0,H);t=rng.uniform(0,6.28)
 for j in range(20):
  t+=rng.normal(0,.55);xx=X+np.sin(t)*9;yy=Y+np.cos(t)*9
  p.line((X,Y,xx,yy),int(220-j*7),width=3-j//7);X,Y=xx,yy
crack=np.asarray(m)/np.float32(255)
def stone(n):
 im=np.array(Image.open(cache/('stone_floor_'+n+'_1k.jpg')).resize((576,576)))
 return np.float32(im[np.arange(H)[:,None]%576,np.arange(W)%576])
al=stone('diff')*[1.23,1.34,1.49]
al[inlay]*=[.49,.51,.58]
al[rug]*=[.99,.25,.26]
al[brass]=[206,151,78]
al*=((.69+.6*age+.29*wear)*(1-.33*wet)*(1-.76*crack))[:,:,None]
put('nave',al)
arm=stone('arm');arm[:,:,2]=brass*218;arm[:,:,1]=np.where(brass,88,arm[:,:,1]*(1-.78*wet))
arm[:,:,0]*=1-.75*crack
put('nave-arm',arm)
norm=stone('nor_gl')
dy,dx=np.gradient(brass*.48-crack)
norm[:,:,0]=(norm[:,:,0]-128)*(1-.76*wet)+128-dx*118
norm[:,:,1]=(norm[:,:,1]-128)*(1-.76*wet)+128+dy*118
put('nave-normal',norm)
# Top-down irradiance atlas. Integrate cosine falloff from sconces and sky occlusion at the colonnade.
edge=np.where((z>8)&(z<18),3.6,8)
ao=.74+.15*age-.36*np.exp(-np.maximum(0,edge-u))
light=ao[:,:,None]*np.array([221,231,250])
for Z in [-5,3,9,17,24,32]:
 X=(3.6 if 8<Z<18 else 8)
 light+=(1+((u-X+.85)**2+(z-Z)**2)/3)[:,:,None]**-1.5*[164,71,14]
 light*=(1-.48*np.exp(-((u-X)**2+(z-Z)**2)/1.6))[:,:,None]
put('bounce',light[::4,::4])
