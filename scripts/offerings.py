"""blender -b -t 2 -P scripts/offerings.py"""
exec(open("scripts/nave.py").read().split("\nbegin()")[0])
begin()
# Funeral brazier, fluted urn, suspension links and wax
for z,r,t in [(0,.44,.4),(.12,.35,.27),(.23,.25,.15),(.56,.15,.24),(.63,.27,.26),(.72,.21,.39),(.94,.4,.44)]:
 shaft(0,0,z,z+(.33 if z==.23 else .22 if z==.72 else .10),r,t,iron if z in (.23,.72) else bronze,12)
for i in range(8):
 a=i*pi/4
 shaft(.386*sin(a),.386*cos(a),.9,1.21,.054,.006,bronze)
for s in [-1,1]:
 for i in range(13):
  x=s*(.35+.025*i)
  band([(x+.05*cos(a*pi/6),0,.97+i*.136+.094*sin(a*pi/6)) for a in range(13)],.015,iron)
for i in range(7):
 x,y=random.uniform(-.24,.24),random.uniform(-.24,.24)
 shaft(x,y,1,1.27+abs(x),.121,.003,(1,.32,.039))
save('Vigil',0)
begin()
for i in range(6):block(i*.17-.425,0,.36,.166,.78,.71,(.31,.139,.045))
for s in [-1,1]:
 for z in [.08,.63]:
  block(0,s*.4,z,1.1,.064,.095,iron)
  block(s*.48,0,z,.11,.85,.1,iron)
  for i in [-1,0,1]:shaft(i*.46,s*.43,z-.02,z+.02,.024,.024,bronze)
 block(s*.37,0,.72,.061,.8,.045,iron)
save('Coffer',0)
begin()
for z,r,h in [(0,.94,.13),(.13,.80,.52),(.65,.91,.11),(.76,.86,.07)]:
 block(0,0,z+h/2,r,2*r,h)
for s in [-1,1]:
 for i in range(4):arc(i*.36-.54,s*.408,.22,.163,.38,.023,bronze)
block(0,0,.847,.125,1.42,.04,bronze);block(0,.28,.85,.68,.12,.043,bronze)
save('Tomb',0)
