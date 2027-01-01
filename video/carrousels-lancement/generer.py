"""Carrousels Instagram de lancement : présentation, joueurs, organisateurs.
python3 generer.py → slides/*.html ; node rendre.cjs → png/*.png (1080x1350, format 4:5).

Captures : video/remotion/public/v5 (390x844 @3x, environnement de démo) et
captures/ (ebok.fr en direct, 6 déc. 2026)."""
import os

D = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(D, '..', 'remotion', 'public')
os.makedirs(os.path.join(D, 'slides'), exist_ok=True)


def F(p):
    return 'file://' + os.path.abspath(os.path.join(PUB, p))


def CAP(name):
    if name.startswith('l-'):
        return 'file://' + os.path.join(D, 'captures', name + '.png')
    return F('v5/' + name + '.png')


LOGO = 'file://' + os.path.abspath(os.path.join(D, '..', '..', 'public', 'assets', 'logo.png'))

# Couleurs du site (styles.css, thème clair)
PAPIER, SABLE, ENCRE, GRIS, BX, BX_FONCE = '#F1EDE4', '#E7DFCF', '#211F1B', '#6B645A', '#9B1C2C', '#7E1523'

HEAD = f'''<!doctype html><html lang="fr"><head><meta charset="utf-8"><style>
@font-face{{font-family:Unbounded;font-weight:300;src:url({F('fonts/unbounded-latin-300-normal.woff2')})}}
@font-face{{font-family:Unbounded;font-weight:600;src:url({F('fonts/unbounded-latin-600-normal.woff2')})}}
@font-face{{font-family:Archivo;font-weight:500;src:url({F('fonts/archivo-500.woff2')})}}
@font-face{{font-family:Archivo;font-weight:700;src:url({F('fonts/archivo-700.woff2')})}}
@font-face{{font-family:JBM;font-weight:400 700;src:url({F('fonts/jbm-700.woff2')})}}
@font-face{{font-family:Tag;src:url({F('fonts/sedgwick.woff2')})}}
*{{box-sizing:border-box}}
body{{margin:0;width:1080px;height:1350px;overflow:hidden;position:relative;background:{PAPIER};color:{ENCRE};font-family:Archivo,sans-serif;font-weight:500}}
body.bx{{background:{BX};color:{PAPIER}}}
.barre{{position:absolute;left:80px;right:80px;top:64px;display:flex;justify-content:space-between;align-items:center;font:700 24px JBM,monospace;color:{GRIS}}}
.bx .barre{{color:rgba(241,237,228,.72)}}
.compteur{{display:flex;align-items:center;gap:12px}}
.pin{{display:inline-block;width:18px;height:18px;border-radius:5px;background:{BX}}}
.bx .pin{{background:{PAPIER}}}
.haut{{position:absolute;left:80px;right:80px;top:96px}}
h1{{margin:0;font:600 66px/1.1 Unbounded,sans-serif;letter-spacing:-.02em}}
h1 em{{font-style:normal;color:{BX}}}
.bx h1 em{{color:#F4C9C4}}
.sous{{margin:28px 0 0;font:500 32px/1.42 Archivo;color:{GRIS};max-width:860px}}
.bx .sous{{color:rgba(241,237,228,.82)}}
.tel{{position:absolute;border-radius:60px;background:#1B1917;padding:10px;box-shadow:0 30px 70px rgba(33,31,27,.22),0 2px 6px rgba(33,31,27,.18)}}
.bx .tel{{box-shadow:0 30px 70px rgba(30,4,8,.45)}}
.ecran{{position:relative;width:100%;height:100%;border-radius:50px;overflow:hidden;background:{PAPIER}}}
.ecran img{{position:absolute;left:0;width:100%}}
.cadre{{position:absolute;border:4px solid {BX};border-radius:16px}}
.note{{position:absolute;left:80px;width:330px;font:500 27px/1.3 Archivo;color:{ENCRE}}}
.note b{{display:block;font:700 22px JBM,monospace;color:{BX};margin-bottom:6px}}
.trait{{position:absolute;height:3px;background:{BX}}}
.mention{{position:absolute;left:80px;bottom:52px;width:320px;line-height:1.4;font:400 20px JBM,monospace;color:{GRIS}}}
.logo{{height:64px}}
.tag{{font-family:Tag,cursive;color:{BX};line-height:1}}
</style></head>'''


