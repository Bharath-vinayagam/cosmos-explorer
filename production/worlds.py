from native import *
pi=np.pi
from functools import lru_cache
@lru_cache(maxsize=5)
def texture(name):
 if name=='night':name='earth_nightmap'
 if name=='lava':name='sun'
 a=Image.open(D/('2k_'+name+'.jpg')).convert('RGB')
 if name=='earth_daymap':
  clouds=Image.open(D/'2k_earth_clouds.jpg').convert('L').resize(a.size)
  a=Image.composite(Image.new('RGB',a.size,(255,255,255)),a,clouds)
 return np.asarray(a)
def ball(s,name,x,y,b,dx=0,dy=0,dr=0,rot=.038,phase=.32):
 im=texture(name)
 if name=='lava':im=(im*[.93,.35,.16]).astype('uint8')
 if name=='night':im=np.clip(im*1.9,0,255).astype('uint8')
 kind=2 if name in ['sun','lava','night'] else int(name=='earth_daymap')
 if name in ['sun','lava']:glow(s.bg,x+210,y+120,b*2.65,(585,215,60),3)
 if name in ['earth_daymap','night']:glow(s.bg,x+160,y+93,b*1.41,(72,162,255),2)
 if s.i==16 and name!="sun":kind=4
 s.planets.append((im,x,y,b,dx,dy,dr,rot,phase,kind))
def web(s):
 g=np.random.default_rng(911);i=s.i;n=104
 # Separate physical narratives for the three speculative endings.
 if i==35:
  for k in range(8):
   radius=g.gamma(1.55,g.uniform(96,215),38000)
   arms=g.integers(2,5)
   a=radius*g.uniform(.004,.013)+g.normal(0,.52,len(radius))+2*pi/arms*g.integers(0,arms,len(radius))+k
   pts=np.stack((radius*np.cos(a),radius*np.sin(a)*g.uniform(.24,.88),g.normal(0,36,len(radius))),1)
   angle=g.uniform(0,pi)
   pts[:,:2]=pts[:,:2]@np.array([[np.cos(angle),np.sin(angle)],[-np.sin(angle),np.cos(angle)]])
   pts+=g.uniform([-1460,-820,-800],[1470,810,1200],3)
   s.field(pts,g.power(.52,len(pts))*3.3,(255,213,159) if k%3==0 else (180,207,255),6)
  return
 if i==37:
  for k in range(4):
   dirs=g.normal(size=(96000,3))
   dirs/=np.linalg.norm(dirs,axis=1)[:,None]
   radius=g.normal(620+k*470,48+40*k,len(dirs))
   s.field(dirs*radius[:,None],g.power(.54,len(radius))*2.4,(255,177,94) if k<2 else (135,179,255),8)
  glow(s.bg,2120,1180,880,(92,37,15),3)
  return
 pos=g.uniform([-3600,-2250,-1750],[3600,2250,1900],(n,3))

 parts=[];hot=i in (36,37)
 for j,a in enumerate(pos):
  idx=np.argsort(np.linalg.norm(pos-a,axis=1))
  for k in idx[1:6]:
   if k<=j:continue
   b=pos[k];f=g.random((1640,1));offset=g.normal(0,115,(1,3))
   parts.append(a+(b-a)*f+np.sin(pi*f)*offset+g.normal(size=(len(f),3))*g.exponential(34,(len(f),1)))
  parts.append(a+g.normal(size=(1550,3))*g.exponential(71,(1550,1)))
 data=np.vstack(parts)
 s.field(data,g.power(.59,len(data))*2.24,(255,149,83) if hot else (133,193,253),{35:6,36:7,37:8}.get(i,0))
 for x,y,z in pos:
  d=3600/(3880+z)
  if i!=36 and abs(x*d)<2200 and abs(y*d)<1200:glow(s.bg,2136+x*d,1160+y*d,460*d,(45,29,19) if hot else (25,41,79))
