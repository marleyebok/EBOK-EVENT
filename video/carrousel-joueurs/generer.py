"""Carrousel Instagram « Joueurs » (13 slides 1080x1350, format 4:5).
python3 generer.py → slides/slide-XX.html ; rendu PNG par rendre.js (Playwright)."""
import os
D = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(D, '..', 'remotion', 'public')
os.makedirs(os.path.join(D, 'slides'), exist_ok=True)
F = lambda p: 'file://' + os.path.abspath(os.path.join(PUB, p))
INK, PAPER, ACC, ACCL, DIM = '#141210', '#F4F0E7', '#B32A3B', '#E0646F', '#A9A196'
forme = lambda r: f'{r}px {r*0.16:.0f}px {r}px {r*0.16:.0f}px'
HEAD = f'''<!doctype html><html lang="fr"><head><meta charset="utf-8"><style>
@font-face{{font-family:Unbounded;font-weight:300;src:url({F('fonts/unbounded-latin-300-normal.woff2')})}}
@font-face{{font-family:Unbounded;font-weight:600;src:url({F('fonts/unbounded-latin-600-normal.woff2')})}}
@font-face{{font-family:Unbounded;font-weight:700 900;src:url({F('fonts/unbounded-latin-700-normal.woff2')})}}
@font-face{{font-family:Archivo;font-weight:500;src:url({F('fonts/archivo-500.woff2')})}}
@font-face{{font-family:Archivo;font-weight:600 700;src:url({F('fonts/archivo-700.woff2')})}}
@font-face{{font-family:JBM;font-weight:400 700;src:url({F('fonts/jbm-700.woff2')})}}
@font-face{{font-family:Tag;src:url({F('fonts/sedgwick.woff2')})}}
*{{box-sizing:border-box}} body{{margin:0;width:1080px;height:1350px;overflow:hidden;position:relative;color:{PAPER};font-family:Archivo,sans-serif}}
.fond-encre{{position:absolute;inset:0;background:{INK}}}
.fond-encre::before{{content:"";position:absolute;inset:0;background:radial-gradient(900px 1000px at 50% 78%,rgba(179,42,59,.45),rgba(179,42,59,0) 70%)}}
.fond-bx{{position:absolute;inset:0;background:radial-gradient(1000px 1300px at 50% 46%,#7E1F2D,#57141F 58%,#33090F)}}
.filigrane{{position:absolute;left:50%;top:50%;width:900px;transform:translate(-50%,-50%) rotate(-6deg);opacity:.13;filter:sepia(35%) saturate(80%)}}
.kicker{{display:inline-block;font:700 28px JBM,monospace;letter-spacing:3px;background:{ACC};color:{PAPER};padding:8px 18px;border-radius:{forme(14)}}}
.num{{position:absolute;right:70px;top:78px;font:700 28px JBM,monospace;color:{DIM}}}
h1{{margin:26px 0 0;font:300 74px/1.1 Unbounded,sans-serif;letter-spacing:-.025em}}
h1 b{{font-weight:700;color:{ACCL}}}
.sous{{margin:22px 0 0;font:500 33px/1.4 Archivo;color:#D9D2C6;max-width:900px}}
.haut{{position:absolute;left:80px;right:80px;top:70px}}
.tel{{position:absolute;width:600px;left:240px;top:520px;height:1000px;border-radius:58px;background:#0B0A09;padding:12px;box-shadow:0 50px 140px rgba(0,0,0,.6),inset 0 0 0 2px rgba(255,255,255,.1)}}
.ecran{{position:relative;width:100%;height:100%;border-radius:47px;overflow:hidden;background:{PAPER}}}
.ecran img{{position:absolute;left:0;width:100%}}
.anneau{{position:absolute;border:5px solid {ACC};box-shadow:0 0 0 10px rgba(179,42,59,.18);border-radius:{forme(22)}}}
.marque{{position:absolute;left:80px;bottom:56px;display:flex;align-items:center;gap:16px;font:700 30px Archivo}}
.marque img{{height:46px}}
</style></head><body>'''
K = 576 / 390   # px vidéo par px CSS de capture (largeur d'écran 576)
def tel(img, dy=0, anneau=None, left=240, top=520, rot=0, w=600):
    k = (w - 24) / 390
    a = ''
    if anneau:
        x, y, ww, hh = anneau
        a = f'<div class="anneau" style="left:{(x-5)*k:.0f}px;top:{(y-5-dy)*k:.0f}px;width:{(ww+10)*k:.0f}px;height:{(hh+10)*k:.0f}px"></div>'
    return f'<div class="tel" style="left:{left}px;top:{top}px;width:{w}px;transform:rotate({rot}deg)"><div class="ecran"><img src="{F("v5/"+img)}" style="top:{-dy*k:.0f}px">{a}</div></div>'
