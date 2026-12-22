"""Blender 4.3.2, run from the repo root. Reuse the project's carved masonry tools."""
exec(open('scripts/nave.py').read().split('\nbegin()')[0])
bone=(.91,.78,.53);gold=(1,.55,.12)
def ring(x,y,z,r,w,c):
 band([(x+r*cos(i*pi/20),y,z+r*sin(i*pi/20)) for i in range(41)],w,c)
def disk(x,y,z,r,c):
 stack([(z+r*sin(i*pi/8),x,y,r*cos(i*pi/8),r*cos(i*pi/8)) for i in range(-4,5)],10,c)
for d in range(6):
 begin()
 if d==0:
  for j in range(5):
   x=(j-2)*.32
   h=3.6-abs(x)*2.3
   shaft(x,0,0,h,.15,.095)
   for z in [.22,.45,1.28,h-.4,h-.19,h]:shaft(x,0,z,z+.085,.18,.17,bronze)
   shaft(x,0,h,h+.64,.14,.009,stone)
  for i in range(3):arc(0,-.18,1.05,.75-.11*i,1.55-.12*i,.047,bronze)
  ring(0,-.28,1.85,.36,.043,gold)
  for j in range(8):
   t=j*pi/4
   ring(.24*cos(t),-.29,1.85+.24*sin(t),.113,.02,bronze)
  for j in range(6):
   x=(j-2.5)*.245
   shaft(x,-.52,0,.82,.113,.088,iron)
   shaft(x,-.52,.82,1.16+.12*(j%3),.083,.082,bone)
 elif d==1:
  for i in range(4):
   z=i*.55
   block(0,0,z+.08,1.85,.94,.16)
   for x in [-.8,.8]:shaft(x,0,z,z+.65,.14,.11,bronze)
   for j in range(4):
    x=(j-1.5)*.343
    disk(x,-.3,z+.37,.16,bone)
    block(x,-.33,z+.24,.2,.2,.13,bone)
    for k in [-1,1]:disk(x+.064*k,-.445,z+.34,.05,iron)
    for k in range(5):block(x+.033*(k-2),-.437,z+.211,.025,.026,.045,bone)
  block(0,0,2.3,1.92,1.02,.18)
  for k in range(3):arc(0,0,2.4,.88-.12*k,.94-.1*k,.065,stone)
  ring(0,-.1,2.71,.28,.055,bronze)
 elif d==2:
  for i in range(8):
   z=i*.32
   shaft(0,0,z,z+.31,.76-i*.04,.77-i*.04,iron if i%2 else bronze,16)
   shaft(0,0,z+.27,z+.33,.84-i*.04,.84-i*.04,gold,16)
  for t in range(10):
   x=.64*cos(t*pi/5);y=.64*sin(t*pi/5)
   shaft(x,y,0,2.82,.073,.06,iron)
   shaft(x,y,2.8,2.96,.095,.097,bronze)
  for x,y,z,r in [(0,-.74,1,.58),(.51,-.61,1.88,.31),(-.47,-.66,1.73,.21)]:
   for frac in [.32,.77,1]:ring(x,y,z,r*frac,r*.092,bronze)
   for k in range(14):
    a=k*pi/7
    block(x+cos(a)*r,y,z+sin(a)*r,.128,.142,.14,gold)
    if k%2==0:band([(x,y,z),(x+r*cos(a),y,z+r*sin(a))],.038,iron)
  for s in [-1,1]:
   for j in range(10):ring(s*.81,-.6+(j%2)*.04,1+j*.21,.119,.026,bronze)
 elif d==3:
  for i in range(24):
   t=i*2.4;r=i/27;x,y=r*cos(t),r*sin(t)
   h=(3.7-r*3.6)*random.uniform(.69,1.14)
   c=(.22+r*.4,.62+r*.25,1.)
   stack([(0,x,y,.26,.22),(h*.75,x*1.36,y*1.3,.18,.19),(h,x*1.45,y*1.4,.008,.01)],6,c,t)
   for k in range(3):
    z=h*.14*(k+1);shaft(x,y,z,z+.044,.18,.22,(.8,.91,1))
 elif d==4:
  for i in range(17):
   t=i*2.399
   rows=[]
   for j in range(14):
    a=t+j*.21;z=j*.245;r=.34+.61*math.exp(-j)+max(j-9,0)*.22
    w=.166*(1+.47*cos(j*.31))
    rows.append((z,r*cos(a),r*sin(a),w,w*.92))
   stack(rows,7,(.34,.164,.08))
  for i in range(24):
   a=i*2.4;x=.71*cos(a);y=.71*sin(a);h=random.uniform(.19,1.83);w=random.uniform(.11,.26)
   shaft(x,y,.03,h,.05,.026,bone)
   stack([(h-.03,x,y,.065,.065),(h,x,y,w,w),(h+.04,x,y,w,w),(h+w*.73,x,y,w*.26,w*.26)],9,(.24,1,.54))
   disk(x,y,h+w*.66,.04,bone)
 else:
  for i in range(3):ring(0,0,1.95,.66+.128*i,.035 if i!=1 else .074,bronze)
  for i in range(16):
   t=i*pi/8
   band([(r*cos(t),0,1.95+r*sin(t)) for r in (.6,.96,1.22 if i%2==0 else 1.06)],.05,bronze)
   disk(.8*cos(t),-.064,1.95+.8*sin(t),.065,(.76,.38,1))
  for s in [-1,1]:
   for i in range(5):
    x=s*i*.16;h=1.36-abs(x)*.75
    shaft(x,0,0,h,.24,.025,(.22,.14,.34))
  stack([(1.34,0,0,.01,.01),(1.93,0,0,.275,.22),(2.53,0,0,.01,.01)],6,(.58,.16,1))
 save('Sanctum'+str(d),0)
