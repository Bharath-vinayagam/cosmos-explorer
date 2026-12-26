"""Native 3840 x 2160. Run from production with the compiled deep.dll."""
from pathlib import Path
import sys,os,ctypes as C,subprocess as sp,time,math
import numpy as np
from PIL import Image,ImageFont,ImageDraw,ImageFilter,ImageChops
from scipy.ndimage import gaussian_filter
sys.path.insert(0,'../../journey-qa/encoder')
import imageio_ffmpeg
ff=imageio_ffmpeg.get_ffmpeg_exe()
root=Path('../../cinema'); dest=Path(os.getenv('COSMOS_CUT',root/'cut'));dest.mkdir(exist_ok=True)
D=Path('../dist')
shots=[s.split('|') for s in Path('shots.txt').read_text('utf8').splitlines()]
T=[int(s[0]) for s in shots]+[310]
W,H=3840,2160
lib=C.CDLL(str((root/'motion9.dll').resolve()))
def addr(a):return C.c_void_p(a.ctypes.data)
F=C.c_float
def ease(u):return np.clip(u,0,1)**2*(3-2*np.clip(u,0,1))
def encode(path):
 return sp.Popen([ff,'-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','3840x2160','-r','24','-i','-','-vf','format=nv12','-c:v','h264_qsv','-preset','veryfast','-global_quality','20','-g','48','-bf','0','-profile:v','high','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',path],stdin=sp.PIPE)
def test():
 p=encode(dest/'test.mp4');a=np.zeros((H,W,3),'uint8');start=time.time()
 for j in range(48):
  a[:,j*16:j*16+14]=255
  p.stdin.write(a)
 p.stdin.close();assert p.wait()==0;print('fps',48/(time.time()-start))
if __name__=='__main__' and 'test' in sys.argv:test();exit()

def noise(w,h,seed,base=5,octaves=10,fall=.68):
 g=np.random.default_rng(seed);a=np.zeros((h,w),'f')
 for k in range(octaves):
  s=base*2**k
  p=g.standard_normal((s,max(2,round(s*w/h))),dtype='f')
  a+=np.asarray(Image.fromarray(p).resize((w,h),Image.Resampling.BICUBIC))*fall**k
 return a
def tint(n,colors):
 p=Image.fromarray(np.clip(n*41+122,0,255).astype('uint8'))
 return Image.merge('RGB',[p.point(np.interp(np.arange(256),np.linspace(0,255,len(c)),c).astype('uint8').tolist()) for c in zip(*colors)])
def glow(im,x,y,r,c,power=4):
 x,y,r=map(int,(x,y,r));l=max(0,x-r);b=max(0,y-r);w=min(im.width,x+r);h=min(im.height,y+r)
 if w<=l or h<=b:return
 Y,X=np.ogrid[b:h,l:w]
 a=np.clip(1-np.sqrt(((Y-y)/r)**2+((X-x)/r)**2),0,1).astype('f')**power
 patch=np.array(im.crop((l,b,w,h)),dtype='f')
 for j,k in enumerate(c):patch[:,:,j]+=k*a
 im.paste(Image.fromarray(patch.clip(0,255).astype('uint8')),(l,b))
def dust(im,n,rng,sea=False):
 p=ImageDraw.Draw(im,'RGBA')
 for j in range(n):
  x,y=rng.integers(im.size);s=rng.power(.32)
  a=int(22+200*s);r=.45+s*s*1.7
  c=(183,211,255) if rng.random()<.72 else (255,209,168)
  if sea:c=(163,230,214);a//=3
  p.ellipse((x-r,y-r,x+r,y+r),fill=(*c,a))
  if j%340==0:glow(im,x,y,50,c,6)