def marque():
    return f'<div class="marque"><img src="{F("v5/logo-ebok.png")}"></div>'
def insta(c=PAPER):
    return f'<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="{c}" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="5.2"/><circle cx="12" cy="12" r="4.1"/><circle cx="17.4" cy="6.6" r=".9" fill="{c}" stroke="none"/></svg>'
N = 13
def contenu(i, kicker, t1, t2, sous, img, dy=0, anneau=None):
    return HEAD + f'''<div class="fond-encre"></div>
<div class="haut"><span class="kicker">{kicker}</span><h1>{t1}<br><b>{t2}</b></h1><p class="sous">{sous}</p></div>
<div class="num">{i:02d}/{N:02d}</div>{tel(img, dy, anneau)}</body></html>'''
def contenu2(i, kicker, t1, t2, sous, img1, dy1, img2, dy2, a1=None, a2=None):
    return HEAD + f'''<div class="fond-encre"></div>
<div class="haut"><span class="kicker">{kicker}</span><h1>{t1}<br><b>{t2}</b></h1><p class="sous">{sous}</p></div>
<div class="num">{i:02d}/{N:02d}</div>{tel(img1, dy1, a1, 60, 560, -4, 470)}{tel(img2, dy2, a2, 550, 600, 4, 470)}</body></html>'''
S = []
AFF = ['1', '3', '5', '6', '7', '8', '10', '11', '12', 'quanrise', '5', '1']  # sans « 9 » (Fly Future, fond blanc)
mur = ''.join(f'<img src="{F("v5/aff/"+a+".jpg")}" style="position:absolute;left:{(k%3)*370-30}px;top:{(k//3)*360-40}px;width:380px;height:380px;object-fit:cover;transform:rotate({(-4,3,-2,5)[k%4]}deg);border-radius:{forme(30)}">' for k, a in enumerate(AFF))
FOND_AFFICHES = f"""<div style="position:absolute;inset:0;background:#2A0A10">{mur}</div>
<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(74,15,24,.84),rgba(51,9,15,.9));backdrop-filter:blur(3px)"></div>"""
TAG_GEANT = """<div style="position:absolute;left:60px;right:60px;top:90px;font:400 150px/1 Tag,cursive;transform:rotate(-4deg)">Partout où<br><span style="color:#FFD9DD;margin-left:120px">ça game&nbsp;!</span></div>"""
# 1. Couverture (miniature) : design de la dernière slide du carrousel organisateurs, adapté aux joueurs
S.append(HEAD + FOND_AFFICHES + TAG_GEANT + f"""
{tel("p-home.png", 0, None, 560, 560, 7, 470)}
<div style="position:absolute;left:70px;top:500px;width:500px">
<div style="display:inline-block;transform:rotate(-3deg);background:{PAPER};color:{ACC};font:800 78px/1 Unbounded;letter-spacing:-.03em;padding:20px 30px 26px;border-radius:{forme(40)};box-shadow:0 22px 50px rgba(0,0,0,.4)">JOUEURS</div>
<div style="margin-top:46px;font:300 58px/1.12 Unbounded;letter-spacing:-.025em">Trouve ton<br>prochain event<br><b style="font-weight:700;color:#FFD9DD">basket.</b></div>
<div style="margin-top:30px;font:600 32px/1.4 Archivo;color:#F1E3E5">Tournois, camps, détections, 3x3, stages : tout est sur EBOK.</div>
</div>
<div style="position:absolute;right:66px;bottom:40px;font:700 30px JBM,monospace;color:{PAPER};opacity:.85">GLISSE →</div></body></html>""")
# 2. Fini de chercher partout
CHIPS = [('Les réseaux', -5, 90), ('Les groupes WhatsApp', 4, 250), ('Les flyers', -3, 130), ('Le bouche-à-oreille', 3, 230), ('Les sites des clubs', -4, 70)]
S.append(HEAD + f"""<div class="fond-encre"></div>
<div class="haut"><span class="kicker">AVANT EBOK</span><h1 style="font-size:88px">Fini de chercher<br><b>partout.</b></h1></div>
<div class="num">02/{N:02d}</div>
<div style="position:absolute;left:0;right:0;top:470px">""" + ''.join(f"""<div style="margin:0 0 26px {x}px;transform:rotate({r}deg);display:inline-block;position:relative;font:700 64px Archivo;background:#2A2622;color:#BDB5A9;padding:18px 40px 24px;border-radius:{forme(34)};box-shadow:0 20px 50px rgba(0,0,0,.45)">{t}<span style="position:absolute;left:20px;right:20px;top:52%;height:9px;background:{ACC};border-radius:5px;transform:rotate(-3deg)"></span></div><br>""" for t, r, x in CHIPS) + f"""</div>
<div style="position:absolute;left:-40px;right:-40px;bottom:70px;transform:rotate(-3deg);background:{ACC};padding:26px 0 32px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.4)"><span style="font:300 64px Unbounded;letter-spacing:-.02em">Tout est sur </span><img src="{F("v5/logo-ebok.png")}" style="height:84px;vertical-align:-18px;filter:drop-shadow(0 6px 14px rgba(0,0,0,.25))"></div></body></html>""")
S.append(contenu(3, 'LA CARTE', 'Tout le basket', 'sur une seule carte.', 'Tournois, camps, stages, détections, 3x3, voyages : partout en France, outre-mer compris.', 'p-home.png', 200, (15, 271, 360, 430)))
S.append(contenu(4, 'AUTOUR DE TOI', 'Repère les events', 'près de chez toi.', 'Touche la carte : les affiches et les dates des events du coin s’affichent.', 'p-map-apercu.png', 250, (21, 507, 340, 257)))
S.append(contenu(5, 'RECHERCHE', 'Tape ce que', 'tu cherches.', '« Camp à Lyon en juillet », « détection U15 » : la recherche comprend et filtre pour toi.', 'p-recherche-tape.png', 60, (31, 146, 328, 255)))
S.append(contenu(6, 'ALERTES', 'Ne rate plus', 'aucun event.', 'Crée une alerte (ville, région, âge, type) : tu reçois un e-mail dès qu’un event qui te correspond sort.', 'p-alerte.png', 30))
S.append(contenu2(7, 'LA FICHE', 'Toutes les infos', 'en un coup d’œil.', 'Affiche, dates, lieu, tarif, âges. Et un clic pour l’ajouter à ton agenda.', 'p-fiche-haut.png', 40, 'p-fiche-infos.png', 60, None, (14, 198, 362, 56)))
S.append(contenu(8, 'FAVORIS', 'Enregistre', 'tes events.', 'Un cœur et l’event est gardé dans « Mes événements », prêt quand tu veux t’inscrire.', 'p-j-favoris.png', 120))
S.append(contenu(9, 'FICHE JOUEUR', 'Ta fiche joueur,', 'une seule fois.', 'Âge, catégorie, poste, taille, niveau : tu la remplis une fois, elle sert pour toutes tes inscriptions.', 'p-j-profil.png', 70))
S.append(contenu(10, 'INSCRIPTION', 'Inscris-toi', 'en un clic.', 'Quand l’orga prend les inscriptions sur EBOK, ta fiche remplit le formulaire. Tu vérifies, tu envoies.', 'p-j-insc.png', 0, (31, 140, 328, 70)))
S.append(contenu(11, 'SUIVI', 'Ton inscription', 'et ton QR code.', 'Statut validé, montant, documents à déposer, et ton QR code d’entrée pour le jour J.', 'p-j-qr.png', 60, (44, 392, 132, 132)))
S.append(contenu(12, 'CONTACT', 'Une question ?', 'Contacte l’orga.', 'E-mail, téléphone, Instagram : en direct depuis la fiche de l’event.', 'p-fiche-contact.png', 300, (12, 616, 366, 132)))
# 13. Fin : même design que la fin du carrousel organisateurs, message joueurs
S.append(HEAD + FOND_AFFICHES + TAG_GEANT + f"""
{tel("p-fiche-haut.png", 0, None, 560, 560, 7, 470)}
<div style="position:absolute;left:80px;top:520px;width:470px">
<img src="{F("v5/logo-ebok.png")}" style="width:380px;filter:drop-shadow(0 20px 50px rgba(0,0,0,.45))">
<div style="margin-top:14px;font:300 38px Unbounded;color:#F1E3E5">L’agenda du basket</div>
<div style="margin-top:64px;font:300 52px/1.15 Unbounded;letter-spacing:-.03em;width:520px">Trouve ton<br>prochain event,<br><b style="font-weight:700;color:#FFD9DD">c’est gratuit.</b></div>
<div style="margin-top:44px;display:inline-flex;align-items:center;gap:16px;font:700 40px Archivo;color:{ACC};background:{PAPER};padding:18px 36px 22px;border-radius:{forme(34)};box-shadow:0 18px 40px rgba(0,0,0,.35)">{insta(ACC)}Lien en bio</div></div></body></html>""")
for i, h in enumerate(S, 1):
    open(os.path.join(D, 'slides', f'slide-{i:02d}.html'), 'w').write(h)
print(len(S), 'slides')
