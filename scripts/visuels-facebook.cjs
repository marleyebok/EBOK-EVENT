// Génère les visuels de la page Facebook EBOK (reseaux/facebook/*.png).
// Usage : node scripts/visuels-facebook.cjs
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const src = fs.readFileSync(path.join(__dirname, '../public/js/france-map.js'), 'utf8');
const REGIONS = new Function(src + '; return FRANCE_REGIONS;')();
const OUT = path.join(__dirname, '../reseaux/facebook');

const BORDEAUX = '#9B1C2C', CREME = '#F4F0E7', ENCRE = '#1B1B1E';
const FONTS = '<link href="https://fonts.googleapis.com/css2?family=Anton&family=Space+Mono:wght@700&family=Archivo:wght@500;700&display=swap" rel="stylesheet">';
// Villes épinglées (repère SVG 640 x 633 de la carte du site)
const PINS = [[329,146],[372,48],[160,205],[505,180],[398,300],[205,378],[262,437],[452,372],[335,452],[470,440],[601,552],[250,300]];

function carte({ fill, stroke, pin, halo }) {
  const paths = REGIONS.map(r => `<path d="${r.d}" fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>`).join('');
  const pins = PINS.map(([x, y], i) => i === 8
    ? `<circle cx="${x}" cy="${y}" r="16" fill="${halo}"/><circle cx="${x}" cy="${y}" r="7" fill="${pin}"/>`
    : `<circle cx="${x}" cy="${y}" r="5" fill="${pin}"/>`).join('');
  return `<svg viewBox="0 0 640 633" xmlns="http://www.w3.org/2000/svg">${paths}${pins}</svg>`;
}

function logo(h) { // bloc logo EBOK | L'AGENDA DU BASKET, hauteur h
  return `<div class="logo" style="--h:${h}px"><span class="l1">EBOK</span><span class="l2">L'AGENDA<br>DU BASKET</span></div>`;
}

const BASE = `*{margin:0;box-sizing:border-box}body{width:var(--w);height:var(--hh);overflow:hidden;font-family:Archivo,sans-serif}
.logo{display:inline-flex;height:var(--h);border:calc(var(--h)*.04) solid ${BORDEAUX};border-radius:calc(var(--h)*.45) calc(var(--h)*.08) calc(var(--h)*.45) calc(var(--h)*.08);overflow:hidden;background:#fff}
.logo .l1{background:${BORDEAUX};color:#fff;font-family:Anton;font-size:calc(var(--h)*.82);line-height:var(--h);padding:0 calc(var(--h)*.32) 0 calc(var(--h)*.38);border-radius:0 0 calc(var(--h)*.45) 0}
.logo .l2{color:${BORDEAUX};font-family:Anton;font-size:calc(var(--h)*.34);line-height:1.05;padding:0 calc(var(--h)*.3) 0 calc(var(--h)*.22);display:flex;align-items:center}
.mono{font-family:'Space Mono',monospace;letter-spacing:.28em;text-transform:uppercase}`;