def galaxy(s,x,y,b,tilt,angle,warm=False):
 g=s.g;n=345000
 r=g.gamma(1.65,.27,n);arms=2 if s.i in (14,28) else 3;arm=g.integers(0,arms,n)
 a=3.65*np.log(.17+r)+arm*(2*pi/arms)+g.normal(0,.29,n)+.17*np.sin(17*r+arm)
 a+=.12*np.cos(31*r)+.23*np.sin(a*2.3+arm*.68)*r
 h=g.normal(size=n)*(.023+.127*np.exp(-r*11))
 X=r*np.cos(a)*b;Y=(r*np.sin(a)*tilt+h)*b;Z=r*np.sin(a)*b*.68
 c,d=np.cos(angle),np.sin(angle)
 p=np.column_stack((x-1920+X*c-Y*d,y-1030+X*d+Y*c,Z))
 s.field(p,g.power(.55,n)*1.72,(255,184,99) if warm else (140,191,253),9)
 k=g.integers(0,n,1400);clouds=p[k].repeat(110,axis=0)+g.normal(0,b*.011,(len(k)*110,3))
 s.field(clouds,g.random(len(clouds))*.97,(254,143,98) if warm else (244,152,181),9)
 # Backlit dust lanes and star-forming complexes occupy the same tilted disc.
 w=int(min(4100,b*2.6));h=int(min(2200,b*1.5))
 texture=noise(w,h,701+s.i,7,8,.71)
 rgba=np.zeros((h,w,4),'uint8')
 for row in range(0,h,80):
  Y,X=np.ogrid[row:min(row+80,h),:w];X=(X-w/2)/b;Y=(Y-h/2)/b
  xx=X*c+Y*d;yy=(Y*c-X*d)/tilt
  radius=np.hypot(xx,yy);ang=np.arctan2(yy,xx)
  v=texture[row:row+80]
  lane=np.sin(arms*(ang-3.65*np.log(.17+radius))+.61*v)
  shade=np.clip((v*.29+.48)*np.exp(-radius*1.25)*np.minimum(radius*12,1),0,1)
  patch=rgba[row:row+80]
  patch[:,:,:3]=np.where((lane>.22)[:,:,None],[24,13,12],[172,149,144])
  patch[:,:,3]=np.clip(shade*(77+135*lane**4)*np.clip((1.05-radius)*4,0,1)*np.clip((h/2-np.abs(Y*b))/100,0,1),0,221)
 s.add(Image.fromarray(rgba),x-w/2+48,y-h/2,-80,34)
 glow(s.bg,x+210,y+110,b*1.18,(74,63,73),3)
 glow(s.bg,x+210,y+110,b*.39,(255,172,94),3)
 glow(s.bg,x+210,y+110,b*.12,(510,421,305),3)
def disk(s):
 g=s.g
 for r0,r1,c in [(340,560,(245,175,81)),(560,1480,(213,123,65)),(1480,2850,(118,96,94))]:
  r=g.uniform(r0,r1,167000);a=g.uniform(0,2*pi,len(r))
  w=.56+.26*np.cos(r*.059)+.23*np.sin(.023*r+a*1.2)
  s.field(np.column_stack((r*np.cos(a),g.normal(0,21,len(r)),r*np.sin(a))),w,c,1)
 glow(s.bg,2136,1150,1300,(570,316,112))
 ball(s,'sun',1920,1030,175,dr=30)
