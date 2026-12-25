"""Volumetric shading for the marine sequences. Colours are illustrative."""
from native import *
pi=np.pi
def undersea(s):
 w,h=4272,2400;g=s.g
 field=noise(w,h,140+s.i)
 rgb=np.empty((h,w,3),'uint8')
 for j in range(0,h,120):
  y,x=np.ogrid[j:j+120,:w];x=x/w;y=y/h
  ray=(x-.63)/(y+.41)
  rays=np.sin(38*ray+np.sin(57*ray)+np.cos(ray*24))*.3+.18*np.sin(ray*96)+.13*np.cos(168*ray)
  n=field[j:j+120]
  L=np.exp(-2.75*y-2.5*(x-.61)**2)*(1+.43*rays+.063*n)
  L+=np.clip(np.exp(-np.abs(n)*3)*np.exp(-y*29),0,1)
  for c,(base,light) in enumerate(zip((1,11,24),(69,181,185))):
   rgb[j:j+120,:,c]=np.clip(base+L*light,0,255)
 s.bg=Image.fromarray(rgb);dust(s.bg,11500,g,True)
 p=g.uniform([-2930,-1650,-1530],[2930,1900,2600],(23300,3))
 s.field(p,g.random(len(p))**2*1.8,(116,234,228),4)
def micro(size,seed,green=False):
 g=np.random.default_rng(seed);w=size;h=int(size*.65)
 nr=noise(w,h,seed,7,8,.73)
 Y,X=np.ogrid[-1:1:complex(h),-1:1:complex(w)]
 X=X*1.04;Y=Y+.13*np.cos(X*3.3)
 dx=X-np.clip(X,-.5,.5)
 d=np.hypot(dx,Y*.69)*2+.019*nr
 z=np.sqrt(np.maximum(0,1-d*d));rim=np.exp(-np.abs(1-d)*30)
 n=np.maximum(0,.52*z-.9*(dx+.38*Y)+nr*.048)
 grain=g.random((h,w));speck=np.clip((nr-1.6)*.74,0,1)
 L=.15+.31*n+.09*grain+.3*speck+.17*np.sin(nr*2+z*9)**8
 rgb=np.zeros((h,w,4),'uint8')
 for k,v in enumerate((96,200,123) if green else (218,155,73)):
  rgb[:,:,k]=(np.minimum(255,L*v+rim*(122+122*n)+95*np.maximum(0,n-.68)**3)).clip(0,255)
 rgb[:,:,3]=np.where(d>1.08,0,np.clip(65+119*z+rim*165,0,250))
 im=Image.fromarray(rgb);p=ImageDraw.Draw(im)
 for j in range(700):
  x=int(g.uniform(.08,.92)*w);y=int(g.uniform(.17,.83)*h)
  if d[y,x]>.87:continue
  r=g.power(.35)*w*.013
  p.ellipse((x-r,y-r,x+r,y+r),fill=(20,56,45,162),outline=(190,235,158,191),width=max(1,int(w/760)))
  p.ellipse((x-.74*r,y-.74*r,x-.1*r,y-.16*r),fill=(242,248,186,169))
 return im