def tel(img, left, top, w, dy=0, cadres=(), notes=()):
    """Téléphone avec capture. dy, cadres et notes en px CSS de la capture (largeur 390).
    cadres : (x, y, l, h) ; notes : (y_capture, titre, texte) → note à gauche reliée au cadre."""
    k = (w - 20) / 390
    ox, oy = left + 10, top + 10
    h = int(844 * k) + 20
    c = ''.join(
        f'<div class="cadre" style="left:{(x - 6) * k:.0f}px;top:{(y - 6 - dy) * k:.0f}px;'
        f'width:{(l + 12) * k:.0f}px;height:{(hh + 12) * k:.0f}px"></div>' for x, y, l, hh in cadres)
    n = ''
    for yc, titre, texte in notes:
        ys = oy + (yc - dy) * k
        n += (f'<div class="note" style="top:{ys - 22:.0f}px"><b>{titre}</b>{texte}</div>'
              f'<div class="trait" style="left:{80 + 330 - 10}px;top:{ys - 14:.0f}px;width:{ox - 400 + 24:.0f}px"></div>')
    return (f'<div class="tel" style="left:{left}px;top:{top}px;width:{w}px;height:{h}px">'
            f'<div class="ecran"><img src="{CAP(img)}" style="top:{-dy * k:.0f}px">{c}</div></div>{n}')


def barre(serie, i, n):
    # Bandeau du haut retiré (peu lisible sur téléphone, doublon avec Instagram)
    return ''


def page(corps, bx=False):
    return HEAD + f'<body class="{"bx" if bx else ""}">{corps}</body></html>'


def contenu(serie, i, n, titre, sous, telephone, mention=''):
    m = f'<div class="mention">{mention}</div>' if mention else ''
    return page(barre(serie, i, n) + f'<div class="haut"><h1>{titre}</h1><p class="sous">{sous}</p></div>' + telephone + m)


def couverture(serie, i, titre, sous, visuel):
    return page(f'''<div class="haut" style="top:110px"><h1 style="font-size:84px;line-height:1.06">{titre}</h1><p class="sous" style="font-size:34px">{sous}</p></div>
{visuel}''', bx=True)


def couverture_carte(public, phrase):
    """Couverture V2 : la carte de l'intro du site (10 villes qui vibrent) et son carton
    « EBOK · L'agenda du basket / Partout où ça game ! », puis le public du carrousel."""
    carte = 'file://' + os.path.join(D, 'captures', 'carte-villes-reel.png')
    carton = 'file://' + os.path.join(D, 'captures', 'carton-partout.png')
    return page(f'''<img src="{carte}" style="position:absolute;left:119px;top:26px;width:842px">
<img src="{carton}" style="position:absolute;left:54px;top:800px;width:972px">
<div style="position:absolute;left:0;right:0;top:1140px;text-align:center">
<span style="display:inline-block;background:{BX};color:{PAPIER};font:700 30px JBM,monospace;letter-spacing:.14em;padding:12px 26px 13px;border-radius:14px">{public}</span>
<div style="margin-top:22px;font:700 38px/1.25 Archivo;color:{ENCRE}">{phrase}</div></div>
<div style="position:absolute;right:64px;bottom:44px;font:700 24px JBM,monospace;color:{GRIS}">GLISSE →</div>''')


