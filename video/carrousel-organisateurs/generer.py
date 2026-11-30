"""Carrousel Instagram « Organisateurs » (9 slides 1080x1350, format 4:5).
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
S = []
# 1. Couverture (= miniature Instagram : tout l'important au centre)
S.append(HEAD + f"""<div class="fond-bx"></div><img class="filigrane" src="{F("v5/logo-ebok.png")}">
<div class="haut" style="top:92px"><span class="kicker">ORGANISATEURS DE BASKET</span>
<h1 style="font-size:84px;margin-top:30px">Centralise<br>la gestion<br><b>de tes events.</b></h1>
<p class="sous" style="font-size:34px">Inscriptions, documents, paiements, jour J : tous les outils EBOK au même endroit.</p></div>
<div style="position:absolute;right:66px;top:300px;transform:rotate(8deg);background:{PAPER};color:{ACC};font:700 40px Unbounded;padding:14px 28px 18px;border-radius:{forme(26)};box-shadow:0 18px 40px rgba(0,0,0,.35)">GRATUIT</div>
{tel("p-publier-rempli.png", 0, None, 70, 820, -8, 430)}{tel("p-orga-jourj.png", 150, None, 580, 820, 8, 430)}{tel("p-orga-dash.png", 330, None, 325, 760, 0, 430)}
<div style="position:absolute;right:70px;top:92px;font:700 30px JBM,monospace;color:{PAPER};opacity:.85">GLISSE →</div></body></html>""")
# 2. Fini le bricolage
CHIPS = [('Formulaire Google', -4, 120), ('Listing Excel', 3, 330), ('Flyer Canva', -2, 140), ('Groupe WhatsApp', 4, 300), ('Gestion au bloc-notes', -3, 170)]
S.append(HEAD + f"""<div class="fond-encre"></div>
<div class="haut"><span class="kicker">AVANT</span><h1>Fini<br><b>le bricolage.</b></h1></div>
<div class="num">02/{N:02d}</div>
<div style="position:absolute;left:0;right:0;top:500px">""" + ''.join(f"""<div style="margin:0 0 34px {x}px;transform:rotate({r}deg);display:inline-block;position:relative;font:700 52px Archivo;background:#2A2622;color:{DIM};padding:16px 34px 20px;border-radius:{forme(30)};box-shadow:0 20px 50px rgba(0,0,0,.45)">{t}<span style="position:absolute;left:18px;right:18px;top:50%;height:7px;background:{ACC};border-radius:4px;transform:rotate(-2deg)"></span></div><br>""" for t, r, x in CHIPS) + f"""</div>
<div style="position:absolute;left:80px;bottom:90px;font:300 64px/1.1 Unbounded;letter-spacing:-.025em">Tout est sur <b style="font-weight:700;color:{ACCL}">EBOK.</b></div></body></html>""")
S.append(contenu(3, 'PUBLIER AVEC L’IA', 'Ton affiche ou ton lien,', 'l’IA fait le reste.', 'Glisse ton flyer ou colle le lien de ta page : l’IA lit les infos et remplit ta fiche. Tu vérifies, tu publies.', 'p-publier-drop.png', 110, (31, 175, 328, 365)))
S.append(contenu(4, 'FORMULAIRE', 'Ton formulaire', 'sur mesure.', 'Date de naissance, poste, taille, licence, autorisations : tu choisis les questions.', 'p-orga-form.png', 40))
S.append(contenu(5, 'CAMPS & STAGES', 'Tarifs, repas,', 'hébergement.', 'Plusieurs tarifs et options, formule de repas, chambres et groupes : tout se règle dans le formulaire.', 'p-orga-tarifs.png', 40))
S.append(contenu(6, 'INSCRIPTIONS', 'Tu valides', 'les inscriptions.', 'Demandes à traiter, places restantes, vues de la fiche : tout se suit en direct.', 'p-orga-dash.png', 330, (15, 505, 360, 233)))
S.append(contenu(7, 'FICHE JOUEUR', 'Chaque inscrit,', 'toutes ses infos.', 'Réponses, tarif, repas, hébergement et suivi du paiement.', 'p-orga-inscrit.png', 300))
S.append(contenu(8, 'DOCUMENTS', 'Les documents,', 'récoltés en ligne.', 'Autorisation parentale, droit à l’image : les familles les déposent, tu les vérifies et tu les valides.', 'p-orga-docs.png', 200, (43, 273, 304, 306)))
S.append(contenu(9, 'MESSAGES', 'Un message', 'à tous tes inscrits.', 'Tu choisis les destinataires, ça part direct par e-mail.', 'p-orga-message.png', 150, (31, 192, 328, 616)))
S.append(contenu(10, 'JOUR J', 'Le pointage', 'au QR code.', 'Tu scannes le QR code de chaque joueur. Et la veille, un rappel part tout seul par e-mail.', 'p-orga-jourj.png', 150))
S.append(contenu(11, 'EXPORT', 'Ta liste en Excel,', 'PDF ou CSV.', 'Toutes les inscriptions exportées en un clic, quand tu veux.', 'p-orga-export.png', 330, (7, 484, 170, 107)))
S.append(contenu(12, 'EN ÉQUIPE', 'Gère ton event', 'à plusieurs.', 'Invite tes co-organisateurs : ils gèrent les inscrits, les documents et les messages avec toi.', 'p-orga-equipe.png', 110))
# 13. Fin : logo + « L'agenda du basket », l'appel à l'action, la signature
S.append(HEAD + f"""<div class="fond-bx"></div>
<div style="position:absolute;left:0;right:0;top:170px;text-align:center">
<img src="{F("v5/logo-ebok.png")}" style="width:560px;filter:drop-shadow(0 30px 70px rgba(0,0,0,.45))">
<div style="margin-top:26px;font:300 50px Unbounded;letter-spacing:-.02em;color:#F1E3E5">L’agenda du basket</div>
<div style="width:120px;height:6px;background:{PAPER};opacity:.35;border-radius:3px;margin:70px auto 66px"></div>
<div style="font:300 70px/1.15 Unbounded;letter-spacing:-.025em">Publie ton premier event,<br><b style="font-weight:700;color:#FFD9DD">c’est gratuit.</b></div>
<div style="margin-top:56px;display:inline-flex;align-items:center;gap:16px;font:600 40px Archivo;border:3px solid rgba(244,240,231,.7);padding:16px 36px;border-radius:{forme(34)}">{insta()}Lien en bio</div>
</div>
<div style="position:absolute;left:0;right:0;bottom:80px;text-align:center;font:400 78px Tag,cursive;transform:rotate(-3deg)">Partout où <span style="color:#FFD9DD">ça game&nbsp;!</span></div>
</body></html>""")
for i, h in enumerate(S, 1):
    open(os.path.join(D, 'slides', f'slide-{i:02d}.html'), 'w').write(h)
print(len(S), 'slides')
