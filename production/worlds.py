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
 s.planets.append((im,x,y,b,dx,dy,dr,rot,phase,kind))
def web(s):
 g=s.g;i=s.i;n=104
 pos=g.uniform([-3600,-2250,-1750],[3600,2250,1900],(n,3))
 if i==36:pos*=1.24
 parts=[];hot=i in (36,37)
 for j,a in enumerate(pos):
  idx=np.argsort(np.linalg.norm(pos-a,axis=1))
  for k in idx[1:6]:
   if k<=j:continue
   b=pos[k];f=g.random((1640,1));offset=g.normal(0,115,(1,3))
   parts.append(a+(b-a)*f+np.sin(pi*f)*offset+g.normal(size=(len(f),3))*g.exponential(34,(len(f),1)))
  parts.append(a+g.normal(size=(1550,3))*g.exponential(71,(1550,1)))
 data=np.vstack(parts)
 s.field(data,g.power(.59,len(data))*1.25,(255,149,83) if hot else (133,193,253),{35:2,36:3,37:2}.get(i,0))
 for x,y,z in pos:
  d=3600/(3880+z)
  if abs(x*d)<2200 and abs(y*d)<1200:glow(s.bg,2136+x*d,1160+y*d,460*d,(45,29,19) if hot else (13,23,48))
def galaxy(s,x,y,b,tilt,angle,warm=False):
 g=s.g;n=345000
 r=g.gamma(1.65,.27,n);arm=g.integers(0,3,n)
 a=3.65*np.log(.17+r)+arm*2.094+g.normal(0,.19,n)+.17*np.sin(17*r+arm)
 a+=.12*np.cos(31*r)
 h=g.normal(size=n)*(.023+.127*np.exp(-r*11))
 X=r*np.cos(a)*b;Y=(r*np.sin(a)*tilt+h)*b;Z=r*np.sin(a)*b*.68
 c,d=np.cos(angle),np.sin(angle)
 p=np.column_stack((x-1920+X*c-Y*d,y-1030+X*d+Y*c,Z))
 s.field(p,g.power(.55,n)*1.37,(255,184,99) if warm else (140,191,253),0)
 k=g.integers(0,n,1400);clouds=p[k].repeat(110,axis=0)+g.normal(0,b*.011,(len(k)*110,3))
 s.field(clouds,g.random(len(clouds))*.97,(254,143,98) if warm else (244,152,181),0)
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
  a=g.uniform(0,2*pi,20500);r=g.normal(1090,49,len(a))
  s.field(np.column_stack((r*np.cos(a),g.normal(0,24,len(a)),r*np.sin(a))),g.random(len(a))*1.8,(215,194,165),1)
 if i==17:
  disk(s);s.planets.clear();ball(s,'lava',1880,1010,590,dr=55);ball(s,'moon',2640,757,134,275,-110,52)
 if 18<=i<=21:
  import life
  life.scene(s)
 if i in [22,23,24,27,29,32]:
  n={23:'night',24:'mars',29:'sun',32:'lava'}.get(i,'earth_daymap')
  ball(s,n,2290,1200,1170,-159,84,212,.06,.07)
  if i==22:
   b=Image.new('RGBA',(1440,750));p=ImageDraw.Draw(b)
   for k in range(1720):
    f=g.power(2.6);x=100+1080*f;y=20+506*f+g.normal(0,(1-f)*82)
    p.line((x,y,1190,536),fill=(255,round(113+124*f),round(45+157*f),int(f*216)),width=2)
   p.ellipse((1155,500,1225,570),fill=(255,225,190,244))
   s.add(b,-840,-204,976,531)
  if i==27:glow(s.bg,777,244,2340,(473,334,199),4)
 if i==33:blackhole(s)
 if i in [38,39,40]:
  c=Image.new('RGBA',(2230,600));p=ImageDraw.Draw(c)
  def text(v,y,size):
   p.text((178,y),v,font=ImageFont.truetype('C:/Windows/Fonts/georgia.ttf',size),fill='#f4f3ec',anchor='lm')
  if i==38:
   text(shots[i][3],260,125);s.add(c,452,766,0,0,0,lambda u:ease((u-.44)*5))
  else:
   ball(s,'earth_daymap',2810,1012,536 if i==39 else 631,0,0,95 if i==39 else 64,.013,.22)
   if i==39:
    text('Billions of galaxies.',278,130);s.add(c.copy(),0,720,0,0,0,lambda u:1-ease((u-.28)*7))
    c.paste((0,0,0,0),(0,0,*c.size));text('Countless worlds.',278,130);s.add(c.copy(),0,720,0,0,0,lambda u:ease((u-.28)*7)*(1-ease((u-.61)*7)))
    c.paste((0,0,0,0),(0,0,*c.size));text('And here we are.',278,130);s.add(c,0,720,0,0,0,lambda u:ease((u-.61)*7))
   else:
    text('Still searching for answers.',278,120);s.add(c.copy(),0,720,0,0,0,lambda u:1-ease((u-.38)*6))
    c.paste((0,0,0,0),(0,0,*c.size));text('C O S M O S',278,149);text('EXPLORE THE UNIVERSE',470,55);s.add(c,0,720,0,0,0,lambda u:ease((u-.38)*6))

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
  arc=np.exp(-np.abs(d-1.17)*5)*(y<.07)+.32*np.exp(-np.abs(d-1.14)*10)
  ring=np.exp(-np.abs(d-1.018)*64)
  band=np.exp(-np.abs(y-.15+.07*np.cos(x))*(7+np.abs(x)))*np.exp(-np.maximum(0,np.abs(x)-1.35)*.81)
  L=(arc*(.95+.25*np.sin(d*98+.9*m))+band*(1.38+.33*np.sin(r*55+m)))*(1-.42*np.tanh(x))*(1+.17*m)+ring
  L=np.where((d<1)&(y<.016),0,L)
  rgb=np.stack([1-np.exp(-np.maximum(L,0)*f) for f in (3.6,1.32,.44)],axis=2)
  layer[j:j+112,:,:3]=np.clip(rgb*255,0,255)
  layer[j:j+112,:,3]=np.clip((L+.018)*2550,0,255)
  layer[j:j+112,:,3][d<1]=255
 s.add(Image.fromarray(layer),-212,-13,146,85)