def couverture_carte_v3():
    """Couverture V3 : comme la V2, avec seulement « ebok.fr » dans le cadre bordeaux."""
    carte = 'file://' + os.path.join(D, 'captures', 'carte-villes-reel.png')
    carton = 'file://' + os.path.join(D, 'captures', 'carton-partout.png')
    return page(f'''<img src="{carte}" style="position:absolute;left:119px;top:40px;width:842px">
<img src="{carton}" style="position:absolute;left:54px;top:820px;width:972px">
<div style="position:absolute;left:0;right:0;top:1168px;text-align:center">
<span style="display:inline-block;background:{BX};color:{PAPIER};font:700 44px JBM,monospace;letter-spacing:.06em;padding:16px 40px 18px;border-radius:18px">ebok.fr</span></div>
<div style="position:absolute;right:64px;bottom:44px;font:700 24px JBM,monospace;color:{GRIS}">GLISSE →</div>''')


def couverture_carte_v4():
    """Couverture V4 : le cadre bordeaux porte le logo EBOK et « ebok.fr »."""
    return couverture_carte_v3().replace(
        '<span style="display:inline-block;background:' + BX + ';color:' + PAPIER + ';font:700 44px JBM,monospace;letter-spacing:.06em;padding:16px 40px 18px;border-radius:18px">ebok.fr</span>',
        f'<span style="display:inline-flex;align-items:center;gap:28px;background:{BX};padding:16px 34px 16px 18px;border-radius:44px 10px 44px 10px">'
        f'<img src="{LOGO}" style="height:84px;display:block"><span style="font:700 46px JBM,monospace;color:{PAPIER};letter-spacing:.04em">ebok.fr</span></span>')


def couverture_carte_v5():
    """Couverture V5 : « EBOK.FR » seul, dans un cadre bordeaux à la forme du logo
    (angles arrondis en haut à gauche et en bas à droite, droits aux deux autres)."""
    impact = F('fonts/Impact.ttf')
    return couverture_carte_v3().replace(
        '<span style="display:inline-block;background:' + BX + ';color:' + PAPIER + ';font:700 44px JBM,monospace;letter-spacing:.06em;padding:16px 40px 18px;border-radius:18px">ebok.fr</span>',
        f'<style>@font-face{{font-family:ImpactEbok;src:url({impact})}}</style>'
        f'<span style="display:inline-block;background:{BX};color:{PAPIER};font:64px/1 ImpactEbok,Impact,sans-serif;letter-spacing:.02em;padding:18px 48px 20px;border-radius:40px 0 40px 0">EBOK.FR</span>')


def fin(serie, i, n, titre, lignes, visuel):
    li = ''.join(f'<div style="display:flex;gap:18px;align-items:center;margin-top:18px"><span class="pin"></span>{t}</div>' for t in lignes)
    return page(barre(serie, i, n) + f'''<div class="haut"><div class="tag" style="font-size:112px">Partout où<br>ça game !</div>
<h1 style="margin-top:56px;font-size:54px">{titre}</h1>
<div style="margin-top:28px;font:500 32px Archivo">{li}</div>
</div><div style="position:absolute;left:80px;bottom:80px"><img class="logo" src="{LOGO}">
<div style="margin-top:24px;font:700 30px JBM,monospace">ebok.fr · lien en bio</div></div>{visuel}''')


def affiche(src, left, top, w, rot, pointe=True):
    p = (f'<span style="position:absolute;left:50%;top:-9px;margin-left:-9px;width:18px;height:18px;'
         f'border-radius:5px;background:{BX}"></span>') if pointe else ''
    return (f'<div style="position:absolute;left:{left}px;top:{top}px;width:{w}px;transform:rotate({rot}deg);'
            f'box-shadow:0 10px 24px rgba(33,31,27,.2)"><img src="{src}" style="display:block;width:100%">{p}</div>')


AFF = lambda n: F('v5/aff/' + n)
COURCUTS = F('v5/p-courcuts.jpg')
S = {}

