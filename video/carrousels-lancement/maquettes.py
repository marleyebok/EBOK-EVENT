"""5 pistes de couverture pour distinguer « Joueurs » et « Organisateurs » d'un coup d'œil.
python3 maquettes.py → maquettes/*.html ; rendu : node rendre.cjs maquettes"""
import os
import generer as g

D = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(D, 'maquettes')
os.makedirs(OUT, exist_ok=True)
NUIT = '#1A1816'


def page(corps, fond, couleur=g.PAPIER):
    return g.HEAD + f'<body style="background:{fond};color:{couleur}">{corps}</body></html>'


def sous(t, c='rgba(241,237,228,.85)', top=None, bottom=None):
    pos = f'top:{top}px' if top is not None else f'bottom:{bottom}px'
    return f'<p style="position:absolute;left:80px;right:80px;{pos};margin:0;font:500 36px/1.35 Archivo;color:{c}">{t}</p>'


BALLON = '''<svg viewBox="0 0 100 100" fill="none" stroke="{c}" stroke-width="3.2" stroke-linecap="round">
<circle cx="50" cy="50" r="44"/><path d="M6 50h88M50 6v88"/><path d="M19 19c14 12 14 50 0 62M81 19c-14 12-14 50 0 62"/></svg>'''
PLANCHE = '''<svg viewBox="0 0 100 100" fill="none" stroke="{c}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
<rect x="18" y="12" width="64" height="82" rx="7"/><rect x="36" y="6" width="28" height="14" rx="4"/>
<path d="M30 40l5 5 9-10M52 41h18M30 60l5 5 9-10M52 61h18M30 80h40"/></svg>'''

M = {}

# 1. Le mot géant : on lit le public avant la phrase
M['1-joueurs'] = page(f'''<div style="position:absolute;left:60px;top:70px;font:600 158px/1 Unbounded;letter-spacing:-.04em">JOUEURS</div>
{sous('Trouve ton prochain tournoi, camp ou détection', top=280)}
{g.tel('l-fiche', 250, 470, 580)}''', g.BX)
M['1-orgas'] = page(f'''<div style="position:absolute;left:58px;top:84px;font:600 96px/1 Unbounded;letter-spacing:-.045em;color:#E8B4B0">ORGANISATEURS</div>
{sous('Ton affiche suffit pour publier ton event', top=240)}
{g.tel('p-orga-dash', 250, 430, 580, dy=200)}''', NUIT)

# 2. Deux mondes : l'affiche punaisée côté joueurs, l'écran de gestion côté orgas
M['2-joueurs'] = page(f'''<div class="tag" style="position:absolute;left:70px;top:70px;font-size:150px">Joueurs</div>
{g.affiche(g.COURCUTS, 150, 330, 780, -3)}
{sous('Ton prochain tournoi, camp ou détection est sur EBOK', c=g.ENCRE, bottom=60)}''', g.PAPIER, g.ENCRE)
M['2-orgas'] = page(f'''<div class="tag" style="position:absolute;left:70px;top:70px;font-size:150px;color:{g.PAPIER}">Organisateurs</div>
{g.tel('p-orga-liste', 210, 300, 660, dy=60, cadres=[(26, 92, 340, 60)])}''', NUIT)

# 3. La question : deux mots, un objet dessiné au trait (comme l'intro du site)
M['3-joueurs'] = page(f'''<div style="position:absolute;left:80px;top:90px;font:600 150px/1 Unbounded;letter-spacing:-.04em">Tu<br>joues&nbsp;?</div>
<div style="position:absolute;right:80px;top:470px;width:540px">{BALLON.format(c=g.PAPIER)}</div>
{sous('Trouve ton prochain tournoi, camp ou détection sur ebok.fr', bottom=80)}''', g.BX)
M['3-orgas'] = page(f'''<div style="position:absolute;left:80px;top:90px;font:600 128px/1.06 Unbounded;letter-spacing:-.04em">Tu<br>organises&nbsp;?</div>
<div style="position:absolute;right:80px;top:470px;width:540px">{PLANCHE.format(c='#E8B4B0')}</div>
{sous('Publie ton event avec ton affiche et gère tes inscriptions', bottom=80)}''', NUIT)

# 4. Le tableau de marque : chiffres de salle, lisibles de loin


def tableau(lignes, titre):
    li = ''.join(f'''<div style="display:flex;justify-content:space-between;align-items:baseline;padding:26px 0;border-top:2px solid rgba(241,237,228,.14)">
<span style="font:700 34px JBM,monospace;color:rgba(241,237,228,.6)">{a}</span>
<span style="font:700 {t}px JBM,monospace;color:#FFC93C;letter-spacing:-.02em">{b}</span></div>''' for a, b, t in lignes)
    return f'''<div style="position:absolute;left:80px;right:80px;top:90px;font:600 96px/1.02 Unbounded;letter-spacing:-.03em">{titre}</div>
<div style="position:absolute;left:80px;right:80px;top:470px">{li}</div>'''


M['4-joueurs'] = page(tableau([('Prochain event', '02–03 JANV', 76), ('Lieu', 'BORDEAUX', 76), ('Catégories', 'U15–U21', 76)], 'Côté<br>joueurs') +
                      sous('Trouve ton prochain tournoi, camp ou détection', bottom=80), NUIT)
M['4-orgas'] = page(tableau([('Inscrits', '09 / 48', 96), ('À traiter', '03', 96), ('Présents jour J', '05 / 09', 96)], 'Côté<br>orgas') +
                    sous('Publie ton event, gère tes inscriptions', bottom=80) +
                    '<div style="position:absolute;right:80px;bottom:40px;font:400 20px JBM,monospace;color:rgba(241,237,228,.5)">Démo</div>', NUIT)

# 5. L'épingle : le carré de la carte devient un badge géant


def epingle(mot, taille, fond, texte, rot):
    return (f'<div style="position:absolute;left:80px;top:90px;padding:28px 44px 34px;border-radius:40px;background:{fond};color:{texte};'
            f'transform:rotate({rot}deg);font:600 {taille}px/1 Unbounded;letter-spacing:-.04em;box-shadow:0 18px 40px rgba(0,0,0,.25)">{mot}</div>')


M['5-joueurs'] = page(g.tel('l-home', 250, 300, 580, dy=250) + epingle('Joueurs', 132, g.BX, g.PAPIER, -4), g.SABLE, g.ENCRE)
M['5-orgas'] = page(g.tel('p-publier-depart', 250, 300, 580, dy=110) + epingle('Orgas', 132, g.ENCRE, g.PAPIER, 4), g.SABLE, g.ENCRE)

for nom, html in M.items():
    with open(os.path.join(OUT, nom + '.html'), 'w') as f:
        f.write(html)
print(len(M), 'maquettes')
