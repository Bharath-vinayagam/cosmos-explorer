"""Run from production. Set WIDTH=3840 for archival output. Python, Pillow, numpy, imageio-ffmpeg."""
import os,sys,math,subprocess as sp, multiprocessing as mp
from pathlib import Path
from functools import lru_cache
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
sys.path.insert(0,'../../journey-qa/encoder')
import imageio_ffmpeg
F=imageio_ffmpeg.get_ffmpeg_exe()
W=int(os.getenv('WIDTH','1280')); H=W*9//16; S=W/1280
work=Path('../../cinema'); D=Path('../dist'); out=D/'film'
shots=[s.split('|') for s in Path('shots.txt').read_text('utf8').splitlines()]
T=[int(s[0]) for s in shots]+[310]
pi=np.pi
rng=np.random.default_rng(101)
n=46000
r=rng.gamma(2,.23,n); angle=3.7*np.log(r+.05)+rng.integers(0,3,n)*2*pi/3+rng.normal(0,.28,n)
height=rng.normal(size=n)*(.022+.12*np.exp(-10*r))
xyz=rng.uniform(-1,1,(3,7400)); rad=rng.random(7400)
dust=rng.normal(size=(3,17000))
def smooth(x):
 x=max(0,min(1,x));return x*x*(3-2*x)
@lru_cache(12)
def tex(name):
 if name=='lava':return np.array(Image.open(D/'2k_sun.jpg').resize((2048,1024)))
 a=Image.open(D/('2k_'+name+'.jpg')).convert('RGB').resize((2048,1024))
 if name=='earth_daymap':
  clouds=Image.open(D/'2k_earth_clouds.jpg').convert('L').resize(a.size)
  a=Image.composite(Image.new('RGB',a.size,(255,255,255)),a,clouds.point(lambda v:v*.85))
 return np.array(a)
@lru_cache(4)
def mist(i):
 g=np.random.default_rng(i+2);a=0
 for k in range(1,10):
  p=g.normal(128,36,(2**k,2**(k+1))).clip(0,255).astype('uint8')
  a=a+(np.asarray(Image.fromarray(p).resize((1400,900),3),dtype='f')-128)*.75**k
 return Image.fromarray(np.clip(80+a*1.35,0,255).astype('uint8'))