def space(i):
 rng=np.random.default_rng(i)
 w,h=4272,2400
 bg=Image.new('RGB',(w,h),(1,3,9))
 if i in [0,1]:
  glow(bg,2110,1190,1960,(13,32,54) if not i else (68,38,27),2)
  return bg
 if i==38:return bg
 hot=[(29,4,7),(90,21,9),(183,57,12),(251,131,42),(255,202,112),(255,244,221)]
 cold=[(1,2,7),(2,4,11),(6,12,24),(19,33,51),(82,96,119),(243,192,140)]
 if i in (2,3,4,5,7,8,9,10,13,14,15,30):
  v=noise(w,h,i//2+3);detail=noise(w,h,i,17,8,.74)
  v=(v+.33*detail+.42*np.abs(detail))*1.04-.4
  palettes={3:[(17,3,20),(84,16,22),(185,44,27),(244,94,38),(255,191,81),(255,238,179)],
   4:[(3,3,12),(12,9,22),(46,19,21),(111,46,23),(225,117,60),(255,244,186)],
   5:[(44,10,5),(139,56,17),(225,145,65),(251,193,110),(255,225,167),(255,254,227)]}
  bg=tint(v,palettes.get(i,hot if i<6 else cold))
  if i==7:bg=bg.point(lambda n:n*.19)
  if i in (8,10,13,30):
   neb=Image.open(D/('nebula-orion.jpg' if i==8 else 'nebula-tarantula.png' if i==10 else 'crab_optical.jpg')).convert('RGB')
   s=min(neb.width/w,neb.height/h)
   neb=neb.crop((0,0,int(s*w),int(s*h))).resize((w,h),1)
   bg=Image.blend(bg,neb,.44 if i!=13 else .74)
  if i<=5:
   # Density differences are amplified. No preferred centre of expansion.
   palettes=[[(9,11,39),(56,56,114),(153,114,165),(244,182,126),(255,245,216)],
             [(18,19,63),(44,67,115),(127,116,162),(245,181,145),(252,240,192)],
             [(9,12,26),(26,39,71),(87,91,129),(182,136,125),(241,215,171)],
             [(32,13,22),(113,51,29),(191,110,54),(245,187,105),(255,245,205)]]
   # False colour density field with unresolved scattering and fine wave fronts.
   # Preserve small-scale detail before H.264 compression.
   soft=gaussian_filter(v,3.2)
   ridge=np.exp(-np.abs(soft+.19*detail)*4.3)
   acoustic=np.cos(soft*6.7+.36*detail)**8
   detailField=.66*v+.16*detail+.8*ridge+.37*acoustic-.33
   # Different visual scales for pressure waves, expansion, nuclear
   # clustering and decoupling. Colours represent density, not starlight.
   if i==2:detailField=.66*v+.68*acoustic+.26*detail
   if i==3:detailField=.82*v+.39*detail+.21*ridge
   if i==4:detailField=.53*v+.9*ridge+.56*acoustic-.64
   if i==5:detailField=.51*v+.17*detail+.21*ridge
   bg=tint(detailField,palettes[i-2]).filter(ImageFilter.GaussianBlur(1.15))
  if i==8:bg=bg.point(lambda v:v*.29)
 elif i==6:
  data=np.fromfile(D/'wmap9.bin',dtype='uint8').reshape(512,1024)
  bg=tint((data.astype('f')-128)/33,[(2,9,31),(19,70,137),(95,170,201),(254,216,146),(203,55,17)]).resize((w,h),3)
 if i>7:dust(bg,9700,rng)
 return bg
def caption(i):
 a=Image.new('RGBA',(W,640));p=ImageDraw.Draw(a)
 def title(text,x,y,size,c,center=False,face='georgia'):
  f=ImageFont.truetype('C:/Windows/Fonts/'+face+'.ttf',size)
  p.text((x,y),text,fill=c,font=f,anchor='mm' if center else 'lm',stroke_width=1,stroke_fill=(0,0,0,80))
 if 2<=i<=37:
  for y in range(640):p.line((0,y,W,y),fill=(1,4,10,int(211*ease(y/490))))
  title(shots[i][2].upper(),216,213,50,'#aae6ff',False,'segoeuib')
  title(shots[i][3],211,367,122,'#faf6ee')
 elif i==0:title(shots[0][3],1920,310,126,'#f9f5ec',True)
 return a
class Scene:
 def __init__(self,i):
  self.i=i;self.layers=[];self.planets=[];self.clouds=[]
  g=np.random.default_rng(i+55);self.g=g
  self.bg=space(i)
  if i!=6 and i<38:
   n=9200 if i>7 else 14600 if i<2 else 34000
   pos=g.uniform([-3350,-1800,-1900],[3350,1800,2300],(n,3))
   self.field(pos,g.random(n)**6*1.9,[188,216,255] if i>7 else [255,235,148],5 if i<6 else 0)
  if i in (8,9,10,13,30):
   n=79000
   vec=g.normal(size=(n,3));v=vec/np.linalg.norm(vec,axis=1)[:,None];d=g.random(n)
   v*=((d**1.9)*1350+80+170*np.sin(v[:,0]*5)**4)[:,None]
   self.field(v,d**3*1.8,(255,205,128) if i<8 else (179,216,255),3 if i==8 else 2)
   if i not in (8,9):
    glow(self.bg,2136,1190,1380,(218,285,393),4)
    glow(self.bg,2136,1190,395,(545,476,371))
  if i==1:
   for j in range(48):
    x,y=g.integers([100,100],[4120,2250]);glow(self.bg,x,y,g.integers(40,340),(77,56,49),4)
  if 2<=i<=5:
   # Stratified knots along the high density ridges. Particle depth supplies parallax.
   z=g.uniform(-1400,1450,275000)
   x,y=g.integers([0,0],[4272,2400],(len(z),2)).T
   l=np.asarray(self.bg)[y,x,1]/255
   self.field(np.stack([(x-2136)*(1+z/4500),(y-1200)*(1+z/4500),z],1),g.random(len(z))**3*l*l*3.5,(247,217,161),5)
  if i==4:
   for j in range(89):
    x,y=g.integers([130,105],[4110,2240]);r=g.integers(14,62)
    for k in range(4):
     glow(self.bg,x+g.normal()*r*.27,y+g.normal()*r*.27,r,(330,163,64) if k%2 else (137,206,255),3)
  if i==9:
   from worlds import ball
   ball(self,'sun',1920,1030,255,dr=206,rot=.086)
  if i>=11:
   import worlds
   worlds.scene(self)
  self.bg=np.ascontiguousarray(self.bg)
  self.cap=np.asarray(caption(i))
 def field(self,xyz,size,c,mode):
  p=np.zeros((len(xyz),8),'f');p[:,:3]=xyz;p[:,3]=size;p[:,4:7]=c
  self.clouds.append((p,mode))
 def add(self,img,x,y,dx,dy,kind=0,opacity=1):
  self.layers.append((np.ascontiguousarray(img.convert('RGBA')),x,y,dx,dy,kind,opacity))
 def draw(self,a,u,t):
  i=self.i
  if 2<=i<=5:lib.expand(addr(a),addr(self.bg),self.bg.shape[1],F(u),i)
  else:lib.plate(addr(a),addr(self.bg),self.bg.shape[1],int(102+216*u),int(75+86*u))
  for p,m in self.clouds:lib.points(addr(a),addr(p),len(p),F(u),m)
  for img,x,y,dx,dy,kind,op in ([] if i in (23,24) else self.layers):
   alpha=op(u) if callable(op) else op
   lib.layer(addr(a),addr(img),img.shape[1],img.shape[0],round(x+dx*u),round(y+dy*u),F(u+(x%179)/115 if kind in (1,2,3,4) else u),kind,F(alpha))
  for img,x,y,b,dx,dy,dr,rot,phase,kind in self.planets:
   if i==17 and kind==0:
    if .43<=u<.71:continue
    if u<.43:
     x,y,dx,dy=3650,290,-3180,1225
     b*=1-.98*ease((u-.34)/.09)
    else:
     x,y,dx,dy=2260,1380,380,-485
     b,dr=124*ease((u-.71)/.29),0
     if b<2:continue
   lib.globe(addr(a),addr(img),img.shape[1],img.shape[0],F(x+dx*u),F(y+dy*u),F(b+dr*u),F(.38+rot*u),F(phase),kind)
  if i in (16,17,22,23,24):
   import worlds
   worlds.after(self,a,u)
  if i==0:
   alpha=ease((t-.5)/1.2) if not i else 1
   lib.layer(addr(a),addr(self.cap),W,640,0,755 if not i else 1520,F(0),0,F(alpha))
import archive
def run(i,sample=False):
 start=time.time();path=dest/f'shot{i:02}.mp4';s=Scene(i);a=np.empty((H,W,3),'uint8')
 count=(T[i+1]-T[i])*24
 if not sample:
  p=encode(path)
  if i:
   last=dest/f'end{i-1:02}.npy'
   if last.exists():prev=np.load(last)
   else:
    raw=sp.check_output([ff,'-loglevel','error','-sseof','-0.06','-i',dest/f'shot{i-1:02}.mp4','-frames:v','1','-pix_fmt','rgb24','-f','rawvideo','-'])
    prev=np.frombuffer(raw,'uint8').reshape(H,W,3)
  black=np.zeros_like(a)
 for j in ([count//2] if sample else range(count)):
  u=j/(count-1);t=T[i]+j/24
  motion=.63*u+.37*ease(u)
  if i==28:archive.expose(a,i,motion)
  else:s.draw(a,motion,t)
  if 65<=t<69 or 72<=t<77:
   still=np.empty_like(a)
   archive.expose(still,i,motion)
   lib.mix(addr(a),addr(still),int(256*(1-ease((t-(65 if i==8 else 72))/.58))))
  if not sample:
   if j<21 and i:lib.mix(addr(a),addr(prev),int(ease(j/21)*256))
   if 182<=t<185:archive.expose(a,i,motion)
   if t<1 or 289<t<294:lib.mix(addr(a),addr(black),int(256*ease(t if t<1 else 290-t if t<291 else t-293)))
   p.stdin.write(a)
  if j==(count*3//4 if i==38 and not sample else count//2):Image.fromarray(a).resize((960,540),1).save(dest/f'{i}.webp',quality=90)
 if not sample:
  p.stdin.close();assert p.wait()==0;np.save(dest/f'end{i:02}',a)
 print(i,round(time.time()-start,1),flush=True)
if __name__=='__main__':
 for i in range(int(sys.argv[1]),int(sys.argv[2])):run(i,'sample' in sys.argv)
