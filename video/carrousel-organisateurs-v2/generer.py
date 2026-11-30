"""Carrousel Instagram « Organisateurs » v2 : captures ordinateur dans un portable (14 slides 1080x1350).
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
N = 14
def contenu(i, kicker, t1, t2, sous, img, dy=0, anneau=None):
    return HEAD + f'''<div class="fond-encre"></div>
<div class="haut"><span class="kicker">{kicker}</span><h1>{t1}<br><b>{t2}</b></h1><p class="sous">{sous}</p></div>
<div class="num">{i:02d}/{N:02d}</div>{tel(img, dy, anneau)}</body></html>'''
def contenu2(i, kicker, t1, t2, sous, img1, dy1, img2, dy2, a1=None, a2=None):
    return HEAD + f'''<div class="fond-encre"></div>
<div class="haut"><span class="kicker">{kicker}</span><h1>{t1}<br><b>{t2}</b></h1><p class="sous">{sous}</p></div>
<div class="num">{i:02d}/{N:02d}</div>{tel(img1, dy1, a1, 60, 560, -4, 470)}{tel(img2, dy2, a2, 550, 600, 4, 470)}</body></html>'''
S = []

# --- Ordinateur portable : écran 16:10, capture 1280x800 zoomée sur la zone utile (z, ox, oy en px CSS de la capture)
def ordi(img, z=1.0, ox=0, oy=0, left=100, top=570, w=880, rot=0):
    ew = w - 44; eh = ew * 10 / 16; k = ew / 1280 * z
    return f"""<div style="position:absolute;left:{left}px;top:{top}px;width:{w}px;transform:rotate({rot}deg)">
<div style="background:#0E0D0C;border-radius:26px 26px 8px 8px;padding:20px 22px 26px;box-shadow:0 50px 120px rgba(0,0,0,.55),inset 0 0 0 2px rgba(255,255,255,.08)">
<div style="position:relative;width:{ew}px;height:{eh:.0f}px;overflow:hidden;border-radius:6px;background:{PAPER}">
<img src="{F("ordi/"+img)}" style="position:absolute;width:{1280*k:.0f}px;left:{-ox*k:.0f}px;top:{-oy*k:.0f}px"></div></div>
<div style="height:24px;margin:0 -44px;background:linear-gradient(180deg,#D9D6D0,#A6A29B);border-radius:0 0 22px 22px;position:relative;box-shadow:0 18px 40px rgba(0,0,0,.45)"><div style="position:absolute;left:50%;top:0;width:150px;height:10px;margin-left:-75px;background:#8C8882;border-radius:0 0 10px 10px"></div></div></div>"""
def tablette(img, left, top, w, rot=0):
    return f"""<div style="position:absolute;left:{left}px;top:{top}px;width:{w}px;transform:rotate({rot}deg);background:#0E0D0C;border-radius:34px;padding:18px;box-shadow:0 40px 100px rgba(0,0,0,.55),inset 0 0 0 2px rgba(255,255,255,.08)"><div style="border-radius:18px;overflow:hidden;height:{(w-36)*1180/820:.0f}px"><img src="{F("ordi/"+img)}" style="width:100%"></div></div>"""
def page(i, kicker, t1, t2, sous, img, z=1.0, ox=0, oy=0):
    return HEAD + f"""<div class="fond-encre"></div>
