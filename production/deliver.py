"""Validate native frames and package the film for delivery. Run in production/."""
from pathlib import Path
import sys,subprocess as sp,re,shutil
sys.path.insert(0,'../../journey-qa/encoder')
import imageio_ffmpeg
ff=imageio_ffmpeg.get_ffmpeg_exe()
import os
src=Path(os.getenv('COSMOS_CUT','../../cinema/cut'))
out=Path('../dist/film')
t=[int(l.split('|')[0]) for l in Path('shots.txt').read_text('utf8').splitlines()]+[310]
def run(*args):sp.run([ff,'-loglevel','error','-y',*map(str,args)],check=True)
def check(p,expected,dim='3840x2160'):
 r=sp.run([ff,'-hide_banner','-i',p,'-map','0:v','-c','copy','-f','null','-'],capture_output=True,text=True,check=True)
 count=int(re.findall(r'frame=\s*(\d+)',r.stderr)[-1])
 assert count==expected and dim in r.stderr and '24 fps' in r.stderr,(p,count,r.stderr[-250:])
def playlist(name,parts,audio,seconds,offset=0):
 f=src/(name+'.txt')
 f.write_text(''.join(f"file 'shot{i:02}.mp4'\n"+(f'inpoint 0\noutpoint {d}\nduration {d}\n' if d else '') for i,d in parts))
 dest=src/(name+'.mp4')
 run('-f','concat','-safe',0,'-i',f,'-ss',offset,'-i',src/audio,'-t',seconds,'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-ar',48000,'-b:a','160k','-af',f'afade=out:st={seconds-1}:d=1','-movflags','faststart',dest)
 check(dest,seconds*24)
 print(dest,dest.stat().st_size,flush=True)
 return dest
def trailer():
 # Each edit starts beyond the incoming transition. Frame-accurate trims
 # are rendered before joining, so there is no preceding GOP at a cut.
 chunks=[]
 for i,start,duration in (map(int,l.split()) for l in Path('trailer.txt').read_text().splitlines()):
  part=src/f'clip{i}-{start}.mp4'
  run('-ss',start,'-i',src/f'shot{i:02}.mp4','-frames:v',duration*24,
      '-vf','format=nv12','-c:v','h264_qsv','-preset','veryfast','-global_quality',19,'-bf',0,'-g',48,part)
  check(part,duration*24)
  chunks.append(f"file '{part.name}'")
 f=src/'trailer-list.txt'
 f.write_text(chr(10).join(chunks))
 master=src/'intro-native.mp4'
 run('-f','concat','-safe',0,'-i',f,'-i',src/'trailer.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-ar',48000,'-b:a','160k','-movflags','faststart',master)
 check(master,864)
 return master

def deliver(inp,preview):
 folder=out/('teaser' if preview else 'uhd')
 folder.mkdir(exist_ok=True)
 lines=['#EXTM3U','#EXT-X-VERSION:7','#EXT-X-INDEPENDENT-SEGMENTS']
 for level,width,rate in [('lite',854,700),('hd',1280,1650),('full',1920,3800),('uhd',3840,10800)]:
  height=width*9//16
  dest=(out/('intro.mp4' if preview else 'cosmos.mp4') if level=='hd' else
        out/'intro-4k.mp4' if preview and level=='uhd' else src/'stream.mp4')
  args=['-hwaccel','qsv','-hwaccel_output_format','qsv','-i',inp]
  if width<3840:args+=['-vf',f'scale_qsv=w={width}:h={height}']
  if not preview and level=='uhd':dest=inp
  else:run(*args,'-c:v','h264_qsv','-preset','veryfast','-profile:v','high','-b:v',f'{rate}k',
      '-maxrate',f'{int(rate*1.35)}k','-bufsize',f'{rate*2}k','-g',48,'-bf',0,'-flags','+cgop',
      '-c:a','copy','-movflags','faststart',dest)
  count=864 if preview else 7440
  dim=f'{width}x{height}'
  check(dest,count,dim)
  stem='part' if not preview and level=='uhd' else level
  init='init' if stem=='part' else level
  run('-i',dest,'-c','copy','-f','hls','-hls_segment_type','fmp4','-hls_fmp4_init_filename',init+'.mp4',
      '-hls_time',2,'-hls_list_size',0,'-hls_playlist_type','vod','-hls_flags','independent_segments',
      '-hls_segment_filename',folder/(stem+'%03d.m4s'),folder/(level+'.m3u8'))
  if Path(init+'.mp4').exists():Path(init+'.mp4').replace(folder/(init+'.mp4'))
  check(folder/(level+'.m3u8'),count,dim)
  durations=re.findall(r'#EXTINF:([0-9.]+)',(folder/(level+'.m3u8')).read_text())
  if level=='lite':reference=durations
  assert durations==reference,(level,durations)
  lines.extend([f'#EXT-X-STREAM-INF:BANDWIDTH={rate*1350+190000},AVERAGE-BANDWIDTH={rate*1000+160000},RESOLUTION={dim},FRAME-RATE=24.000',level+'.m3u8'])
  print(folder,level,dest.stat().st_size,flush=True)
 if not preview:shutil.copy(folder/'uhd.m3u8',folder/'film.m3u8')
 (folder/'auto.m3u8').write_text(chr(10).join(lines)+chr(10))

if __name__=='__main__':
 if 'teaser' in sys.argv:deliver(trailer(),True)
 if 'feature' in sys.argv:
  for i in range(41):
   check(src/f'shot{i:02}.mp4',24*(t[i+1]-t[i]))
   shutil.copy(src/f'{i}.webp',out)
  master=src/'Here-We-Are-4K.mp4'
  listing=src/'feature-list.txt'
  listing.write_text(chr(10).join(f"file 'shot{i:02}.mp4'" for i in range(41)))
  run('-hwaccel','qsv','-hwaccel_output_format','qsv','-f','concat','-safe',0,'-i',listing,'-i',src/'feature.wav',
      '-map','0:v','-map','1:a','-c:v','h264_qsv','-preset','veryfast','-profile:v','high','-b:v','10800k','-maxrate','14580k',
      '-bufsize','21600k','-g',48,'-bf',0,'-flags','+cgop','-c:a','aac','-ar',48000,'-b:a','160k','-movflags','faststart',master)
  check(master,7440)
  deliver(master,False)