def scene(s):
 i=s.i;g=s.g
 if i in [11,26,35,36,37]:web(s)
 if i in [12,28,31]:galaxy(s,880,730,900,.52,.44)
 if i in [12,14,25,28,31,34]:
  galaxy(s,2260,961,{12:1330,14:2480,25:1800,28:1390,31:765,34:365}[i],.54 if i!=28 else .25,-.39,i==31)
 if i==15:disk(s)
 if i==16:
  ball(s,'sun',1900,950,171)
  for j,n in enumerate(['mercury','venus_atmosphere','earth_daymap','mars','jupiter','saturn','uranus','neptune']):
   a=2.37*j+.17;b=370+197*j
   ball(s,n,1900+b*np.cos(a),970+b*.47*np.sin(a),[18,37,42,26,122,96,65,63][j],-43*np.sin(a)/(j+1),22*np.cos(a)/(j+1))
  # Preserve the ordering of the planets; use a common radius scale
  # for the planetary bodies. Orbital distances remain compressed.
  sizes=[4.88,12.104,12.742,6.779,139.82,116.46,50.72,49.24]
  for k,r in enumerate(sizes,1):
   planet=list(s.planets[k]);planet[3]=r*.824;s.planets[k]=tuple(planet)
  a=g.uniform(0,2*pi,20500);r=g.normal(1090,49,len(a))
  s.field(np.column_stack((r*np.cos(a),g.normal(0,24,len(a)),r*np.sin(a))),g.random(len(a))*1.8,(215,194,165),1)
 if i==17:
  n=noise(4096,2048,708,8,9,.75)
  rock=tint(n*.7+np.exp(-np.abs(n)*4)*2-1,[(6,4,5),(35,19,18),(66,41,30),(148,54,21),(255,157,42)])
  s.planets.append((np.asarray(rock),1850,1080,635,-159,31,-88,.145,.45,2))
  glow(s.bg,1860,1130,1660,(170,59,15),3)
  # A hot differentiated impactor and a separate accreting satellite.
  s.planets.append((np.ascontiguousarray(np.roll(np.asarray(rock),811,1)),3650,290,230,0,0,0,.22,.32,0))
 if 18<=i<=21:
  import life
  life.scene(s)
 if i in [22,23,24,27,29,32]:
  n={23:'night',24:'mars',29:'sun',32:'lava'}.get(i,'earth_daymap')
  if i==29:ball(s,n,2060,1020,368,-78,30,1100,.096,.07)
  elif i==32:ball(s,n,2090,1100,727,-73,15,46,.178,.07)
  else:ball(s,n,2290,1200,1170,-159,84,212,.06,.07)
  if i==23:observer(s)

  if i==27:glow(s.bg,777,244,2340,(473,334,199),4)
 if i==33:
  blackhole(s)
  # Thin turbulent inner streams with radius-dependent angular motion.
  r=g.gamma(1.8,117,132000)+545
  theta=g.uniform(0,pi,len(r))
  s.field(np.stack((r*np.cos(theta),g.normal(0,9,len(r))+.31*r*np.sin(theta),r*np.sin(theta)),1),
          g.random(len(r))**3*(1-.62*np.cos(theta))*1.15,(255,213,158),10)
  # Uneven front side of a rotating disk. Far side is represented by the lensed arc.
  r=g.uniform(570,2370,177000);theta=g.uniform(0,pi,len(r))
  x,z=r*np.cos(theta),r*np.sin(theta)
  f=1.1+.53*np.cos(31*np.log(r)+theta*2.5)+.27*np.cos(.056*r-theta*4)
  s.field(np.stack([x,g.normal(4,23,len(x))+.34*z,z],1),f*g.random(len(x))**2*(1-x/2500)*.98,(253,152,63),10)
 if i==17:flash(s,2400,768)
 if i==22:flash(s,1420,584)
 if i in [38,39,40]:
  c=Image.new('RGBA',(2230,600));p=ImageDraw.Draw(c)
  def text(v,y,size):
   p.text((178,y),v,font=ImageFont.truetype('C:/Windows/Fonts/georgia.ttf',size),fill='#f4f3ec',anchor='lm')
  if i==38:
   text(shots[i][3],260,125);s.add(c,452,766,0,0,0,lambda u:ease((u-.44)*5))
  else:
   ball(s,'earth_daymap',2810,1012,536 if i==39 else 631,0,0,95 if i==39 else 64,.013,.22)
   if i==39:
    text('Billions of galaxies.',278,156);s.add(c.copy(),0,720,0,0,0,lambda u:1-ease((u-.18)*10))
    c.paste((0,0,0,0),(0,0,*c.size));text('Countless worlds.',278,156);s.add(c.copy(),0,720,0,0,0,lambda u:ease((u-.28)*7)*(1-ease((u-.51)*10)))
    c.paste((0,0,0,0),(0,0,*c.size));text('And here we are.',278,156);s.add(c,0,720,0,0,0,lambda u:ease((u-.61)*7))
   else:
    text('Still searching for answers.',278,120);s.add(c.copy(),0,720,0,0,0,lambda u:1-ease((u-.25)*8))
    c.paste((0,0,0,0),(0,0,*c.size));text('C O S M O S',278,174);text('EXPLORE THE UNIVERSE',470,55);s.add(c,0,720,0,0,0,lambda u:ease((u-.38)*9))