# ───────────────────────── 1. Présentation générale (6) ─────────────────────────
N = 6
S['a-01'] = couverture('Présentation', 1,
    'Tout le basket français sur une seule carte',
    'Tournois, camps, stages, détections. Trouve-les, publie les tiens.',
    tel('l-home', 250, 600, 580, dy=60))

barres = ''.join(
    f'<div style="position:relative;margin-top:30px;font:500 44px Archivo;color:{GRIS};display:inline-block">{t}'
    f'<span style="position:absolute;left:-6px;right:-6px;top:52%;height:5px;background:{BX};transform:rotate({r}deg)"></span></div><br>'
    for t, r in [('La story qui disparaît en 24 h', -1.5), ('Le groupe WhatsApp du club', 1), ("L'affiche scotchée au gymnase", -1),
                 ('Le post Facebook d’il y a trois semaines', 1.2), ('Le bouche-à-oreille', -0.8)])
S['a-02'] = page(barre('Présentation', 2, N) + f'''<div class="haut"><h1>Un tournoi, un camp, une détection&nbsp;:<br><em>l’info est partout, donc nulle part</em></h1>
<div style="margin-top:56px">{barres}</div>
<div style="position:absolute;left:0;top:930px;font:600 46px/1.2 Unbounded">Sur EBOK, tout est<br><em style="font-style:normal;color:{BX}">au même endroit.</em></div></div>''')

S['a-03'] = contenu('Présentation', 3, N,
    'Une carte de France,<br><em>plus de 90 événements</em>',
    'Chaque carré est un event. Touche une ville, tu vois tout ce qui se passe autour.',
    tel('l-home', 440, 520, 560, dy=250, cadres=[(116, 476, 32, 26), (20, 712, 140, 34)],
        notes=[(489, 'Bordeaux', 'COURCUTS Showcase, 2 et 3 janvier'), (729, 'Le 6 décembre', '93 événements en ligne')]))

mur = (affiche(COURCUTS, 90, 520, 300, -2) + affiche(AFF('12.jpg'), 410, 500, 270, 1.5) + affiche(AFF('10.jpg'), 700, 530, 290, -1)
       + affiche(AFF('6.jpg'), 70, 880, 290, 1.2) + affiche(AFF('11.jpg'), 395, 860, 290, -1.5) + affiche(AFF('7.jpg'), 710, 890, 280, 2))
S['a-04'] = page(barre('Présentation', 4, N) + f'''<div class="haut"><h1>Tournois, camps, stages,<br><em>3x3, détections</em></h1>
<p class="sous">Publiés par les clubs, les coachs et les organisateurs, partout en France.</p></div>{mur}''')


def colonne(left, titre, lignes, fond):
    li = ''.join(f'<div style="display:flex;gap:16px;margin-top:26px"><span class="pin" style="flex:none;margin-top:8px"></span><span>{t}</span></div>' for t in lignes)
    return (f'<div style="position:absolute;left:{left}px;top:520px;width:444px;height:620px;border-radius:24px;background:{fond};padding:44px 40px">'
            f'<div style="font:600 44px Unbounded">{titre}</div><div style="margin-top:14px;font:500 31px/1.35 Archivo">{li}</div></div>')


S['a-05'] = page(barre('Présentation', 5, N) + f'''<div class="haut"><h1>Tu joues ou<br><em>tu organises&nbsp;?</em></h1>
<p class="sous">EBOK sert aux deux. Et c’est gratuit dans les deux cas.</p></div>
{colonne(80, 'Tu joues', ['Trouve un event près de chez toi', 'Enregistre-le, crée une alerte', 'Inscris-toi en direct sur la fiche'], SABLE)}
{colonne(556, 'Tu organises', ['Publie ton event avec ton affiche', 'Reçois et valide les inscriptions', 'Écris à tous tes inscrits'], SABLE)}
<div class="mention">Le détail dans nos deux prochains posts</div>''')