<div class="haut"><span class="kicker">{kicker}</span><h1>{t1}<br><b>{t2}</b></h1><p class="sous">{sous}</p></div>
<div class="num">{i:02d}/{N:02d}</div>{ordi(img, z, ox, oy)}</body></html>"""
AFF = ['1', '3', '5', '6', '7', '8', '10', '11', '12', 'quanrise', '5', '1']  # sans « 9 » (Fly Future)
mur = ''.join(f'<img src="{F("v5/aff/"+a+".jpg")}" style="position:absolute;left:{(k%3)*370-30}px;top:{(k//3)*360-40}px;width:380px;height:380px;object-fit:cover;transform:rotate({(-4,3,-2,5)[k%4]}deg);border-radius:{forme(30)}">' for k, a in enumerate(AFF))
FOND_AFFICHES = f"""<div style="position:absolute;inset:0;background:#2A0A10">{mur}</div>
<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(74,15,24,.84),rgba(51,9,15,.9));backdrop-filter:blur(3px)"></div>"""
# 1. Couverture
S.append(HEAD + f"""<div class="fond-bx"></div><img class="filigrane" src="{F("v5/logo-ebok.png")}" style="opacity:.07">
<div style="position:absolute;left:0;right:0;top:86px;text-align:center">
<div style="font:700 30px JBM,monospace;letter-spacing:6px;color:#F1D3D7">TOURNOIS · CAMPS · STAGES · DÉTECTIONS</div>
<div style="margin:26px auto 0;display:inline-block;transform:rotate(-3deg);background:{PAPER};color:{ACC};font:800 92px/1 Unbounded;letter-spacing:-.03em;padding:24px 36px 30px;border-radius:{forme(44)};box-shadow:0 26px 60px rgba(0,0,0,.4)">ORGANISATEURS</div>
<div style="margin-top:40px;font:300 60px/1.12 Unbounded;letter-spacing:-.025em">Diffuse et centralise<br>la gestion <b style="font-weight:700;color:#FFD9DD">de tes events.</b></div></div>
<div style="position:absolute;right:56px;top:640px;transform:rotate(8deg);background:{ACC};color:{PAPER};font:700 36px Unbounded;padding:12px 24px 16px;border-radius:{forme(24)};box-shadow:0 14px 34px rgba(0,0,0,.35);z-index:5">GRATUIT</div>
{ordi("d-dash.png", 1.0, 0, 0, 60, 720, 960, -2)}</body></html>""")
# 2. Fini le bricolage
CHIPS = [('Formulaire Google', -5, 70), ('Listing Excel', 4, 430), ('Flyer Canva', -3, 120), ('Groupe WhatsApp', 3, 330), ('Gestion au bloc-notes', -4, 60)]
S.append(HEAD + f"""<div class="fond-encre"></div>
<div class="haut"><span class="kicker">AVANT EBOK</span><h1 style="font-size:96px">Fini<br><b>le bricolage.</b></h1></div>
<div class="num">02/{N:02d}</div>
<div style="position:absolute;left:0;right:0;top:470px">""" + ''.join(f"""<div style="margin:0 0 26px {x}px;transform:rotate({r}deg);display:inline-block;position:relative;font:700 64px Archivo;background:#2A2622;color:#BDB5A9;padding:18px 40px 24px;border-radius:{forme(34)};box-shadow:0 20px 50px rgba(0,0,0,.45)">{t}<span style="position:absolute;left:20px;right:20px;top:52%;height:9px;background:{ACC};border-radius:5px;transform:rotate(-3deg)"></span></div><br>""" for t, r, x in CHIPS) + f"""</div>
<div style="position:absolute;left:-40px;right:-40px;bottom:70px;transform:rotate(-3deg);background:{ACC};padding:26px 0 32px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.4)"><span style="font:300 64px Unbounded;letter-spacing:-.02em">Tout est sur </span><img src="{F("v5/logo-ebok.png")}" style="height:84px;vertical-align:-18px;filter:drop-shadow(0 6px 14px rgba(0,0,0,.25))"></div></body></html>""")
S.append(page(3, 'CRÉER', 'Crée ta fiche event', 'sans effort.', 'Glisse ton affiche ou colle ton lien (site, billetterie, page) : l’IA remplit tout. Tu vérifies, tu publies.', 'd-publier.png', 1.55, 40, 40))
S.append(page(4, 'DIFFUSER', 'Diffuse ton event', 'à toute la commu.', 'Ta fiche apparaît sur la carte et dans la recherche de tous les basketteurs. Les joueurs qui ont une alerte sont prévenus par e-mail.', 'd-carte.png', 1.25, 256, 110))
S.append(page(5, 'INSCRIPTIONS', 'Gère les inscriptions', 'et ton formulaire.', 'Tu choisis tes questions, les demandes arrivent, tu valides en un clic.', 'd-form.png', 1.15, 150, 0))
S.append(page(6, 'DOCUMENTS', 'Récolte et gère', 'les documents.', 'Autorisation parentale, droit à l’image : les familles les déposent en ligne, tu les vérifies et tu les valides.', 'd-docs.png', 1.35, 170, 40))
S.append(page(7, 'ORGANISATION', 'Crée tes groupes', 'et tes listings.', 'Groupes, chambres, catégories, documents, paiements : chaque inscrit est rangé, ta liste est toujours à jour.', 'd-liste.png', 1.0, 0, 0))
S.append(page(8, 'CAMPS & STAGES', 'Tarifs, repas,', 'hébergement.', 'Plusieurs tarifs et options, formule de repas, pensionnaire ou externe : tout se règle dans le formulaire.', 'd-tarifs.png', 1.2, 200, 0))
S.append(page(9, 'FICHE JOUEUR', 'Chaque inscrit,', 'toutes ses infos.', 'Réponses, tarif, repas, hébergement, groupe, chambre et suivi du paiement.', 'd-inscrit.png', 1.35, 170, 30))
S.append(page(10, 'MESSAGES', 'Un message', 'à tous tes inscrits.', 'Tu choisis les destinataires, ça part direct par e-mail.', 'd-message.png', 1.15, 240, 0))
S.append(page(11, 'JOUR J', 'Le pointage', 'au QR code.', 'Tu scannes le QR code de chaque joueur. Et la veille, un rappel part tout seul par e-mail.', 'd-jourj.png', 1.2, 60, 0))
S.append(page(12, 'EXPORT', 'Ta liste en Excel,', 'PDF ou CSV.', 'Toutes les inscriptions exportées en un clic, quand tu veux.', 'd-export.png', 1.2, 90, 60))
S.append(page(13, 'EN ÉQUIPE', 'Gère ton event', 'à plusieurs.', 'Invite tes co-organisateurs : ils gèrent les inscrits, les documents et les messages avec toi.', 'd-equipe.png', 1.3, 120, 0))
# 14. Fin : signature, logo, appel à l'action et les 3 écrans (ordinateur, tablette, téléphone)
S.append(HEAD + FOND_AFFICHES + f"""
<div style="position:absolute;left:0;right:0;top:56px;font:400 100px/1 Tag,cursive;transform:rotate(-3deg);text-align:center;white-space:nowrap">Partout où <span style="color:#FFD9DD">ça game&nbsp;!</span></div>
<div style="position:absolute;left:80px;top:230px;width:420px"><img src="{F("v5/logo-ebok.png")}" style="width:320px;filter:drop-shadow(0 20px 50px rgba(0,0,0,.45))">
<div style="margin-top:12px;font:300 32px Unbounded;color:#F1E3E5">L’agenda du basket</div></div>
<div style="position:absolute;left:540px;top:236px;width:480px"><div style="font:300 48px/1.15 Unbounded;letter-spacing:-.025em">Publie ton event,<br><b style="font-weight:700;color:#FFD9DD">c’est gratuit.</b></div>
<div style="margin-top:24px;display:inline-flex;align-items:center;gap:14px;font:700 34px Archivo;color:{ACC};background:{PAPER};padding:12px 28px 16px;border-radius:{forme(30)};box-shadow:0 18px 40px rgba(0,0,0,.35)">{insta(ACC)}Lien en bio</div></div>
<div style="position:absolute;left:0;right:0;top:500px;text-align:center;font:700 28px JBM,monospace;letter-spacing:3px;color:#F1D3D7">SUR ORDI, TABLETTE ET TÉLÉPHONE</div>
{ordi("d-home.png", 1.0, 0, 0, 50, 600, 780, 0)}{tablette("t-home.png", 700, 570, 330, 4)}{tel("p-home.png", 0, None, 590, 820, -5, 230)}
</body></html>""")
for i, h in enumerate(S, 1):
    open(os.path.join(D, 'slides', f'slide-{i:02d}.html'), 'w').write(h)
print(len(S), 'slides')