def blackhole(s):
 w,h=4100,2240
 g=s.g
 n=noise(w,h,802,7,9)
 layer=np.zeros((h,w,4),'uint8')
 for j in range(0,h,112):
  y,x=np.ogrid[j:j+112,:w]
  x=(x-2110)/539;y=(y-980)/539+.115*x
  d=np.hypot(x,y);a=np.arctan2(y,x)
  bend=np.abs(y+.06)-.17
  r=np.hypot(x,bend*6)
  m=n[j:j+112]
  arc=np.exp(-np.abs(d-1.14-.023*m)*5)*(.17+.84/(1+np.exp(y*12)))
  ring=np.exp(-np.abs(d-1.018)*64)
  band=np.exp(-np.abs(y-.13+.044*np.cos(x)+.028*m)*(8+np.abs(x)))*np.exp(-np.maximum(0,np.abs(x)-1.35)*.81)
  L=(arc*(.95+.25*np.sin(d*47+3.8*m+a*3))+band*(1.38+.33*np.sin(r*23+3*m)))*(1-.73*np.tanh(x))*(1+.17*m)+ring
  L=L*np.clip((d-.94)*14,0,1)+band*.71*np.exp(-np.abs(y-.13)*8)*(1-.62*np.tanh(x))
  # Turbulent, nested streams wrap the apparent shadow. The approaching
  # side is hotter. Emissive dust scatters some light beyond the bright ring.
  phase=42*np.log(d+.01)+a*2+.58*m
  flow=np.cos(phase)+.48*np.sin(2.71*phase+.6*m-a*1.42)
  stream=np.exp(-abs(y-.13+.043*np.cos(x)+.013*m)*17)
  L=L*(1+.17*flow)+.33*stream*(1-.57*np.tanh(x))*(1+.2*np.sin(151*y+4*m))
  L+=.37*np.exp(-abs(d-1.009)*142)+.041*np.exp(-abs(d-1.18)*2.4)
  heat=1-.29*np.tanh(x)+.23*ring
  rgb=np.stack([1-np.exp(-np.maximum(L,0)*f) for f in (3.32,1.47*heat,.62*heat**2)],axis=2)
  # Thin-lens approximation for background stars around the shadow.
  beta=1-.93/(d*d+.017)
  sx=((x*beta*539+2110).astype(int)%4272)
  sy=(((y-.115*x)*beta*539+980).astype(int)%2400)
  if j==0:stars=np.asarray(s.bg).copy();lensed=stars.copy()
  lensed[j:j+112,:w]=stars[sy,sx]
  layer[j:j+112,:,:3]=np.clip(rgb*255,0,255)
  layer[j:j+112,:,3]=np.clip((L+.018)*2550,0,255)
  layer[j:j+112,:,3][d<1]=255
 # Retain just enough transparency to see the foreground gas.
 layer[:,:,3]=np.where((layer[:,:,0]>105)&(layer[:,:,1]<241),layer[:,:,3]*.69,layer[:,:,3]).astype('uint8')
 s.bg=Image.fromarray(lensed)
 s.add(Image.fromarray(layer),-212,-13,146,85,2)

