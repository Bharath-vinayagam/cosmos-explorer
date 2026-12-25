"""Validate native frames and package the film for delivery. Run in production/."""
from pathlib import Path
import sys,subprocess as sp,re,shutil
sys.path.insert(0,'../../journey-qa/encoder')
import imageio_ffmpeg
ff=imageio_ffmpeg.get_ffmpeg_exe()
src=Path('../../cinema/native')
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
 run('-f','concat','-safe',0,'-i',f,'-ss',offset,'-i',src.parent/audio,'-t',seconds,'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-ar',48000,'-b:a','160k','-af',f'afade=out:st={seconds-1}:d=1','-movflags','faststart',dest)
 check(dest,seconds*24)
 print(dest,dest.stat().st_size,flush=True)
 return dest
def encode(inp,dest,rate,mobile=False):
 args=['-hwaccel','qsv','-hwaccel_output_format','qsv','-i',inp]
 if mobile:args+=['-vf','scale_qsv=w=1280:h=720']
 args+=['-c:v','h264_qsv','-preset','medium','-profile:v','high','-b:v',rate+'k','-maxrate',str(int(int(rate)*1.4))+'k','-bufsize',str(int(rate)*2)+'k','-g','48','-bf','0','-c:a','copy','-movflags','faststart']
 run(*args,dest)
 check(dest,864 if 'intro' in dest.name else 7440,'1280x720' if mobile else '3840x2160')
 print(dest,dest.stat().st_size,flush=True)
if __name__=='__main__':
 for i in range(41):
  check(src/f'shot{i:02}.mp4',24*(t[i+1]-t[i]))
  shutil.copy(src/f'{i}.webp',out)
 print('All 41 shots verified',flush=True)
 trailer=playlist('intro-native',[(0,6),(9,5),(12,5),(19,5),(21,5),(33,4),(40,6)],'score.wav',36,66)
 encode(trailer,out/'intro-4k.mp4','9500')
 encode(trailer,out/'intro.mp4','1770',True)
 master=playlist('Here-We-Are-4K',[(j,None) for j in range(41)],'mix.wav',310)
 encode(master,out/'cosmos.mp4','1700',True)
 encode(master,src/'web4k.mp4','9550')
 folder=out/'uhd';folder.mkdir(exist_ok=True)
 run('-i',src/'web4k.mp4','-c','copy','-f','hls','-hls_segment_type','fmp4','-hls_time','4','-hls_list_size','0','-hls_playlist_type','vod','-hls_flags','independent_segments','-hls_segment_filename',folder/'part%03d.m4s',folder/'film.m3u8')
 if not (folder/'init.mp4').exists() and Path('init.mp4').is_file():
  shutil.move('init.mp4',folder/'init.mp4')
 check(folder/'film.m3u8',7440)
 print('HLS complete',flush=True)
