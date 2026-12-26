"""Compose original trailer cues and layer spatial accents onto the film."""
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt

work=Path('../../cinema')
import os
dest=Path(os.getenv('COSMOS_CUT',work/'cut'))
fs=24000
g=np.random.default_rng(204)

def add(at,duration,amp,freq=55,kind='chord',pan=0):
 start=round(at*fs)
 block=mix[start:start+round(duration*fs)]
 t=np.arange(len(block))/fs
 u=t/duration
 e=np.sin(np.pi*u)
 if kind=='hit':
  v=np.sin(2*np.pi*(freq*t-6*np.exp(-t*14)))+0.25*np.sin(t*freq*4*np.pi)
  v*=np.minimum(1,t*65)*np.exp(-u*6)
 elif kind=='air':
  v=sosfilt(butter(3,[120,freq],fs=fs,btype='bandpass',output='sos'),g.normal(size=len(t)))
  v*=e**3*2
 else:
  v=sum(np.sin(t*2*np.pi*(freq*k+offset)) for k,offset in [(1,0),(1,.45),(1.5,-.22),(2,.15)])/4
  v*=e**1.6
 for c in range(2):
  block[:,c]+=amp*v*(1+(2*c-1)*pan*(u*2-1))

mix=np.zeros((36*fs,2))
for i,n in enumerate([55,41.203,65.406,49,55,41.203,65.406,73.416]):
 add(i*4,5,.21,n)
 add(i*4,4.5,.13,n*4,'chord',.63)
 if i>=2:add(i*4,4,.09,n*6,'chord',-.72)
for t in [0,6,14,25,33]:
 add(t,2.7,.24,44,'hit')
 if t:add(t-1.3,2.35,.037,1800,'air',.92)
for t in np.arange(14,20,.75):
 add(t,.53,.085+(t-14)*.006,82,'hit',.42)
add(24,6,.043,2900,'air',-.83)
# A three-note phrase, an Apollo pause, then a final resolution.
for t in (1,8,15,26,31):
 for k,f in enumerate((220,329.63,293.66)):
  add(t+k*.81,3.3,.124,f,'chord',(-1)**k*.43)
mix[20*fs:24*fs]*=(1-.85*np.sin(np.linspace(0,np.pi,4*fs))**2)[:,None]
add(32,4,.19,110)
add(32,4,.17,220)
wavfile.write(dest/'trailer.wav',fs,(np.tanh(mix*1.42)*31800).astype('int16'))

mix=wavfile.read(work/'mix.wav')[1].astype(float)/32768
for t in [1,15,47,70,102,135.8,170.8,251,275,282]:
 add(t,4,.14,43,'hit')
 add(t,7,.073,55 if t<240 else 41.203)
 if t>1:add(t-2.6,4.7,.023,1350,'air',.91)
for t in [146,153,161,164,177,183,212,249,281]:
 add(t,4,.031,2600,'air',-.85)
for t,f in [(67,110),(99,82.41),(156,164.81),(173,110),(181,146.83),(244,55),(293,110),(297,164.81)]:
 add(t,9,.068,f,'chord',.75)
# Thin the score around first steps, then return with a wider, higher motif.
from scipy.ndimage import uniform_filter1d
speech=wavfile.read(work/'voice.wav')[1].astype('f')/32768
original=mix.copy()
for time,root,intervals in [
 (59,73.42,[1,1.5,2,2.5]),(99,65.406,[1,1.5,1.875,2.24]),
 (143,82.41,[1,1.25,1.5,2]),(176,98,[1,1.5,2,3]),
 (191,65.406,[1,1.5,2,2.5]),(247,49,[1,1.06,1.5]),
 (286,55,[1,1.5,2]),(295,73.42,[1,1.5,2.5,3])]:
 for k,ratio in enumerate(intervals):
  add(time+1.35*k,8,.07,root*ratio,'chord',(-1)**k*.8)
for t in [148,150,151.5,155,159,162,165]:
 add(t,.58,.033,248+(t-148)*12,'chord',.7)
duck=1-.67*np.clip(uniform_filter1d(abs(speech),fs//2)/.036,0,1)
# Restore presence in the speech band and leave room for consonants.
presence=sosfilt(butter(2,[1100,3900],fs=fs,btype='bandpass',output='sos'),speech)
mix=original+(mix-original)*duck[:,None]+.095*presence[:,None]
u=np.arange(len(mix))/fs
space=np.exp(-((u-183.3)/1.37)**4)*.83
mix=mix*(1-space[:,None])+np.tanh(speech[:,None]*1.35)*space[:,None]
wavfile.write(dest/'feature.wav',fs,(np.tanh(mix*1.1)*32000).astype('int16'))