def observer(s):
 # Foreground silhouette with a tripod-mounted refractor.
 sky=Image.new('RGB',(4096,2160))
 glow(sky,1190,1430,1800,(126,171,204),2)
 glow(sky,1020,1720,1230,(206,125,58),2)
 img=sky.convert('RGBA');img.putalpha(sky.convert('L').point(lambda v:min(215,v*1.45)))
 p=ImageDraw.Draw(img)
 k=(2,6,11);rim=(68,107,128)
 p.polygon([(j,1900+int(28*math.sin(.006*j)+12*math.cos(.017*j))) for j in range(4096)]+[(4096,2160),(0,2160)],k)
 for x in [1140,1390,1620]:
  p.line((1370,1370,x,1940),k,25)
 p.line((1370,1410,1370,1250),k,60)
 p.line((1070,1390,1760,1020),rim,106)
 p.line((1070,1396,1760,1026),k,104)
 p.line((1660,1078,1790,1009),k,139)
 p.line((970,1440,1090,1380),k,43)
 p.polygon([(636,1920),(666,1730),(730,1690),(735,1930),(807,1928),(809,1600),(696,1590),(562,1930)],k)
 p.polygon([(634,1700),(705,1510),(831,1433),(905,1492),(816,1715)],k)
 p.ellipse((808,1340,970,1515),k)
 p.line([(817,1511),(900,1610),(1070,1430)],k,49)
 s.add(img,0,0,-145,0,0,lambda u:ease((u-.23)*3))

def flash(s,x,y):
 w=1976
 y1,x1=np.ogrid[-1:1:complex(w),-1:1:complex(w)]
 r=np.hypot(x1,y1)
 img=np.zeros((w,w,4),'uint8')
 img[:,:,:3]=np.clip(np.stack([np.full_like(r,255),278-r*235,256-r*428],axis=2),0,255)
 img[:,:,3]=np.clip(348*np.maximum(0,1-r)**2,0,255)
 s.flare=np.asarray(img)
 s.origin=x,y
 if s.i in (17,22):
  # Oblique re-entry flash and pressure wave with a broken, cooling outer edge.
  size=1536
  yy,xx=np.ogrid[-1:1:complex(size),-1:1:complex(size)]
  vapor=noise(size,size,91,9,8,.73)
  radius=np.hypot(xx,yy+.27*xx)+.043*vapor
  energy=np.clip((.98-radius)*1.3+.16*vapor,0,1)
  emission=tint(energy*4-2,[(39,18,12),(99,53,28),(201,84,23),(254,172,51),(255,249,199)])
  alpha=np.minimum(1,np.clip((1-radius)*8,0,1)*(.53+.43*energy)+.64*np.exp(-np.abs(radius-.93)*31))
  emission.putalpha(Image.fromarray((alpha*255).astype('uint8')))
  s.burst=emission
 g=s.g
 a=g.uniform(-pi,pi,146000);v=g.gamma(2.35,325,len(a))
 s.debris=np.zeros((len(a),8),'f')
 s.debris[:,0]=v*np.cos(a);s.debris[:,1]=v*np.sin(a)
 s.debris[:,2]=g.normal(0,219,len(a))
 s.debris[:,3]=g.power(.52,len(a))*2.2
 s.debris[:,4:7]=[255,146,53]

