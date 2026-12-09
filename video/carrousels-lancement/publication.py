"""Visuel « Tout ton basket au même endroit » (post 4:5, inspiré d'une pub d'appli).
python3 publication.py → publication/tout-ton-basket.html ; rendu PNG par rendre-publication.cjs."""
import os
import generer as g

D = g.D
os.makedirs(os.path.join(D, 'publication'), exist_ok=True)
TERRAIN = 'file://' + os.path.join(D, 'captures', 'terrain-intro.jpg')

html = g.HEAD + f'''<body>
<div style="position:absolute;inset:0;background:url({TERRAIN}) 0 -560px/1080px 1920px no-repeat;filter:blur(3px)"></div>
<div style="position:absolute;inset:0;background:linear-gradient({g.PAPIER} 0, {g.PAPIER} 300px, rgba(241,237,228,0) 470px, rgba(241,237,228,0) 1130px, rgba(241,237,228,.96) 1250px)"></div>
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
open(os.path.join(D, 'publication', 'tout-ton-basket.html'), 'w').write(html)