const VISUELS = {
  // Photo de profil : le bloc EBOK du logo (arrondi en haut à gauche et en bas à droite,
  // angles droits ailleurs), centré sur fond blanc. Facebook rogne en cercle : le bloc y tient.
  'photo-profil': [1080, 1080, `
    body{background:#fff;display:flex;align-items:center;justify-content:center}
    img{width:820px;display:block}`,
    `<img src="data:image/png;base64,${fs.readFileSync(path.join(__dirname, '../public/assets/logo-ebok-source.png')).toString('base64')}">`],

  // Variante : la forme seule, pleine, avec le E (comme l'icône du site), aux couleurs du logo.
  'photo-profil-variante-e': [1080, 1080, `
    body{background:#fff;display:flex;align-items:center;justify-content:center}
    .forme{width:700px;height:640px;background:${BORDEAUX};border-radius:300px 14px 300px 14px;
      display:flex;align-items:center;justify-content:center;color:#fff;font-family:Anton;font-size:520px;line-height:1;padding-bottom:10px}`,
    `<div class="forme">E</div>`],

  // Couverture 1640 x 924 : le bureau rogne haut et bas (bande utile de 624 px au centre),
  // le mobile montre tout. Rien d'important en bas à gauche (photo de profil).
  'couverture': [1640, 924, `
    body{background:${CREME};position:relative}
    .bande{position:absolute;left:0;top:0;bottom:0;width:22px;background:${BORDEAUX}}
    .txt{position:absolute;left:120px;top:190px}
    h1{font-family:Anton;font-weight:400;font-size:92px;line-height:1.02;color:${ENCRE};margin-top:44px}
    h1 em{font-style:normal;color:${BORDEAUX}}
    .types{font-size:22px;color:#6B665C;margin-top:34px}
    .url{font-size:30px;color:${BORDEAUX};margin-top:30px}
    .map{position:absolute;right:90px;top:112px;width:720px;height:712px}
    .map svg{width:100%;height:100%}`,
    `<div class="bande"></div>
     <div class="txt">${logo(110)}
       <h1>TOUS LES EVENTS<br>DU BASKET FRANCOPHONE<br><em>SUR UNE SEULE CARTE</em></h1>
       <div class="types mono">Tournois · Camps · Stages · 3x3 · Détections</div>
       <div class="url mono">ebok.fr</div></div>
     <div class="map">${carte({ fill: '#EFE6DA', stroke: '#B5616B', pin: BORDEAUX, halo: 'rgba(155,28,44,.22)' })}</div>`],

  // Publication de lancement (format portrait 4:5, le plus visible dans le fil)
  'post-lancement': [1080, 1350, `
    body{background:${BORDEAUX};color:#fff;position:relative;padding:90px}
    .k{font-size:26px;color:${CREME};opacity:.85}
    h1{font-family:Anton;font-weight:400;font-size:118px;line-height:1;margin-top:28px}
    h1 em{font-style:normal;color:#FFD6D0}
    .map{position:absolute;right:40px;bottom:150px;width:620px;height:613px;opacity:.95}
    .map svg{width:100%;height:100%}
    .pied{position:absolute;left:90px;bottom:90px;right:90px;display:flex;justify-content:space-between;align-items:flex-end}
    .url{font-family:Anton;font-size:84px;line-height:1}
    .types{font-size:20px;line-height:1.9;text-align:right;color:${CREME}}`,
    `<div class="k mono">Nouveau · ebok.fr</div>
     <h1>L'AGENDA<br>DU BASKET<br><em>EST EN LIGNE</em></h1>
     <div class="map">${carte({ fill: 'rgba(255,255,255,.08)', stroke: 'rgba(255,255,255,.45)', pin: '#fff', halo: 'rgba(255,255,255,.3)' })}</div>
     <div class="pied"><div class="url">EBOK.FR</div><div class="types mono">Tournois<br>Camps · Stages<br>3x3 · Détections</div></div>`],

  // Visuel carré pour les groupes : l'appel aux organisateurs
  'post-organisateurs': [1080, 1080, `
    body{background:${CREME};color:${ENCRE};position:relative;padding:90px}
    .bande{position:absolute;left:0;top:0;bottom:0;width:22px;background:${BORDEAUX}}
    h1{font-family:Anton;font-weight:400;font-size:112px;line-height:1.02;margin-top:70px}
    h1 em{font-style:normal;color:${BORDEAUX}}
    p{font-size:38px;line-height:1.35;margin-top:36px;color:#3A3834;max-width:820px}
    .url{position:absolute;left:90px;bottom:90px;font-family:Anton;font-size:72px;color:${BORDEAUX}}
    .pin{position:absolute;right:90px;bottom:84px;width:150px}`,
    `<div class="bande"></div>${logo(96)}
     <h1>TU ORGANISES<br>UN TOURNOI,<br><em>UN CAMP, UN STAGE ?</em></h1>
     <p>Publie-le sur la carte du basket francophone et fais-le connaître aux joueurs, parents et coachs.</p>
     <div class="url">EBOK.FR</div>
     <svg class="pin" viewBox="0 0 24 24"><path fill="${BORDEAUX}" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>`],
};

(async () => {
  const browser = await chromium.launch();
  for (const [nom, [w, h, css, html]] of Object.entries(VISUELS)) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.setContent(`<!DOCTYPE html><html><head><meta charset="utf-8">${FONTS}<style>:root{--w:${w}px;--hh:${h}px}${BASE}${css}</style></head><body>${html}</body></html>`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(OUT, `${nom}.png`) });
    console.log('ok', nom);
  }
  await browser.close();
})();