def after(s,a,u):
 i=s.i
 if i==16:
  _,x,y,b,dx,dy,*_=s.planets[6]
  x+=dx*u;y+=dy*u
  img=Image.fromarray(a[int(y)-99:int(y)+99,int(x)-244:int(x)+244])
  p=ImageDraw.Draw(img)
  for j in range(116,226):
   if 186<j<196:continue
   k=int(142+27*np.sin(.21*j)+23*np.sin(1.8*j)+27*(j<185))
   bounds=(244-j,99-.35*j,244+j,99+.35*j)
   p.arc(bounds,0,180,(k,int(k*.89),int(k*.7)),2)
   for start in [180,360-int(math.degrees(math.acos(96/j)))]:
    p.arc(bounds,start,start+int(math.degrees(math.acos(96/j))),(k,int(k*.89),int(k*.7)),2)
  a[int(y)-99:int(y)+99,int(x)-244:int(x)+244]=img
 if i==24:
  # Invert camera easing to recover the exact matching 3D render index.
  a0=u
  for _ in range(4):a0-= (.63*a0+.37*a0*a0*(3-2*a0)-u)/(.63+2.22*a0*(1-a0))
  frame=round(a0*167)
  with Image.open(dest/'probe'/f'{frame}.png') as im:
   craft=np.ascontiguousarray(im.convert('RGBA'))
   lib.layer(addr(a),addr(craft),1800,1160,round(-270+1680*u),round(845-495*u-183*np.sin(pi*u)),F(u),0,F(1))
 if i==23:
  for img,x,y,dx,dy,kind,op in s.layers:
   lib.layer(addr(a),addr(img),img.shape[1],img.shape[0],round(x+dx*u),round(y+dy*u),F(u),kind,F(op(u) if callable(op) else op))
 if i not in (17,22):return
 x,y=s.origin
 t=(u-.39)/.61
 if i==22 and t<0:
  lib.globe(addr(a),addr(texture('moon')),2048,1024,F(x+t*1740),F(y+t*850),F(46),F(u),F(.24),0)
  x+=t*1740;y+=t*850
 if t>0:
  q=s.debris.copy()
  if i==17:
   angle=t*4*(1-q[:,2]*.00065)+q[:,0]*.003
   scale=ease(t*1.5)
   q[:,0]=q[:,0]*t*(1-scale)+scale*(1030+q[:,2])*np.cos(angle)
   q[:,1]=q[:,1]*t*(1-scale)+scale*(345+q[:,2]*.34)*np.sin(angle)-.27*q[:,0]
   q[:,0]+=(x-1920)*(1-scale)-210*scale
   q[:,1]+=(y-1030)*(1-scale)
   q[:,3]*=(1.6-.97*ease(t))*(1+.38*np.cos(angle*3))
   q[:,4:7]*=np.array([1,1-.31*t,1-.52*t])
   # Hot ejecta decelerate as they rise above the limb.
   spray=s.debris[:62000].copy()
   spray[:,0]=x-1920+spray[:,0]*t*1.24+340*t
   spray[:,1]=y-1030-(abs(spray[:,1])+spray[:,2]*.85)*t*1.81+1120*t*t
   spray[:,3]*=1.55*(1-t)**2
   lib.points(addr(a),addr(spray),len(spray),F(.5),0)
   w=max(16,int(980*t**.32))
   h=int(w*.71)
   plume=np.ascontiguousarray(s.burst.resize((w,h),Image.Resampling.BILINEAR))
   lib.layer(addr(a),addr(plume),w,h,int(x-w*.5-520*t),int(y-h*.5+180*t),F(t),0,F((1-t)**2))
   q[(np.sin(angle)<0)&(q[:,0]**2+q[:,1]**2<590**2),3]*=1-scale
  else:
   q[:,0]=x-1920+q[:,0]*t
   q[:,1]=y-1030+q[:,1]*t*.47-590*t+741*t*t
   q[:,3]*=1-t*.82
  lib.points(addr(a),addr(q),len(q),F(.5),0)
  if i==22:
   w=max(8,int(1960*math.sqrt(t)))
   h=int(w*.68)
   patch=np.ascontiguousarray(s.burst.resize((w,h),Image.Resampling.BILINEAR))
   lib.layer(addr(a),addr(patch),w,h,round(x-w*.5-75*t),round(y-h*.5-148*t),F(t),0,F(.99-.53*t))
   # Ballistic spray and high-altitude light scattered by the expanding plume.
   plume=s.debris.copy()
   plume[:,0]=(x-1920)+plume[:,0]*t*.56-340*t
   plume[:,1]=(y-1030)-(np.abs(plume[:,1])+plume[:,2]*.85)*t*1.9+1250*t*t
   plume[:,3]*=1.72*(1-t)**1.1
   plume[:,5]+=55*(1-t)
   lib.points(addr(a),addr(plume),len(plume),F(.5),0)
   # Expanding limb of the pressure front, foreshortened along the surface.
   r=s.debris[:13000]
   q=q[:len(r)]
   phi=r[:,0]*.008
   radius=(977+r[:,2]*.093)*math.sqrt(t)
   q[:,0]=x-1920+radius*np.cos(phi)
   q[:,1]=y-1030+radius*(.58*np.sin(phi)-.29*np.cos(phi))
   q[:,3]=2.6*(1-t)
   lib.points(addr(a),addr(q),len(q),F(.5),0)
 lib.layer(addr(a),addr(s.flare),1976,1976,round(x-988),round(y-988),F(u),0,F(.15*ease(u*4)+.85*math.exp(-abs(t)*(4 if t>0 else 26))))
