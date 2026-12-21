"""Tileable blue shale, open fissures, roughness, baked occlusion and nave probe."""
from PIL import Image,ImageDraw
import numpy as np
from scipy.ndimage import gaussian_filter as blur
rng=np.random.default_rng(92)
N=1024
def noise(n):
    return np.asarray(Image.fromarray(rng.normal(size=(n,n)).astype('f')).resize((N,N),3))
def save(a,name):
    Image.fromarray(np.clip(a,0,255).astype('uint8')).save('public/'+name+'.webp',quality=93)
y,x=np.mgrid[:N,:N]
rock=sum(noise(n)*s for n,s in [(4,1),(12,.56),(43,.29),(121,.229),(312,.139),(1024,.094)])
fine=noise(1024)
dirt=noise(128)+noise(392)*.52
def cracks(draw,p,a,r,j):
    for i in range(j):
        a+=rng.normal()*.39
        q=p+np.array([np.cos(a),np.sin(a)])*rng.uniform(2,15)
        draw.line([tuple(p),tuple(q)],fill=168,width=max(1,int(r)))
        if r>1.1 and i%6==2:cracks(draw,q,a+.99,r*.51,9)
        p=q;r*=.97
im=Image.new('L',(N,N))
for i in range(17):cracks(ImageDraw.Draw(im),rng.uniform(0,N,2),i*2.33,3,27)
fissure=blur(np.asarray(im).astype('f'),.79)/170
u=x+128*(y//256%2)
gap=np.minimum(128-abs(u%256-128),128-abs(y%256-128))
gap=gap+np.abs(dirt)*-2+rock*1.3
edge=np.clip(gap*.105,0,1)
v=rng.normal(size=(4,4))[y//256,u//256%4]
h=13*edge+rock*1.47+dirt*.41+fine*.112-5*fissure+v
dy,dx=np.gradient(blur(h,.84))
n=np.stack([-dx,dy,np.full_like(dx,2.23)],2)
save(128+127*n/np.linalg.norm(n,axis=2,keepdims=True),'fracture')
ao=np.clip(.45+edge*.55-fissure*.36,.16,1)
patina=np.clip(rock*.64+dirt*.44-1.12,0,1)
tone=(122+v*14+rock*13+dirt*8+fine*8)*ao
save(tone[:,:,None]*[.85,.92,1]+patina[:,:,None]*[38,18,-14],'shale')
save(np.stack([255*ao,158+39*rock+24*dirt+31*v,np.full_like(x,24)],2),'cavity')
# Original lighting probe, no external HDR image.
y,x=np.mgrid[-1:1:128j,-1:1:256j]
a=np.exp(-((y+.37)**2)*5)
sky=a[:,:,None]*[93,132,189]+[9,8,12]
w=np.maximum(np.cos(x*6*np.pi),0)**10
sky+=np.exp(-((y+.21)**2)*15)[:,:,None]*w[:,:,None]*[156,126,89]
sky+=np.exp(-((y-.04)**2)*120)[:,:,None]*np.roll(w,19,1)[:,:,None]*[231,107,19]
# WebGPU float filtering is optional. Bake six portable UNORM faces instead.
from scipy.ndimage import map_coordinates
v,u=np.mgrid[-1:1:64j,-1:1:64j]
one=np.ones_like(u)
for i,(a,b,c) in enumerate([(one,-v,-u),(u,one,v),(u,-v,one),(-one,-v,u),(u,-one,-v),(-u,-v,-one)]):
    lon=np.arctan2(c,a)/np.pi
    lat=-np.arctan2(b,np.hypot(c,a))*2/np.pi
    face=np.stack([map_coordinates(ch,[(lat+1)*63.5,(lon+1)*127.5],order=1) for ch in sky.transpose(2,0,1)],2)
    Image.fromarray(np.clip(face,0,255).astype('uint8')).save('public/nave'+str(i)+'.png')