S['a-06'] = fin('Présentation', 6, N, 'Ton agenda basket,<br>sur ebok.fr',
    ['Gratuit', 'Rien à télécharger, ça marche sur ton téléphone'],
    tel('l-fiche', 600, 700, 440, dy=0))

# ───────────────────────────── 2. Joueurs (7) ─────────────────────────────
N = 7
S['b-01'] = couverture('Joueurs', 2,
    'Trouve ton prochain tournoi, camp ou détection',
    'Près de chez toi, à ton niveau, avec toutes les infos.',
    affiche(COURCUTS, 90, 700, 460, -3, pointe=False) + tel('l-fiche', 560, 620, 440, dy=0))

S['b-01-V2'] = couverture_carte('JOUEURS', 'Trouve ton prochain tournoi, camp ou détection')

S['b-01-V3'] = couverture_carte_v3()
S['b-01-V4'] = couverture_carte_v4()
S['b-01-V5'] = couverture_carte_v5()

S['b-02'] = contenu('Joueurs', 2, N,
    'Tape ce que<br><em>tu cherches</em>',
    '«&nbsp;détection&nbsp;», «&nbsp;camp à Lyon en juillet&nbsp;», une ville, une date.',
    tel('p-recherche-tape', 440, 480, 560, dy=20, cadres=[(28, 168, 334, 160)],
        notes=[(240, 'En direct', 'Les prochaines dates s’affichent pendant que tu tapes')]))

S['b-03'] = contenu('Joueurs', 3, N,
    'Ou pars<br><em>de la carte</em>',
    'Touche ta zone&nbsp;: les events autour s’affichent avec leur affiche et leurs dates.',
    tel('p-map-apercu', 440, 480, 560, dy=180, cadres=[(16, 508, 358, 196)],
        notes=[(600, 'Autour de Bordeaux', '5 événements, dont 3 détections')]))

S['b-04'] = contenu('Joueurs', 4, N,
    'Toutes les infos<br><em>sur une fiche</em>',
    'Exemple&nbsp;: COURCUTS Showcase, la détection de Bordeaux.',
    tel('p-fiche-infos', 440, 440, 560, dy=40,
        cadres=[(64, 200, 230, 50), (64, 380, 120, 46), (64, 444, 290, 46)],
        notes=[(222, 'Dates', '2 et 3 janvier 2027'), (400, 'Prix', '89 € sur inscription'), (466, 'Public', 'U15 à U21, 30 places')]))

S['b-05'] = contenu('Joueurs', 5, N,
    'Tu t’inscris<br><em>en direct</em>',
    'Ta fiche joueur remplit le formulaire. L’organisateur valide, tu reçois un e-mail.',
    tel('insc-1', 440, 470, 560, dy=40, cadres=[(40, 168, 310, 60)],
        notes=[(196, 'Gain de temps', 'Club, poste, taille, vidéo&nbsp;: déjà rempli')]))

S['b-06'] = contenu('Joueurs', 6, N,
    'Crée une alerte,<br><em>ne rate plus rien</em>',
    'Ta région, le type d’event, ton âge. Dès qu’un event correspond, tu es prévenu.',
    tel('p-alerte', 260, 500, 560, dy=40))

S['b-07'] = contenu('Joueurs', 7, N,
    'Tout est<br><em>dans ton compte</em>',
    'Tes inscriptions, tes favoris et tes alertes, au même endroit. Le compte est gratuit.',
    tel('mes-valide', 440, 440, 560, dy=120, cadres=[(4, 246, 382, 34), (40, 536, 140, 136)],
        notes=[(262, 'Mes événements', 'Favoris, alertes, inscriptions'), (604, 'Jour J', 'Ton QR code d’entrée, prêt à montrer')]))

S['b-08'] = fin('Joueurs', 8, N, 'Ton prochain event<br>t’attend sur ebok.fr',
    ['Gratuit', 'Recherche, carte, alertes, inscriptions'],
    tel('l-home', 600, 700, 440, dy=0))

