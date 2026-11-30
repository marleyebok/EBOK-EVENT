// Captures côté joueur pour le carrousel « Joueurs » (390x844 @3x).
// Usage : node capture-joueur.js <dossier de sortie>
const { chromium } = require('playwright'); const fs = require('fs');
const { EV } = JSON.parse(fs.readFileSync(__dirname + '/seed-camp.json', 'utf8'));
const OUT = process.argv[2];
const COURCUTS = '10fd2fb9-6491-4d5e-b1a9-4a63f4cc7b88', QUANRISE = 'e72afa01-bcb8-4998-abd1-7c9c72c8c4d1';
const API = 'http://127.0.0.1:8790';
const call = async (uid, method, path, body) => {
  const r = await fetch(API + path, { method, headers: { 'x-test-uid': uid, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); if (r.status >= 400) console.log('ERR', method, path, r.status, t.slice(0, 200)); try { return JSON.parse(t); } catch { return t; }
};
(async () => {
  // Fiche joueur (démo)
  await call('joueur', 'POST', '/api/account', { action: 'saveProfile', profile: { espace: 'joueur', joueur: {
    naissance: '2011-04-12', sexe: 'Garçon', categorie: 'U15', taille: 178, poste: 'Meneur', niveau: 'Régional', maillot: 'M',
    tel: '06 12 34 56 78', responsable: { nom: 'Karim Joueur', tel: '06 98 76 54 32' } } } });
  const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'fr-FR' });
  await ctx.addCookies([{ name: 'test_uid', value: 'joueur', domain: '127.0.0.1', path: '/' }]);
  await ctx.addInitScript(() => { try { localStorage.setItem('ebok_intro_vue', '1'); } catch (e) {} });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
  await p.goto(API + '/'); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const d = await (await fetch('/api/account')).json(); window.EBOK.onAuthChanged({ uid: 'joueur', email: 'jade@demo.fr', displayName: 'Jade Joueur', getIdToken: async () => null }, d.profile, false); });
  await p.waitForTimeout(900); await p.evaluate(() => { if (typeof closeOnboarding === 'function') closeOnboarding(); });
  await p.addStyleTag({ content: '#ebokBandeau{display:none !important} html{scroll-snap-type:none !important}' });
  const shot = async (n) => { await p.waitForTimeout(600); await p.screenshot({ path: `${OUT}/${n}.png` }); };
  const box = (s) => p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; }, s);
  const L = {};
  // 1. Profil : fiche joueur
  await p.evaluate(() => showPage('profile')); await p.waitForTimeout(1500);
  await p.evaluate(() => { const e = document.getElementById('ficheJoueur') || document.querySelector('[id*="ficheJoueur"], .fiche-joueur'); if (e) { e.scrollIntoView({ block: 'start' }); scrollBy(0, -80); } });
  await shot('p-j-profil'); L.profil = await box('#ficheJoueur');
  // 2. Favoris : 3 événements enregistrés
  for (const id of [COURCUTS, QUANRISE, EV]) await p.evaluate(id => toggleFav(id), id);
  await p.waitForTimeout(800);
  await p.evaluate(() => { window.mesOnglet = 'favoris'; showPage('mes'); }); await p.waitForTimeout(1800); await p.evaluate(() => scrollTo(0, 0));
  await shot('p-j-favoris');
  // 3. Fiche du camp puis formulaire d'inscription prérempli
  await p.evaluate(id => openEvent(id), EV); await p.waitForTimeout(2000); await p.evaluate(() => scrollTo(0, 0));
  await shot('p-j-fiche-camp');
  await p.click('#btnInscEbok'); await p.waitForTimeout(1400);
  await shot('p-j-insc'); L.insc = await box('#inscModal .edit-box');
  await p.evaluate(() => { const b = document.querySelector('#inscModal .edit-box'); if (b) b.scrollTop = 380; }); await p.waitForTimeout(400);
  await shot('p-j-insc2');
  // remplit ce que la fiche ne couvre pas, puis envoie
  await p.evaluate(() => { const t = document.querySelector('input[name=fmTarif]'); if (t) t.click(); const r = document.getElementById('fmRepasChoix'); if (r) { r.value = 'Pension complète'; r.dispatchEvent(new Event('change')); } const h = document.querySelector('input[name=fmHeb][value=pensionnaire]'); if (h) h.click(); });
  await p.click('#inscSubmit').catch(() => {}); await p.waitForTimeout(1800);
  const mine = await p.evaluate(async () => (await (await fetch('/api/events?r=insc&mine=1')).json()).inscriptions || []);
  const ins = mine.find(i => i.event === undefined || true);
  console.log('inscriptions du joueur :', mine.length, mine[0] && mine[0].statut);
  if (mine[0]) await call('orga', 'PATCH', '/api/events?r=insc&id=' + mine[0].id, { statut: 'validee' });
  // 4. Mes inscriptions : statut + QR code
  await p.evaluate(() => { window.mesOnglet = 'inscriptions'; showPage('mes'); }); await p.waitForTimeout(1800);
  await p.evaluate(() => scrollTo(0, 0)); await shot('p-j-mes-insc');
  await p.evaluate(() => { const e = document.querySelector('.mi-qr-img'); if (e) e.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(500);
  await shot('p-j-qr'); L.qr = await box('.mi-qr-img');
  fs.writeFileSync(OUT + '/layout-joueur.json', JSON.stringify(L, null, 1));
  console.log(JSON.stringify(L), 'erreurs', errs); await b.close();
})();
