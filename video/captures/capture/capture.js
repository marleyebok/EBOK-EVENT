// Captures des écrans EBOK (mobile 390x844 @3x) pour la vidéo promo.
// Usage : node capture.js <dossier de sortie> <seed.json>
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2];
const { EV, ids } = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
const L = {};
(async () => {
  const b = await chromium.launch(); const errs = [];
  const page = async (uid, email, name) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'fr-FR', timezoneId: 'Europe/Paris' });
    await ctx.addCookies([{ name: 'test_uid', value: uid, domain: '127.0.0.1', path: '/' }]);
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(uid + ' ' + e.message)); p.on('dialog', d => d.accept());
    return { p, go: async (url = '/') => {
      await p.goto('http://127.0.0.1:8790' + url); await p.waitForTimeout(2500);
      await p.evaluate(([uid, e, n]) => window.EBOK.onAuthChanged({ uid, email: e, displayName: n, getIdToken: async () => null }, {}, false), [uid, email, name]);
      await p.waitForTimeout(900);
      await p.evaluate(() => { if (typeof closeOnboarding === 'function') closeOnboarding(); });
      await p.evaluate(() => document.fonts.ready);
    } };
  };
  const box = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }, sel);
  const shot = async (p, name, sels = {}) => {
    await p.waitForTimeout(500);
    await p.screenshot({ path: `${OUT}/${name}.png` });
    L[name] = {};
    for (const [k, s] of Object.entries(sels)) L[name][k] = await box(p, s);
  };
  const el = async (p, sel, name) => { const loc = p.locator(sel + ' >> visible=true').first(); try { await loc.screenshot({ path: `${OUT}/${name}.png`, timeout: 8000 }); } catch (e) { errs.push('absent ' + sel); } };

  // 1. Accueil
  const V = await page('joueur', 'joueur@test.fr', 'Jade Joueuse'); await V.go(); const v = V.p;
  await shot(v, 'home', { search: '.hs-form', une: '.carousel-wrapper' });
  await v.$eval('#homeMapView', e => e.scrollIntoView({ block: 'center' })); await v.waitForTimeout(2500);
  await shot(v, 'map', { map: '#homeMapView', pin: `#homeMapView .pin[data-id="${EV}"]` });
  const card = `.event-card[data-id="${EV}"]`;
  const vis = await v.evaluate(s => { const e = [...document.querySelectorAll(s)].find(x => x.offsetParent); if (!e) return false; e.id = 'cibleAgenda'; e.scrollIntoView({ block: 'center' }); return true; }, card);
  if (vis) {
    await v.waitForTimeout(800);
    await shot(v, 'agenda', { card: '#cibleAgenda' });
    await el(v, '#cibleAgenda', 'agenda-card');
  } else errs.push('carte agenda absente');

  // 2. Fiche
  await v.evaluate(id => openEvent(id), EV); await v.waitForTimeout(1800); await v.evaluate(() => scrollTo(0, 0)); await v.waitForTimeout(400);
  await shot(v, 'fiche', { poster: '#posterZoom img', titre: '#eventDetail h1, #eventDetail h2' });
  await el(v, '#posterZoom img', 'poster-el');

  // 3. Formulaire d'inscription d'équipe
  await v.click('#btnInscEbok'); await v.waitForTimeout(1200);
  await v.fill('#fmNomEquipe', 'Mosson Night Club');
  const membres = ['Jade M.', 'Inès K.', 'Lina D.', 'Maëlys T.', 'Emma L.'];
  for (let k = 0; k < membres.length; k++) {
    if (k >= (await v.$$('.fm-membre')).length) { await v.click('#fmPlusMembre'); await v.waitForTimeout(80); }
    await (await v.$$('.fm-membre'))[k].fill(membres[k]);
  }
  await v.selectOption('#fq-niveau', 'Régional').catch(() => errs.push('niveau'));
  await v.$eval('input[name=fmTarif]', e => e.click());
  await v.$eval('input[name=fmOpt]', e => e.click()).catch(() => {});
  await v.fill('[data-q="urgence"] [data-c="nom"]', 'Karim M.').catch(() => errs.push('urgence'));
  await v.fill('[data-q="urgence"] [data-c="tel"]', '06 12 34 56 78').catch(() => {});
  await v.$eval('#inscModal .edit-box', e => { e.scrollTop = 0; });
  await shot(v, 'form-vue', { box: '#inscModal .edit-box', equipe: '.fm-equipe', tarif: 'fieldset:has(input[name=fmTarif])', total: '#fmTotal' });
  await v.evaluate(() => { const m = document.getElementById('inscModal'); m.style.position = 'absolute'; m.style.height = 'auto'; m.style.overflow = 'visible'; const c = m.querySelector('.edit-box'); c.style.maxHeight = 'none'; c.style.overflow = 'visible'; c.style.margin = '0'; });
  await v.waitForTimeout(400);
  await el(v, '#inscModal .edit-box', 'form');
  L.form = await v.evaluate(() => {
    const c = document.querySelector('#inscModal .edit-box'); const o = c.getBoundingClientRect();
    const rel = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x - o.x, y: r.y - o.y, w: r.width, h: r.height }; };
    return { box: { w: o.width, h: o.height }, equipe: rel('.fm-equipe'), tarif: rel('fieldset:has(input[name=fmTarif])'), total: rel('#fmTotal'), submit: rel('#inscSubmit') };
  });
  await el(v, '.fm-equipe', 'form-equipe');
  await el(v, 'fieldset:has(input[name=fmTarif])', 'form-tarif');
  await el(v, '#fmTotal', 'form-total');
  await v.evaluate(() => { const m = document.getElementById('inscModal'); m.style.cssText = ''; m.querySelector('.edit-box').style.cssText = ''; });
  await v.click('#inscSubmit'); await v.waitForTimeout(1500);
  const jid = await v.evaluate(async () => (await (await fetch('/api/events?r=insc&mine=1')).json()).inscriptions[0].id);

  // 4. Organisateur : liste des équipes
  const O = await page('orga', 'orga@test.fr', 'Olivia Orga'); await O.go(); const p = O.p;
  await p.evaluate(id => { orga.sel = id; window.mesOnglet = 'organise'; showPage('mes'); }, EV); await p.waitForTimeout(1800);
  await p.click('[data-sous="inscrits"]'); await p.waitForTimeout(700);
  await p.$eval('[data-sous="inscrits"]', e => e.scrollIntoView({ block: 'start' })); await p.evaluate(() => scrollBy(0, -180)); await p.waitForTimeout(300);
  await shot(p, 'liste', { onglets: '[data-sous="inscrits"]', table: 'table' });
  const row = `tr[data-insc="${jid}"]`;
  await p.$eval(row, e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(300);
  await shot(p, 'liste-attente', { row, valider: `${row} [data-vite]` });
  await el(p, row, 'row-attente');
  await p.click(`${row} [data-vite]`); await p.waitForTimeout(1500);
  await p.$eval(row, e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(300);
  await el(p, row, 'row-validee');
  await shot(p, 'liste-validee', { row });

  // export
  await p.$eval('[data-menu="odExportMenu"]', e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(200);
  await p.click('[data-menu="odExportMenu"]'); await p.waitForTimeout(500);
  await shot(p, 'export', { menu: '#odExportMenu', bouton: '[data-menu="odExportMenu"]' });
  await el(p, '#odExportMenu', 'export-menu');
  await p.keyboard.press('Escape'); await p.mouse.click(5, 300);

  // 5. Participant : QR
  await v.evaluate(() => { window.mesOnglet = 'inscriptions'; showPage('mes'); }); await v.waitForTimeout(1500);
  await v.$eval('.mi-qr-img', e => e.scrollIntoView({ block: 'center' })); await v.waitForTimeout(400);
  await shot(v, 'qr', { qr: '.mi-qr-img' });
  await el(v, '.mi-qr-img', 'qr-el');
  const lien = await v.$eval('[data-qr]', e => e.dataset.qr);

  // 6. Jour J
  for (const i of [0, 1, 2, 4, 5, 7]) await p.evaluate(([e, i]) => window.EBOK_DATA.pointerInscrit(e, i, true), [EV, ids[i]]);
  await O.go(lien.replace(/^https?:\/\/[^/]+/, '')); await p.waitForTimeout(2500);
  await p.evaluate(id => { orga.sel = id; orga.sous = 'jourj'; window.mesOnglet = 'organise'; showPage('mes'); }, EV); await p.waitForTimeout(1600);
  await p.$eval('[data-sous="jourj"]', e => e.scrollIntoView({ block: 'start' })); await p.evaluate(() => scrollBy(0, -70));
  await p.addStyleTag({ content: '#ebokBandeau{display:none !important}' });
  await shot(p, 'jourj');

  // 7. Réglages
  await p.click('[data-sous="reglages"]'); await p.waitForTimeout(600);
  await p.$eval('[data-preset="niveau"]', e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(300);
  await shot(p, 'reglages');
  await el(p, '.topbar', 'bar-top');
  await el(p, '.tabbar', 'bar-bottom');

  fs.writeFileSync(`${OUT}/layout.json`, JSON.stringify(L, null, 1));
  console.log(errs.join('\n') || 'no page errors'); await b.close();
})();
