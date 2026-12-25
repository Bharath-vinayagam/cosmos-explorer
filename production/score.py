from render import *
from scipy.io import wavfile
from scipy.signal import resample_poly
fs=24000
music=np.zeros((310*fs,2),'f')
voices=np.zeros(310*fs,'f')
def tone(t,d,f,level,pan=.5,bell=False):
 x=np.arange(round(d*fs),dtype='f')/fs
 if bell: env=(1-np.exp(-40*x))*np.exp(-.82*x)*np.minimum(1,(d-x)*3)
 else:env=np.sin(pi*x/d)**2
 for ch,p in enumerate([1-pan,pan]):
  w=2*pi*f*(x*(1+.0016*ch)+.00028*np.sin(x*3.3))
  v=np.sin(w)+.28*np.sin(w*2.002)+.17*np.sin(w*3.005)+.06*np.sin(w*5.01)
  music[round(t*fs):round(t*fs)+len(x),ch]+=v*level*env*np.sqrt(p)
def hz(m):return 440*2**((m-69)/12)
for i in range(47):
 t=4+i*6
 notes=[[38,45,53,64],[34,41,53,60],[41,48,57,64],[36,43,52,62],[31,43,50,58],[33,40,55,60]][[0,0,1,2,3,4,1,5][i%8]]
 if 110<t<205:notes=[n+5 for n in notes]
 for j,m in enumerate(notes):
  tone(t+j*.37,10,hz(m),.048 if j==0 else .024,.25+.17*j)
  if 54<t<245:tone(t+.4+j*1.34,5,hz(m+24),.037,.8-.18*j,True)
 if 70<t<202:
  for j in range(4):tone(t+j*1.5,2,hz(notes[j%2]+12),.026,.45,True)
for t in (15,73,103,135,169,220,282):
 tone(t-3,8,36.7,.099);tone(t-2,6,55,.052)
tone(296,10,146.83,.032);tone(300,9,220,.033);tone(302,7,587.33,.027,.5,True)
music[289*fs:295*fs]=0
wavfile.write(work/'score.wav',fs,(music*32767).astype('int16'))
for i,(a,b) in enumerate(zip([7,40,85,140,175,205,260],[40,85,140,175,205,260,290])):
 rate,v=wavfile.read(work/f'v{i}.wav')
 v=v.astype('f');v=v.mean(1) if v.ndim==2 else v
 v=resample_poly(v,fs,rate)[:(b-a)*fs]
 if i==0:v[:int(fs*2.17)]=0
 v[:1200]*=np.linspace(0,1,1200);v[-1200:]*=np.linspace(1,0,1200)
 v*=.092/np.maximum(.001,np.mean(v*v)**.5)
 voices[a*fs:a*fs+len(v)]=v
 print(i,rate,len(v)/fs,float(np.max(abs(v))))
wavfile.write(work/'voice.wav',fs,(voices.clip(-1,1)*32767).astype('int16'))
from scipy.ndimage import uniform_filter1d
duck=1-.58*np.clip(uniform_filter1d(abs(voices),fs)/.025,0,1)
mix=np.tanh(1.35*(voices[:,None]+music*duck[:,None]))
wavfile.write(work/'mix.wav',fs,(mix*31500).astype('int16'))
