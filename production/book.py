from render import *
import json
refs=['https://science.nasa.gov/universe/overview/','https://science.nasa.gov/mission/webb/science-overview/science-explainers/what-were-the-first-stars-like/','https://science.nasa.gov/sun/facts/','https://science.nasa.gov/moon/formation/','https://ocean.si.edu/through-time/ancient-seas/the-ocean-throughout-geologic-time','https://coolcosmos.ipac.caltech.edu/ask/237-How-big-is-the-universe','https://science.nasa.gov/missions/hubble/apocalypse-when-hubble-casts-doubt-on-certainty-of-galactic-collision/','https://arxiv.org/abs/astro-ph/9701131','https://science.nasa.gov/missions/hubble/dark-energy-changes-the-universe/','https://arxiv.org/abs/1308.3044']
refs[4]='https://ocean.si.edu/through-time/ancient-seas/ocean-throughout-geologic-time-image-gallery'
start=[0,2,5,8,11,14,18,23,27,31,34,38]
names=['Before the beginning','The Big Bang','First light','The first stars','Galaxies','Our solar system','Earth and life','Humanity','The future Sun','The last stars','Possible futures','Here we are']
visuals=[
'Absolute black / faint blue luminance ripple','Unresolved ripple / darkness without a horizon','Hot plasma filling the frame / all separations growing','Fine density variations / stretched variations with no central point','Particle pairs / surviving nuclei in a cooling haze','Opaque ionized gas / transparent paths through neutral atoms','Last scattering surface / full WMAP temperature field','Cooling radiation / darkness','Diffuse primordial gas / central condensation','Turbulent protostar / white ignition inside the cloud','One luminous source / ionization fronts overlapping','Shadowed filaments / knots of young galaxies','Two early galaxies / tidal tails and inflow to the nucleus','Evolved massive star / expanding metal-rich ejecta','Milky Way arm / dark dust lanes','Rotating grains / thin circumstellar disk','Rocky inner planets / giant planets beyond a sparse belt','Hot debris torus / young Moon above a cooling Earth','Lava plains / steam above the dark crust','Mineral grains under water / microscopic cells','Photosynthetic mats / small oxygen bubbles','Branching marine organisms / coastline with early plants','Chicxulub approach / illuminated atmosphere','Ancient sky / luminous nightside of Earth','Earth orbit / Martian terminator','Orion spur / entire Milky Way','Local Group / network at the horizon','Brightening Sun / ocean glare','Two spiral galaxies / uncertain off-axis passage','Orange photosphere / swelling red giant','Expanding envelope / blue white core','Distant galaxy group / isolated local island','Faint red dwarf / slow convection','Cold remnants / black hole silhouette with diminishing accretion','Isolated stars / nearly empty space','Bound systems / separating streams','Sparse filaments / compression throughout space','Contracting field / renewed expansion','Black / single pinpoint','Pinpoint / small blue Earth','Earth at sunrise / Earth against black']
def clock(t):return f'{t//60:02}:{t%60:02}'
def stamp(s):return '00:'+clock(s)+'.000'
book='# COSMOS · Here we are\n\nDirection · Match the light from the first plasma to the last blue rim of Earth. Maintain soft blacks #02050c, ice #9addf9 and ember #ffa64d. 16:9, 24 fps, 180 degree shutter equivalent. Use locked noise seeds, linear light and restrained bloom. Typeset after rendering. The following prompts describe the target VFX pass. The web film uses illustrative approximations.\n\n'
vtt='WEBVTT\n\n';data=[]
for i,(_,name,age,label,s) in enumerate(shots):
 j=max(j for j,a in enumerate(start) if i>=a)
 a,b=T[i:i+2];src=refs[{17:3,26:5,28:6,35:8,36:8,37:9}.get(i,[0,0,0,1,0,2,4,0,2,7,7,0][j])]
 status='Artistic interpretation' if j in [0,11] else 'Hypothesis' if i in [3,17,35] else 'Speculation' if i in [36,37] else 'Model projection' if i>=27 or i==8 else 'Supported theory' if i in [2,4,9,10,11,12,13,14,15,16,18] else 'Observation'
 first,last=visuals[i].split(' / ')
 camera=['Locked frame, very slow exposure lift','Track forward with the expanding medium','Float along a photon path','Dolly toward the density peak','Bank gently through the disk plane','Glide above the ecliptic','Macro drift from left to right','Pull away along the polar axis','Arc across the limb','Dolly back toward empty space','Comoving wide shot','Settle on the illuminated limb'][j]
 light=['Near black, indigo','Amber volumetric backlight','Gold fading into midnight','Cold blue self emission','Warm bulge, blue dust','Low gold rim light','Teal scattered light, amber highlights','Blue limb against ink','Copper rim and pale gas','Deep red into black','Muted steel and copper','Natural blue atmospheric rim'][j]
 sound=['Silence into a bass breath','Low pulsing strings','Suspended harmonics','Bell attack and rising fifth','Wide sustained chord','Plucked high partials','Soft underwater pulses','Rising arpeggio','Descending chord','Thin distant bass','Sub pulse into silence','Silence, single bell'][j]
 note=s or ('We cannot measure a time before the hot early universe.' if i==0 else 'A poetic pause. The view returns to Earth today.')
 if i==6:note+=' Temperature contrast is amplified using WMAP nine-year data.'
 if i in [16,17]:note+=' Object sizes, distances and time are compressed independently.'
 data.append(dict(t=a,title=name,age=age,chapter=names[j],text=note,source=src,status=status))
 if s:vtt+=stamp(a+1)+' --> '+stamp(b)+' line:8%\n'+s+'\n\n'
 nxt=visuals[i+1].split(' / ')[0] if i<40 else 'interactive Earth'
 book+=f"""## {i+1:02} · {names[j]} · {clock(a)}–{clock(b)} ({b-a}s)

**{name}** · {age} · {status} · [Reference]({src})

- Start still · {first}, large format naturalistic science photography, {light}, clean edges, no titles.
- Motion prompt · {camera}. Resolve {first.lower()} into {last.lower()} over {b-a} seconds. {note} Use depth-separated particles, stable texture and physically motivated occlusion, restrained optical scatter and soft motion blur. {light}.
- End still · {last}, matching angle and exposure, spare lower left for captions.
- Narration · {s or 'Silence'}
- Sound cue · {sound}. All sound in vacuum is interpretive.
- Typography · {age} / {label}
- Transition · match luminance into {nxt} over 1.2 seconds. Preserve screen direction, use last frame for reference.
- Exclude · visible text in generated plates, flicker, distorted spheres, invented instruments, neon, lens streaks, explosion into empty space, speculative claims presented as observations.

"""
Path('Storyboard.md').write_text(book,'utf8');(out/'en.vtt').write_text(vtt,'utf8');(out/'story.json').write_text(json.dumps(data,ensure_ascii=False),'utf8')