def bubbles(s):
 g=s.g;im=Image.new('RGBA',(1960,2590));p=ImageDraw.Draw(im)
 for j in range(150):
  a=g.integers(150,1800);b=g.integers(90,2400);r=int(g.power(.24)*83)+2
  p.ellipse((a-r,b-r,a+r,b+r),outline=(171,226,232,135),width=max(1,r//21))
  for j in range(2):
   u=.86-.28*j
   p.arc((a-u*r,b-u*r,a+u*r,b+u*r),201,253,fill=(236,255,255,211-j*70),width=max(1,r//11))
  p.arc((a-r,b-r,a+r,b+r),27,77,fill=(80,196,219,201),width=max(1,r//7))
 s.add(im,1420,160,116,-788,2)
def jelly(s,cx,cy,w,seed,blur=0):
 g=np.random.default_rng(seed);h=int(.66*w)
 Y,X=np.ogrid[0:1:complex(h),-1:1:complex(w)]
 y=Y*1.5-1.025
 d=np.sqrt(X*X+y*y);r=np.arctan2(y,X)
 edge=.27+.024*np.sin(X*35)+.013*np.cos(96*X)
 z=np.sqrt(np.maximum(0,1-d*d))
 ridge=np.sin(46*np.arctan2(X,z+.05)+y*3)**24
 grain=noise(w,h,seed,7,8,.76)
 bell=np.zeros((h,w,4),'uint8')
 rim=np.exp(-np.abs(1-d)*24)+np.exp(-np.abs(y-edge)*48)
 v=.3+.43*(1-z)+.37*ridge+.1*grain+.35*np.maximum(0,-X-y)
 for c,f in enumerate((211,155,82)):
  bell[:,:,c]=np.clip(v*f+150*rim+28,0,255)
 bell[:,:,3]=np.where((d>1)|(y>edge),0,np.clip(66+v*76+rim*138,0,255))
 im=Image.fromarray(bell)
 tail=Image.new('RGBA',(int(w*1.5),int(w*1.87)));dr=ImageDraw.Draw(tail)
 for j in range(125):
  x=g.uniform(.31,1.19);y=.06+.1*np.cos((x-.75)*pi)
  phase=g.random()*6;end=g.uniform(.75,1.82)
  line=[((x+.034*np.sin(t*12+phase)*t+.052*np.sin(t*5)+t*.024)*w,t*w) for t in np.linspace(y,end,135)]
  dr.line(line,(255,205,146,int(g.uniform(28,135))),max(1,w//500))
 for j in range(8):
  phase=j*1.113
  for k in range(45):
   line=[((.56+j*.05+.07*np.sin(5*t+phase)+.021*np.sin(45*t+phase+k*.09)+.015*np.cos(185*t+k*.09))*w,t*w) for t in np.linspace(.063,1.15+.19*np.sin(j),306)]
   dr.line(line,(247,175+k,135+k,int(g.uniform(40,144))),max(1,w//280))
 if blur:tail=tail.filter(ImageFilter.GaussianBlur(blur));im=im.filter(ImageFilter.GaussianBlur(blur))
 s.add(tail,cx-w*.25,cy+h*.5,-124,-235,1)
 s.add(im,cx,cy,-124,-235,3)
def scene(s):
 i=s.i;g=s.g
 if i==18:
  from worlds import ball
  n=noise(4096,2048,101,11,9,.76);faults=np.exp(-np.abs(n)*6)
  light=noise(4096,2048,202,8,8)
  lava=tint(light*.6+faults*3-1.26,[(7,8,14),(35,23,23),(90,31,14),(255,93,12),(255,218,86)])
  glow(s.bg,2130,1490,2120,(218,71,22),2)
  s.planets.append((np.asarray(lava),2010,3710,3100,-70,-165,155,.024,.52,2))
  return
 undersea(s)
 if i==19:
  for j in range(29):
   w=g.integers(145,660);img=micro(w,j+5).rotate(float(g.uniform(-80,80)),3,expand=True)
   s.add(img,g.integers(0,3850),g.integers(-150,2240),74,-123,2,.33)
  for j,(x,y,a,w) in enumerate([(425,990,28,815),(2000,512,22,1475),(1385,380,-32,953)]):
   cell=micro(w,72+j).rotate(a,3,expand=True)
   fil=Image.new('RGBA',(1410,860));dr=ImageDraw.Draw(fil)
   for k in range(3):
    dr.line([(t*1410,410+(1-t)*(146*np.sin((11+2*k)*t+2*k)+109*k)) for t in np.linspace(0,1,235)],(176,208,144,113),4)
   s.add(fil,x-1410+cell.width*.38,y+cell.height*.52-410,175,-162,2)
   s.add(cell,x,y,175,-162,2)
 elif i==20:
  for j in range(10):
   w=100 if j<5 else 245
   strand=Image.new('RGBA',(5000,w*5))
   for k in range(int(5000/(.78*w))):
    img=micro(w+27,104+k+j,True)
    strand.alpha_composite(img,(int(k*w*.78),int(w*2+.9*w*np.sin(.27*k+j))))
   strand=strand.rotate(-14+j*4,3,expand=True)
   s.add(strand,-595,220+j*128-strand.height*.35,192,-71,4,.42 if j<5 else .98)
  bubbles(s)
 else:
  for j in range(9):
   jelly(s,g.integers(0,3790),g.integers(0,1530),g.integers(140,383),j,3)
  jelly(s,790,555,654,21,1)
  jelly(s,2120,375,1284,61)
