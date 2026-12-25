from render import *
import re
def verify_video(path,count):
 result=sp.run([F,'-hide_banner','-i',path,'-map','0:v','-c','copy','-f','null','-'],capture_output=True,text=True,check=True)
 frames=int(re.findall(r'frame=\s*(\d+)',result.stderr)[-1])
 if frames!=count:raise RuntimeError(f'{path} has {frames} frames, expected {count}')
for j in range(len(shots)):
 verify_video(work/f'{W}-{j:02}.mp4',24*(T[j+1]-T[j]))
def ff(*args):
 sp.run([F,'-y','-loglevel','error',*map(str,args)],check=True)
playlist=work/'list.txt'
playlist.write_text(''.join(f"file '{W}-{i:02}.mp4'\n" for i in range(len(shots))))
master=work/f'COSMOS-{H}p.mp4'
ff('-f','concat','-safe',0,'-i',playlist,'-i',work/'mix.wav','-c:v','copy','-c:a','aac','-b:a','160k','-movflags','faststart',master)
if W!=1280:exit()
web=out/'cosmos.mp4'
if master.stat().st_size>88000000:
 ff('-i',master,'-c:v','libx264','-threads',6,'-preset','veryfast','-crf',22,'-maxrate','2050k','-bufsize','4100k','-g',24,'-c:a','copy','-movflags','faststart',web)
else:
 import shutil
 shutil.copy(master,web)
cuts=[(0,6),(16,5),(71,5),(94,5),(118,5),(177,5),(305,5)]
cmd=[];filters=''
for j,(t,d) in enumerate(cuts):
 cmd+=['-ss',t,'-t',d,'-i',master];filters+=f'[{j}:v]fade=in:d=0.38,fade=out:st={d-.38}:d=0.38[v{j}];'
filters+=''.join(f'[v{j}]' for j in range(len(cuts)))+'concat=n=7:v=1:a=0[v]'
ff(*cmd,'-ss',66,'-t',36,'-i',work/'score.wav','-filter_complex',filters,'-map','[v]','-map','7:a','-af','afade=in:d=3,afade=out:st=32:d=4','-c:v','libx264','-preset','veryfast','-crf',21,'-c:a','aac','-movflags','faststart',out/'intro.mp4')
verify_video(web,7440)
verify_video(out/'intro.mp4',864)
print('web ready',web.stat().st_size,flush=True)
ff('-i',master,'-vf','scale=1920:1080:flags=lanczos','-c:v','libx264','-preset','veryfast','-threads',6,'-crf',19,'-c:a','copy','-movflags','faststart',work/'COSMOS-1080p-upscaled.mp4')
ff('-i',web,'-c:v','libvpx-vp9','-deadline','realtime','-cpu-used',6,'-row-mt',1,'-threads',6,'-b:v','1700k','-c:a','libopus',work/'COSMOS.webm')