# ─────────────────────────── 3. Organisateurs (7) ───────────────────────────
N = 7
DEMO = 'Démo&nbsp;: camp et inscrits fictifs'
S['c-01'] = couverture('Organisateurs', 3,
    'Ton affiche suffit pour publier ton event',
    'Puis tu gères tes inscriptions au même endroit. Gratuitement.',
    tel('p-publier-rempli', 250, 620, 580, dy=236))

S['c-01-V2'] = couverture_carte('ORGANISATEURS', 'Ton affiche suffit pour publier ton event')

S['c-01-V3'] = couverture_carte_v3()
S['c-01-V4'] = couverture_carte_v4()
S['c-01-V5'] = couverture_carte_v5()

S['c-02'] = contenu('Organisateurs', 2, N,
    'Envoie ton affiche<br><em>ou ton lien</em>',
    'L’IA lit les infos et remplit la fiche. Tu n’as plus qu’à vérifier.',
    tel('p-publier-depart', 440, 470, 560, dy=110, cadres=[(28, 506, 334, 134)],
        notes=[(572, 'Environ 20 secondes', 'Dates, lieu, prix, public&nbsp;: tout est rempli')]))

S['c-03'] = contenu('Organisateurs', 3, N,
    'Tu relis,<br><em>tu publies</em>',
    'Ta fiche apparaît sur la carte, dans la recherche et dans les alertes des joueurs.',
    tel('p-publier-rempli', 260, 480, 560, dy=150))

S['c-04'] = contenu('Organisateurs', 4, N,
    'Les inscriptions<br><em>arrivent chez toi</em>',
    'Tu valides, tu suis les paiements, tu vois ce qui reste à traiter.',
    tel('p-orga-dash', 440, 460, 560, dy=230, cadres=[(26, 612, 162, 110), (200, 612, 162, 110)],
        notes=[(650, 'Validées', '9 inscrits sur 48 places'), (720, 'À traiter', '3 demandes en attente')]),
    mention=DEMO)

S['c-05'] = contenu('Organisateurs', 5, N,
    'Les documents<br><em>sans les courir</em>',
    'Autorisation parentale, droit à l’image&nbsp;: les familles les déposent en ligne, tu les valides.',
    tel('p-orga-docs', 440, 460, 560, dy=150, cadres=[(16, 270, 358, 162)],
        notes=[(330, 'Suivi', 'Reçu, validé, à refaire&nbsp;: tu vois où en est chaque dossier')]),
    mention='EBOK ne garde pas les fichiers&nbsp;: effacés 14 jours après envoi')

S['c-06'] = contenu('Organisateurs', 5, N,
    'Un message à<br><em>tous tes inscrits</em>',
    'Tu choisis qui le reçoit, ça part directement dans leur boîte mail.',
    tel('p-orga-message', 440, 460, 560, dy=110, cadres=[(26, 240, 338, 220)],
        notes=[(300, 'Destinataires', 'Validés, en attente, par catégorie')]),
    mention=DEMO)

S['c-07'] = contenu('Organisateurs', 6, N,
    'Le jour J,<br><em>pointage au QR code</em>',
    'La veille, un rappel part tout seul. Ta liste s’exporte en Excel, PDF ou CSV.',
    tel('p-orga-jourj', 440, 460, 560, dy=150, cadres=[(26, 204, 140, 50)],
        notes=[(228, 'En direct', '5 présents sur 9 attendus')]),
    mention=DEMO)

S['c-08'] = fin('Organisateurs', 7, N, 'Publie ton premier<br>event sur ebok.fr',
    ['Gratuit, sans abonnement', 'Bouton «&nbsp;Publier&nbsp;» en bas de l’écran'],
    tel('p-publier-depart', 600, 700, 440, dy=0))

for nom, html in S.items():
    with open(os.path.join(D, 'slides', nom + '.html'), 'w') as f:
        f.write(html)
print(len(S), 'slides')
