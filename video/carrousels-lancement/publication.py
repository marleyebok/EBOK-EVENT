"""Visuel « Tout ton basket au même endroit » (post 4:5, inspiré d'une pub d'appli).
python3 publication.py → publication/tout-ton-basket.html ; rendu PNG par rendre-publication.cjs."""
import os
import generer as g

D = g.D
os.makedirs(os.path.join(D, 'publication'), exist_ok=True)
TERRAIN = 'file://' + os.path.join(D, 'captures', 'terrain-intro.jpg')
PHOTO = 'file://' + os.path.join(D, 'captures', 'playground-ia.jpg')  # généré avec ElevenLabs

FONDS = {
    'tout-ton-basket': f'''<div style="position:absolute;inset:0;background:url({TERRAIN}) 0 -560px/1080px 1920px no-repeat;filter:blur(3px)"></div>
<div style="position:absolute;inset:0;background:linear-gradient({g.PAPIER} 0, {g.PAPIER} 300px, rgba(241,237,228,0) 470px, rgba(241,237,228,0) 1130px, rgba(241,237,228,.96) 1250px)"></div>''',
    'tout-ton-basket-playground': f'''<div style="position:absolute;inset:-30px;background:url({PHOTO}) -1000px 170px/2560px 1440px no-repeat;filter:blur(5px) saturate(1.08)"></div>
<div style="position:absolute;inset:0;background:linear-gradient(rgba(241,237,228,1) 0, rgba(241,237,228,.95) 300px, rgba(241,237,228,0) 470px, rgba(241,237,228,0) 1110px, rgba(241,237,228,.95) 1250px)"></div>''',
}

for nom, fond in FONDS.items():
  html = g.HEAD + f'''<body>
{fond}
<div style="position:absolute;left:0;right:0;top:56px;text-align:center"><img src="{g.LOGO}" style="height:76px"></div>
<h1 style="position:absolute;left:0;right:0;top:168px;text-align:center;font-size:62px;letter-spacing:-.025em">Tout ton basket<br>au même endroit</h1>
<div style="position:absolute;left:0;right:0;top:330px;text-align:center;font:700 38px Archivo;color:{g.BX}">Détections · Tournois · Camps · 3x3</div>
<div style="position:absolute;left:290px;top:1168px;width:520px;height:60px;border-radius:50%;background:rgba(33,31,27,.28);filter:blur(22px)"></div>
<div style="position:absolute;left:345px;top:430px;width:390px;perspective:1800px">
 <div style="transform:rotateX(10deg) rotateY(-14deg) rotateZ(5deg);transform-origin:50% 100%">
  <div class="tel" style="position:relative;width:390px;height:{int(844*370/390)+20}px;box-shadow:-24px 40px 60px rgba(33,31,27,.30),0 2px 6px rgba(33,31,27,.25);border:3px solid #4A4540">
   <div class="ecran"><img src="{g.CAP('p-home')}" style="top:0">
    <div style="position:absolute;left:{14*370/390:.0f}px;top:{712*370/390:.0f}px;width:{150*370/390:.0f}px;height:{36*370/390:.0f}px;background:#FBF9F4"></div>
   </div>
  </div>
 </div>
</div>
<div style="position:absolute;left:0;right:0;bottom:44px;text-align:center;font:500 40px Archivo;color:{g.GRIS}">Gratuit · <b style="font-weight:700;color:{g.ENCRE}">ebok.fr</b></div>
</body></html>'''
  open(os.path.join(D, 'publication', nom + '.html'), 'w').write(html)

# Slide 2 du post : l'autodérision
html = g.HEAD + f'''<body>
<div style="position:absolute;left:80px;right:80px;top:110px">
 <div class="tag" style="font-size:118px;color:{g.ENCRE}">Ça fait<br>trop IA…<sup style="font:600 50px Unbounded;color:{g.BX}">*</sup></div>
 <h1 style="margin-top:44px;font-size:72px;line-height:1.08">mais c’est<br><em>grave utile&nbsp;!</em></h1>
</div>
<div style="position:absolute;right:90px;top:150px;width:250px;height:250px;border-radius:50%;background:{g.BX};color:{g.PAPIER};display:flex;align-items:center;justify-content:center;text-align:center;transform:rotate(12deg)"><div class="tag" style="color:{g.PAPIER};font-size:52px;line-height:1.05">Gratuit<br><span style="font-size:36px">& sans pub</span></div></div>
<div style="position:absolute;left:80px;top:660px;display:flex;align-items:center;gap:36px">
 <div style="font:600 300px/0.8 Unbounded;color:{g.BX};letter-spacing:-.04em">0</div>
 <div><div style="font:600 50px/1.1 Unbounded">téléchargement</div>
 <div style="margin-top:18px;font:500 32px/1.35 Archivo;color:{g.GRIS};max-width:520px">C’est un site&nbsp;: tu ouvres ebok.fr dans ton navigateur et c’est parti.</div></div>
</div>
<div style="position:absolute;left:80px;top:960px;display:flex;align-items:center;gap:20px">
 <div style="position:relative;padding:20px 34px;border-radius:999px;background:{g.ENCRE};color:{g.PAPIER};font:700 30px Archivo">↓ Télécharger l’appli
  <div style="position:absolute;left:-14px;right:-14px;top:50%;height:7px;margin-top:-3px;background:{g.BX};transform:rotate(-7deg);border-radius:4px"></div></div>
 <div style="font:700 26px JBM,monospace;color:{g.GRIS}">pas besoin</div>
</div>
<div style="position:absolute;left:80px;right:80px;bottom:72px;display:flex;justify-content:space-between;align-items:flex-end">
 <div><img class="logo" src="{g.LOGO}"><div style="margin-top:20px;font:700 30px JBM,monospace">ebok.fr · lien en bio</div></div>
 <div style="font:400 20px/1.4 JBM,monospace;color:{g.GRIS};text-align:right;width:330px">*Oui, le fond de l’image d’avant a été fait par une IA. Le site, non.</div>
</div>
</body></html>'''
open(os.path.join(D, 'publication', 'trop-ia.html'), 'w').write(html)