def gas(im,i,u,colors):
 m=mist(i) if i!=6 else Image.fromarray(np.fromfile(D/'wmap9.bin',dtype='uint8').reshape(512,1024)).resize((1400,900))
 z=int(120*u);m=m.crop((40+z,80+z//2,1320-z,800-z//2)).resize((W,H),2)
 lut=np.array([np.interp(np.arange(256),[0,90,155,225],c) for c in zip(*colors)]).T.astype('uint8')
 im.paste(Image.merge('RGB',[m.point(c.tolist()) for c in lut.T]))
def glow(im,x,y,b,c,power=1):
 if b<1:return
 b=min(b,1800);x=int(x*S);y=int(y*S);b=max(1,int(b*S))
 l=max(0,x-b);t=max(0,y-b);h=min(H,y+b);w=min(W,x+b)
 if h<=t or w<=l:return
 a=np.asarray(im.crop((l,t,w,h)),dtype='f')
 Y,X=np.ogrid[t:h,l:w];q=np.maximum(0,1-np.sqrt(((Y-y)/b)**2+((X-x)/b)**2)).astype('f')
 a+=(q**3*power)[:,:,None]*np.array(c,'f')
 im.paste(Image.fromarray(a.clip(0,255).astype('uint8')),(l,t))
def points(im,x,y,v,c):
 x=x*S;y=y*S;ix=np.floor(x).astype(int);iy=np.floor(y).astype(int)
 k=(ix>=0)&(iy>=0)&(ix<W-1)&(iy<H-1)
 ix=ix[k];iy=iy[k];dx=x[k]-ix;dy=y[k]-iy;v=np.broadcast_to(v,len(k))[k]*S**1.45
 a=np.zeros((H,W),'f')
 for i,j,f in [(0,0,(1-dx)*(1-dy)),(1,0,dx*(1-dy)),(0,1,(1-dx)*dy),(1,1,dx*dy)]:
  np.add.at(a,(iy+j,ix+i),v*f)
 layer=Image.fromarray(a.clip(0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(.52*S))
 from PIL import ImageChops
 im.paste(ImageChops.add(im,Image.merge('RGB',[layer.point(lambda v:v*f/255) for f in c])))
def galaxy(im,u,x,y,b,tilt=.48,warm=False):
 a=angle+u*.32; X=r*np.cos(a);Y=r*np.sin(a);z=1+.21*Y
 xx=X*b/z; yy=(Y*tilt+height)*b/z
 glow(im,x,y,b*1.3,(68,48,48) if warm else (30,50,80))
 points(im,x+xx+.23*yy,y+yy-.23*xx,(48+80*(1-r).clip(0,1))*min(1,b/410),(255,183,109) if warm else (165,202,255))
 glow(im,x,y,b*.48,(255,170,100),1.25);glow(im,x,y,b*.15,(255,243,209),1.5)
def ball(im,name,x,y,b,u,day=.28):
 hot=name in ['sun','lava'];blue=name.startswith('earth')
 if blue or hot:glow(im,x,y,b*(2.65 if hot else 1.48),(255,104,25) if hot else (40,132,255),2.2)
 x*=S;y*=S;b*=S
 l=max(0,int(x-b));t=max(0,int(y-b));h=min(H,int(y+b)+1);w=min(W,int(x+b)+1)
 if w<=l or h<=t:return
 Y,X=np.ogrid[t:h,l:w];X=((X-x)/b).astype('f');Y=((Y-y)/b).astype('f');Z=np.sqrt(np.maximum(0,1-X*X-Y*Y))
 a=((np.arctan2(X,Z)/(2*pi)+.38+.082*u)*2048).astype(int)%2048
 d=np.minimum(1023,((.5+np.arcsin(Y.clip(-1,1))/pi)*1024).astype(int))
 rgb=tex(name)[d,a].astype('f');light=(-X*.83-Y*.45+day*Z).clip(0,1)
 if hot:
  rgb*=((.5+.6*Z)*(1.32 if name=='sun' else .86))[:,:,None]
  if name=='lava':rgb*=np.array([1,.48,.3])
 else:
  rgb*=(.021+light**.72)[:,:,None]
  if blue:
   if name.endswith('nightmap'):rgb=tex(name)[d,a]*1.55
   rgb+=((1-Z)**3*(.15+light))[:,:,None]*np.array([95,178,255])
 bg=np.asarray(im.crop((l,t,w,h))).copy();k=Z>0;bg[k]=rgb[k].clip(0,255);im.paste(Image.fromarray(bg),(l,t))
def lettering(im,s,y,size,col,alpha=1,center=False):
 font=ImageFont.truetype('C:/Windows/Fonts/'+('georgia.ttf' if size>32 else 'segoeuib.ttf'),round(size*S))
 mask=Image.new('L',im.size);draw=ImageDraw.Draw(mask)
 draw.text(((640 if center else 80)*S,y*S),s,font=font,anchor='mm' if center else 'lm',fill=int(alpha*255))
 im.paste(col,(0,0,W,H),mask)
def shot(i,u,t):
 im=Image.new('RGB',(W,H),(2,5,12));x,y,z=xyz
 cool=[(1,3,11),(8,19,36),(54,81,112),(235,183,152)]
 fire=[(39,8,6),(154,51,12),(255,147,46),(255,247,213)]
 if i<2:
  glow(im,640,350,630,(14,24,43),smooth(t/12))
 elif 2<=i<=7:
  gas(im,6 if i==6 else 2,(t-15)/25 if i<5 else u,fire if i<6 else ([(8,19,60),(28,83,146),(248,169,76),(155,29,6)] if i==6 else cool))
  if i!=6:
   scale=1.1+((t-15)%25)*.065
   points(im,640+x*670*scale/(1.4+z*.5),360+y*420*scale/(1.4+z*.5),rad**4*440,(255,230,159))
  if i==7:im=Image.blend(im,Image.new('RGB',im.size,(1,2,6)),u)
 else:
  if i in [8,9,10,14,15,19,20,21,30]:gas(im,i,u,cool if i not in [19,20,21] else [(1,7,12),(2,31,43),(3,66,77),(84,161,141)])
  if i not in [19,20,21,38]:
   dep=1.4+z*.65-u*.17
   points(im,640+x*1200/dep,360+y*740/dep,rad**7*360*(smooth(u) if i==10 else .78),(207,225,255))
  if i in [8,9,10,13,17,30]:
   a,b,c=dust;f=[0]*41;f[8]=320-245*u;f[9]=75-55*u;f[10]=100+200*u;f[13]=22+340*u;f[17]=165+80*u;f[30]=85+210*u
   k=f[i]/np.sqrt(a*a+b*b+c*c+.001)
   points(im,720+k*a,320+k*b*(.25 if i==17 else .83),75,(255,167,90) if i!=30 else (93,201,255))
   if i==17:ball(im,'lava',720,320,145,u);ball(im,'moon',850+135*u,270-u*65,38,u)
   else:
    glow(im,720,320,600 if i!=8 else u*260,(184,207,255),1+7*np.exp(-((t-73)/1.6)**2)+5*np.exp(-((t-103)/1.5)**2))
    glow(im,720,320,90,(255,252,239),3)
  if i in [11,26,35,36,37]:
   a,b,c=dust;k={11:1+u*.45,26:2-u,35:1+u*3,36:1.5-u*1.3,37:.2+u*1.5}[i]
   for j in range(2):
    p=a*2+j*4;X=np.sin(1.3*p)+.049*b;Y=np.cos(p*1.65)+.06*c
    points(im,640+X*k*520,350+Y*k*300,135,(125,183,255) if i!=36 else (255,152,79))
  if i in [12,14,15,25,28,31,34]:
   if i in [12,28,31]:galaxy(im,u,330+130*u,260,270,.56)
   galaxy(im,u,780,320,{12:360,14:490+530*u,15:580,25:1250-1040*u,28:425,31:310-215*u,34:230-210*u}[i],.22 if i==15 else .54,i==15)
  if i==16:
   ball(im,'sun',640,320,48,u)
   for j,name in enumerate(['mercury','venus_atmosphere','earth_daymap','mars','jupiter','saturn','uranus','neptune']):
    a=j*2.37+u*.65/[.24,.62,1,1.88,11.86,29.45,84,165][j];b=100+63*j
    ball(im,name,640+b*np.cos(a),320+b*.5*np.sin(a),[6,11,12,8,32,27,18,17][j],u)
  if i in [18,22,23,24,27,29,32,39,40]:
   name={18:'lava',23:'earth_nightmap',24:'mars',29:'sun',32:'lava'}.get(i,'earth_daymap')
   ball(im,name,825 if i<39 else 940,355 if i<39 else 342,(310-60*u if i<39 else 155+(t-297)*4),u if i<39 else (t-297)/13,-.13)
   if i==22:glow(im,460+225*u,55+210*u,60+155*u,(255,173,88),5)
   if i==27:glow(im,380,100,700,(255,183,90),1+u*3)
  if i in [19,20,21]:
   for j in range(39):
    a=(x[j]*650+640+u*60)*S;b=(y[j]*390+360-u*65)*S;d=(4+rad[j]**3*49)*S
    dr=ImageDraw.Draw(im,'RGBA');dr.ellipse((a-d,b-d,a+d,b+d),fill=(45,161,142,43),outline=(156,255,227,138),width=max(1,int(S*2)))
    dr.ellipse((a-d*.4,b-d*.3,a+d*.1,b+d*.24),fill=(190,237,155,120))
  if i==33:
   galaxy(im,u,720,330,430,.11,True);dr=ImageDraw.Draw(im);dr.ellipse(tuple(round(k*S) for k in (623,233,817,427)),fill='black',outline='#ffbc73',width=round(3*S))
  if i==38:glow(im,930,310,40*smooth((u-.67)*3),(181,224,255),2)
 if i>=2 and i<38:
  shade=Image.new('L',(1,H));shade.putdata([int(223*smooth((j/H-.52)*2.3)) for j in range(H)])
  im.paste((1,4,12),(0,0,W,H),shade.resize((W,H)))
  lettering(im,shots[i][2].upper(),510,19,(154,221,249))
  lettering(im,shots[i][3],564,45,(249,247,242))
 else:
  s=shots[i][3] if i<39 else ('Billions of galaxies.' if t<299 else 'Countless worlds.' if t<301.5 else 'And here we are.' if t<304 else 'Still searching for answers.' if t<307 else 'C O S M O S')
  if i!=1:lettering(im,s,350,44,(245,247,252),smooth((t-3)/2) if i==0 else 1,i<39)
  if t>=307:lettering(im,'EXPLORE THE UNIVERSE',412,20,(152,222,250))
 return im
def frame(f):
 t=f/24;i=np.searchsorted(T,t,side='right')-1
 def draw(j):return shot(j,max(0,min(1,(t-T[j])/(T[j+1]-T[j]))),t)
 im=draw(i)
 if i and t<T[i]+1.2:im=Image.blend(draw(i-1),im,smooth((t-T[i])/1.2))
 if t<3 or 289<t<294:im=Image.blend(Image.new('RGB',im.size),im,smooth(t/3 if t<3 else (290-t) if t<291 else t-293))
 return im
def chunk(j):
 p=sp.Popen([F,'-loglevel','error','-y','-f','rawvideo','-s',f'{W}x{H}','-pix_fmt','rgb24','-r','24','-i','-','-pix_fmt','yuv420p','-c:v','libx264','-threads','2','-preset','veryfast','-crf','19','-g','24',str(work/f'{W}-{j:02}.mp4')],stdin=sp.PIPE)
 for f in range(T[j]*24,T[j+1]*24):p.stdin.write(frame(f).tobytes())
 p.stdin.close();assert p.wait()==0
 return j
if __name__=='__main__':
 if 'sample' in sys.argv:
  for j in range(len(shots)):frame((T[j]+4)*24).resize((640,360)).save(out/f'{j}.webp',quality=86)
 else:
  with mp.Pool(5) as pool:
   for j in pool.imap_unordered(chunk,range(len(shots))):print(j,flush=True)
