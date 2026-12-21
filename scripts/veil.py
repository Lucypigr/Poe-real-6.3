"""Original turbulent flame flipbook, dust mask, distressed steel."""
import numpy as np
from PIL import Image
rng=np.random.default_rng(811)
def grain(n,size=256):
    return np.array(Image.fromarray(rng.normal(size=(n,n)).astype('f')).resize((size,size),3))
def sat(v):return np.clip(v,0,1)
y,x=np.mgrid[-1:1:256j,-1:1:256j]
atlas=Image.new('RGBA',(1024,1024))
noise=sum(grain(n)*r for n,r in [(9,.081),(24,.046),(48,.024),(102,.013)])
r=np.hypot(x,y)
fade=sat((.987-r)*10)
for i in range(16):
    t=i/16
    d=np.roll(noise,-i*4,0)
    radius=np.hypot(x,y+.11*t)+d*(.67+t)
    body=sat((.265+.67*t-radius)*6)*sat((radius-1.09*t+.55)*7)
    flame=sat(body*(.83+.96*d+.22*np.cos(radius*38-6*t)))*(1-t**2)*fade
    hot=np.exp(-r*r*12)*(1-t)**2*fade
    v=sat(flame+hot*.96)
    atlas.paste(Image.fromarray((255*np.stack([v**.61,v**1.86*.91,v**6*.67,sat(v*7)],2)).astype('uint8')),(256*(i%4),256*(i//4)))
atlas.save('public/inferno.webp',quality=94)
dust=sat((.89-r+noise*1.3)*2)*fade
Image.fromarray((255*np.stack([dust,dust,dust,dust],2)).astype('uint8')).save('public/mist.webp',quality=90)
v=sat(.735+grain(4)*.099+grain(41)*.08+grain(213)*.121+.048*np.sin(212*x+np.sin(30*y)))
Image.fromarray((255*v).astype('uint8')).convert('RGB').save('public/patina.webp',quality=91)
