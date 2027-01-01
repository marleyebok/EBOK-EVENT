"""Découpe dans le réel d'origine les éléments réutilisés par ReelPresentationV2.
python3 outils/decoupes.py  (depuis video/reel-v2) → ../remotion/public/reel2/*.png"""
import os, subprocess
import numpy as np
from PIL import Image, ImageDraw

SRC = 'source/EBOK-reel-presentation.mp4'
OUT = '../remotion/public/reel2'
TMP = '/tmp/reel2-decoupes'
os.makedirs(TMP, exist_ok=True)
BG = np.array([243, 239, 230], float)


def image(t):
    p = f'{TMP}/f{t}.png'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', SRC, '-frames:v', '1', p], check=True)
    return Image.open(p).convert('RGB')


def detoure(im, box, seuil=7, doux=18, rayon=None):
    c = im.crop(box)
    a = np.array(c, float)
    d = np.sqrt(((a - BG) ** 2).sum(-1))
    al = np.clip((d - seuil) / doux, 0, 1) * 255
    if rayon:  # masque arrondi (carte) plutôt que la différence de couleur
        m = Image.new('L', c.size, 0)
        ImageDraw.Draw(m).rounded_rectangle((0, 0, c.size[0] - 1, c.size[1] - 1), rayon, fill=255)
        al = np.array(m, float)
    rgba = np.dstack([np.array(c), al.astype(np.uint8)])
    return Image.fromarray(rgba.astype(np.uint8), 'RGBA')


f21, f245, f252 = image(21.0), image(24.5), image(25.2)
f21.save(f'{OUT}/fond-telephone.png')                      # partie 3 : le téléphone, écran remplacé ensuite
f245.crop((0, 140, 1080, 490)).save(f'{OUT}/entete-4.png')   # « 4 Tu organises ? / Publie en 20 sec. »
detoure(f245, (62, 688, 400, 1168), rayon=30).save(f'{OUT}/affiche-camp.png')
f245.crop((530, 650, 1030, 1172)).save(f'{OUT}/fiche-champs.png')
vide = f245.crop((530, 650, 1030, 1172))
dr = ImageDraw.Draw(vide)
for y0 in (693, 790, 887, 984, 1081):                      # valeurs et coches masquées : les champs sont vides
    dr.rectangle((590 - 530, y0 + 38 - 650, 975 - 530, y0 + 70 - 650), fill=(237, 232, 218))
    dr.rectangle((925 - 530, y0 + 14 - 650, 975 - 530, y0 + 70 - 650), fill=(237, 232, 218))
vide.save(f'{OUT}/fiche-champs-vide.png')
f245.crop((436, 868, 512, 988)).save(f'{OUT}/etincelle-ia.png')
detoure(f252, (270, 1245, 810, 1395)).save(f'{OUT}/pastille-publie.png')
print('ok')
