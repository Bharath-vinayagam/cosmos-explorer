'Documentary stills, composed at the master resolution.'
from functools import lru_cache
from PIL import Image, ImageDraw, ImageFont
import numpy as np

@lru_cache(maxsize=3)
def still(name, heading, title, note):
    canvas = Image.new('RGB', (3840, 2160), '#04070b')
    with Image.open('reference/'+name+'.jpg') as src:
        photo = src.convert('RGB')
        photo.thumbnail((2290, 2160), Image.Resampling.LANCZOS)
        canvas.paste(photo, (2730-photo.width//2, (2160-photo.height)//2))
    d = ImageDraw.Draw(canvas)
    def line(text, y, size, face, colour):
        font = ImageFont.truetype('C:/Windows/Fonts/'+face+'.ttf', size)
        d.text((170, y), text, font=font, fill=colour, anchor='lt')
    # Keep the identifying information legible at phone width.
    line(heading, 754, 116, 'arialbd', '#a3daf2')
    d.line((170, 922, 460, 922), '#a3daf2', 6)
    line(title, 1000, 184, 'georgia', 'white')
    line(note, 1280, 115, 'arial', '#dce4ed')
    return np.asarray(canvas)

@lru_cache(maxsize=1)
def galaxy():
    with Image.open('reference/andromeda.jpg') as src:
        return src.convert('RGB')

def expose(frame, i, u):
    if i==28:
        src = galaxy()
        w = 9120 - 1040*u
        x, y = src.width*.5 - w/2, src.height*.48 - w*9/32
        frame[:] = np.asarray(src.transform((3840,2160), Image.Transform.EXTENT,
                              (x,y,x+w,y+w*9/16), Image.Resampling.BILINEAR))
    elif i==8:
        frame[:] = still('carina', 'HUBBLE', 'Carina Nebula', 'Star birth today')
    elif i==9:
        frame[:] = still('soho', 'SOHO', 'Our Sun', 'Fusion today')
    else:
        frame[:] = still('apollo', 'JULY 1969', 'Apollo 11', 'Moon landing')
