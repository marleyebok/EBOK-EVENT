/* Couvertures des stories « à la une » d'Instagram, une par type d'événement.
   Images 1080 × 1920 (format story) ; Instagram les recadre en rond au centre,
   donc le pictogramme reste dans le disque central.

   Deux séries :
   - bordeaux : fond bordeaux de la marque, pictogramme crème (série homogène)
   - couleurs : fond crème, pictogramme dans la couleur du type sur la carte

   Lancer :  node scripts/couvertures-stories.mjs
   Sortie :  instagram/couvertures-stories/{bordeaux,couleurs}/NN-type.png      */
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
const SORTIE = join(RACINE, 'instagram', 'couvertures-stories');

const BORDEAUX = '#9B1C2C', CREME = '#F4F0E7';

/* Étoile à 5 branches centrée en (cx, cy). */
function etoile(cx, cy, R, r){
  const p = [];
  for(let i = 0; i < 10; i++){
    const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r : R;
    p.push(`${(cx + d * Math.cos(a)).toFixed(1)},${(cy + d * Math.sin(a)).toFixed(1)}`);
  }
  return `<polygon points="${p.join(' ')}"/>`;
}
/* Arc de cercle ouvert (angles en degrés, 0 = droite, sens horaire). */
function arc(cx, cy, r, de, a){
  const pt = (g) => [cx + r * Math.cos(g * Math.PI / 180), cy + r * Math.sin(g * Math.PI / 180)].map(v => v.toFixed(1));
  const [x1, y1] = pt(de), [x2, y2] = pt(a);
  return `<path d="M${x1} ${y1} A${r} ${r} 0 ${a - de > 180 ? 1 : 0} 1 ${x2} ${y2}"/>`;
}

/* Pictogrammes au trait, dessinés sur une grille 200 × 200. */
const PICTOS = {
  tournoi: `
    <path d="M62 38 H138 V84 C138 112 120 128 100 128 C80 128 62 112 62 84 Z"/>
    <path d="M62 52 H40 V66 C40 84 52 96 66 98"/><path d="M138 52 H160 V66 C160 84 148 96 134 98"/>
    <path d="M100 128 V150"/><rect x="74" y="150" width="52" height="20" rx="4"/>`,
  camp: `
    <path d="M28 162 L100 48 L172 162 Z"/><path d="M80 162 L100 116 L120 162"/>
    <path d="M100 48 V24 L124 32 L100 40"/><path d="M14 162 H186"/>`,
  stage: `<g transform="translate(100 100) scale(1.2) translate(-106 -114)" stroke-width="7.5">
    <circle cx="66" cy="128" r="40"/><path d="M66 88 V168"/><path d="M26 128 H106"/>
    <path d="M38 100 C52 116 52 140 38 156"/><path d="M94 100 C80 116 80 140 94 156"/>
    <path d="M120 168 L148 60 L176 168"/><path d="M110 168 H186"/>
    <path d="M131 128 H165"/><path d="M138.5 98 H157.5"/></g>`,
  detections: `
    <circle cx="86" cy="86" r="54"/><path d="M125 125 L168 168" stroke-width="16"/>
    ${etoile(86, 89, 28, 12)}`,
  '3x3': `<text x="100" y="121" text-anchor="middle" font-family="Unbounded" font-weight="800"
    font-size="54" letter-spacing="-2" fill="currentColor" stroke="none">3x3</text>
    <rect x="18" y="42" width="164" height="116" rx="22"/>`,
  voyage: `
    <path d="M100 24 C108 24 112 32 112 42 V82 L172 116 V134 L112 116 V150 L134 166 V180 L100 170 L66 180 V166 L88 150 V116 L28 134 V116 L88 82 V42 C88 32 92 24 100 24 Z"/>`,
  'match-pro': `
    <path d="M72 30 L42 44 L26 82 L50 92 L60 72 V172 H140 V72 L150 92 L174 82 L158 44 L128 30 C124 46 114 56 100 56 C86 56 76 46 72 30 Z"/>
    <path d="M86 98 H114"/><path d="M86 122 H114"/>`,
  show: `${etoile(100, 108, 72, 30)}<path d="M160 30 V54"/><path d="M148 42 H172"/><path d="M38 150 V166"/><path d="M30 158 H46"/>`,
  'clinic-coachs': `
    <rect x="46" y="38" width="108" height="140" rx="12"/><rect x="76" y="26" width="48" height="24" rx="6"/>
    <path d="M68 76 L88 96"/><path d="M88 76 L68 96"/><circle cx="128" cy="148" r="12"/>
    <path d="M82 110 C86 140 100 150 112 150"/><path d="M104 140 L113 150 L103 158"/>`,
  handibasket: `
    <circle cx="100" cy="34" r="14"/><path d="M100 58 V112 H142 L158 158"/><path d="M100 80 H134"/>
    ${arc(96, 140, 44, -40, 250)}`,
  divers: `
    <circle cx="100" cy="100" r="72"/><path d="M100 28 V172"/><path d="M28 100 H172"/>
    <path d="M50 48 C76 74 76 126 50 152"/><path d="M150 48 C124 74 124 126 150 152"/>`,
  agenda: `
    <rect x="30" y="46" width="140" height="128" rx="14"/><path d="M30 84 H170"/>
    <path d="M68 28 V60"/><path d="M132 28 V60"/>
    <circle cx="66" cy="112" r="5" fill="currentColor"/><circle cx="100" cy="112" r="5" fill="currentColor"/>
    <circle cx="134" cy="112" r="5" fill="currentColor"/><circle cx="66" cy="144" r="5" fill="currentColor"/>
    <circle cx="100" cy="144" r="5" fill="currentColor"/><circle cx="134" cy="144" r="5" fill="currentColor"/>`
};

/* Ordre = ordre conseillé dans le profil ; couleur = celle du type sur la carte (public/js/data.js). */
const TYPES = [
  ['agenda',        'Agenda',          BORDEAUX],
  ['camp',          'Camps',           '#1F8F6B'],
  ['tournoi',       'Tournois',        '#D9531E'],
  ['detections',    'Détections',      '#D97A10'],
  ['stage',         'Entraînements',          '#1B8AA0'],
  ['3x3',           '3x3',             '#3C8F45'],
  ['voyage',        'Voyages',         '#C9961A'],
  ['match-pro',     'Matchs pro',      '#A8283A'],
  ['show',          'Shows',           '#7759C2'],
  ['clinic-coachs', 'Clinics coachs',  '#2F6DB5'],
  ['handibasket',   'Handibasket',     '#8A3E9C'],
  ['divers',        'Divers',          '#6B7680']
];

function page(picto, fond, trait){
  return `<!doctype html><html><head><meta charset="utf-8">
  <link href="https://fonts.googleapis.com/css2?family=Unbounded:wght@800&display=block" rel="stylesheet">
  <style>html,body{margin:0;width:1080px;height:1920px;background:${fond};overflow:hidden}
  svg{position:absolute;left:290px;top:710px;width:500px;height:500px;color:${trait}}</style></head>
  <body><svg viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="9"
    stroke-linecap="round" stroke-linejoin="round">${PICTOS[picto]}</svg></body></html>`;
}

const navigateur = await chromium.launch();
const onglet = await navigateur.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
for(const [serie, style] of [['bordeaux', () => [BORDEAUX, CREME]], ['couleurs', (c) => [CREME, c]]]){
  mkdirSync(join(SORTIE, serie), { recursive: true });
  for(const [i, [cle, , couleur]] of TYPES.entries()){
    const [fond, trait] = style(couleur);
    await onglet.setContent(page(cle, fond, trait), { waitUntil: 'networkidle' });
    await onglet.evaluate(() => document.fonts.ready);
    const nom = `${String(i + 1).padStart(2, '0')}-${cle}.png`;
    await onglet.screenshot({ path: join(SORTIE, serie, nom) });
  }
}
/* Planche d'aperçu : chaque couverture vue en rond, comme sur le profil. */
const vignettes = (serie) => TYPES.map(([cle, nom], i) =>
  `<figure><img src="data:image/png;base64,${readFileSync(join(SORTIE, serie, `${String(i + 1).padStart(2, '0')}-${cle}.png`)).toString('base64')}"><figcaption>${nom}</figcaption></figure>`).join('');
await onglet.setViewportSize({ width: 1200, height: 800 });
await onglet.setContent(`<!doctype html><html><head><meta charset="utf-8">
  <style>body{margin:0;padding:40px;background:#fff;font:15px system-ui,sans-serif;color:#262626}
  h2{font:600 16px system-ui;margin:0 0 18px;color:#8e8e8e}
  .rang{display:flex;flex-wrap:wrap;gap:22px 18px;margin-bottom:44px}
  figure{margin:0;width:86px;text-align:center}
  img{width:78px;height:78px;object-fit:cover;object-position:center;border-radius:50%;
      outline:1px solid #dbdbdb;outline-offset:3px}
  figcaption{margin-top:9px;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}</style></head>
  <body><h2>Série bordeaux</h2><div class="rang">${vignettes('bordeaux')}</div>
  <h2>Série couleurs de la carte</h2><div class="rang">${vignettes('couleurs')}</div></body></html>`,
  { waitUntil: 'load' });
await onglet.screenshot({ path: join(SORTIE, 'apercu-profil.png'), fullPage: true, scale: 'device' });
await navigateur.close();
console.log('Couvertures écrites dans', SORTIE);
