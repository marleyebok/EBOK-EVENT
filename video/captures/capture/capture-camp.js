// Captures « Camp d'été » (mobile 390x844 @3x) pour la vidéo v3.
// Usage : node capture-camp.js <sortie> <seed.json> <fichier pdf factice>
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2];
const { EV, ids } = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
const PDF = process.argv[4];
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
      await p.addStyleTag({ content: '#ebokBandeau{display:none !important}' });
      await p.evaluate(() => document.fonts.ready);
    } };
  };
  const box = (p, sel) => p.evaluate(s => { const e = typeof s === 'string' ? document.querySelector(s) : null; if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }, sel);
  const shot = async (p, name, sels = {}) => {
    await p.waitForTimeout(500);
    await p.screenshot({ path: `${OUT}/${name}.png` });
    L[name] = {};
    for (const [k, s] of Object.entries(sels)) L[name][k] = await box(p, s);
  };
  const el = async (p, sel, name) => { const loc = p.locator(sel + ' >> visible=true').first(); try { await loc.screenshot({ path: `${OUT}/${name}.png`, timeout: 8000 }); } catch (e) { errs.push('absent ' + sel); } };
  const into = (p, sel, block = 'center') => p.evaluate(([s, b]) => { const e = document.querySelector(s); if (e) e.scrollIntoView({ block: b }); return !!e; }, [sel, block]);
  const tag = (p, sel, id) => p.evaluate(([s, id]) => { const e = document.querySelector(s); const c = e && (e.closest('fieldset, .field') || e); if (c) c.id = id; return !!c; }, [sel, id]);

  // Participant (parent) : accueil, carte, fiche
  const V = await page('joueur', 'joueur@test.fr', 'Jade Joueuse'); await V.go(); const v = V.p;
  await shot(v, 'home');
  await v.$eval('#homeMapView', e => e.scrollIntoView({ block: 'center' })); await v.waitForTimeout(2500);
  await shot(v, 'map', { map: '#homeMapView', pin: `#homeMapView .pin[data-id="${EV}"]` });
  await v.evaluate(id => openEvent(id), EV); await v.waitForTimeout(1800); await v.evaluate(() => scrollTo(0, 0)); await v.waitForTimeout(400);
  await shot(v, 'fiche', { poster: '#posterZoom img' });
  await el(v, '#posterZoom img', 'poster-el');

  // Formulaire d'inscription
  await v.click('#btnInscEbok'); await v.waitForTimeout(1200);
  await v.fill('#fq-naissance', '2013-05-08'); await v.selectOption('#fq-categorie', 'U13'); await v.selectOption('#fq-poste', 'Meneur'); await v.selectOption('#fq-maillot', 'S');
  await v.fill('[data-q="responsable"] [data-c="nom"]', 'Jade Joueuse'); await v.fill('[data-q="responsable"] [data-c="tel"]', '06 12 34 56 78');
  await v.$eval('input[name=fmTarif]', e => e.click());
  await v.$eval('input[name=fmOpt]', e => e.click());
  await v.selectOption('#fmRepasChoix', 'Pension complète');
  await v.$eval('input[name=fmHeb][value=pensionnaire]', e => e.click());
  await tag(v, 'input[name=fmTarif]', 'cTarif'); await tag(v, '#fmRepasChoix', 'cRepas'); await tag(v, 'input[name=fmHeb]', 'cHeb');
  await into(v, '#cTarif', 'start'); await v.$eval('#inscModal .edit-box', e => { e.scrollTop -= 90; });
  await shot(v, 'form-vue', { tarif: '#cTarif', repas: '#cRepas', heb: '#cHeb', total: '#fmTotal' });
  await el(v, '#cTarif', 'form-tarif'); await el(v, '#cRepas', 'form-repas'); await el(v, '#cHeb', 'form-heb'); await el(v, '#fmTotal', 'form-total');
  await v.click('#inscSubmit'); await v.waitForTimeout(1500);
  const jid = await v.evaluate(async () => (await (await fetch('/api/events?r=insc&mine=1')).json()).inscriptions[0].id);

  // L'organisateur valide la demande
  const O = await page('orga', 'orga@test.fr', 'Olivia Orga'); await O.go(); const p = O.p;
  await p.evaluate(async id => fetch('/api/events?r=insc&id=' + id, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ statut: 'validee' }) }), jid);

  // Participant : documents à déposer
  await v.evaluate(() => { window.mesOnglet = 'inscriptions'; showPage('mes'); }); await v.waitForTimeout(1500);
  await into(v, '.mi-docs');
  await shot(v, 'pdocs-avant', { docs: '.mi-docs' });
  await el(v, '.mi-docs', 'pdocs-avant-el');
  const inputs = await v.$$('input[data-up]');
  for (const inp of inputs) { await inp.setInputFiles(PDF); await v.waitForTimeout(1500); }
  await v.waitForTimeout(800); await into(v, '.mi-docs');
  await shot(v, 'pdocs-apres', { docs: '.mi-docs' });
  await el(v, '.mi-docs', 'pdocs-apres-el');

  // Organisateur : fiche de l'inscrit (documents, paiement, chambre)
  await p.evaluate(id => { orga.sel = id; window.mesOnglet = 'organise'; showPage('mes'); }, EV); await p.waitForTimeout(1800);
  await p.click('[data-sous="inscrits"]'); await p.waitForTimeout(700);
  await into(p, '[data-sous="inscrits"]', 'start'); await p.evaluate(() => scrollBy(0, -180)); await p.waitForTimeout(300);
  await shot(p, 'liste', { table: 'table' });
  await p.evaluate(id => ouvrirInscrit(id), jid); await p.waitForTimeout(900);
  await into(p, '.ins-docs');
  await shot(p, 'odocs-avant', { docs: '.ins-docs' });
  await el(p, '.ins-docs', 'odocs-avant-el');
  const docIds = await p.$$eval('[data-docstat="valide"]', bs => [...new Set(bs.map(b => b.dataset.doc))]);
  for (const d of docIds) { await p.click(`[data-docstat="valide"][data-doc="${d}"]`); await p.waitForTimeout(1300); }
  await into(p, '.ins-docs');
  await shot(p, 'odocs-apres', { docs: '.ins-docs' });
  await el(p, '.ins-docs', 'odocs-apres-el');
  await into(p, '.gest-paie');
  await shot(p, 'paie-avant', { paie: '.gest-paie', grid: '.gest-grid' });
  await el(p, '.gest-paie', 'paie-avant-el');
  await p.click('#gPaieOk'); await p.waitForTimeout(1400);
  await into(p, '.gest-paie');
  await shot(p, 'paie-apres', { paie: '.gest-paie', grid: '.gest-grid' });
  await el(p, '.gest-paie', 'paie-apres-el');
  await p.selectOption('#gGroupe', 'U13'); await p.selectOption('#gChambre', 'Dortoir A');
  await p.click('#gestSave'); await p.waitForTimeout(1400);
  await into(p, '.gest-grid');
  await shot(p, 'gestion', { grid: '.gest-grid' });
  await el(p, '.gest-grid', 'gestion-el');
  await p.evaluate(() => { const m = document.getElementById('inscritModal'); m.classList.remove('open'); m.setAttribute('aria-hidden', 'true'); });

  // Réglages : bloc camp (repas, hébergement, groupes)
  await p.click('[data-sous="reglages"]'); await p.waitForTimeout(600);
  await tag(p, '#fmRepas', 'cLog'); await into(p, '#cLog');
  await shot(p, 'reglages-camp', { log: '#cLog' });
  await el(p, '#cLog', 'reglages-camp-el');

  // Export
  await p.click('[data-sous="inscrits"]'); await p.waitForTimeout(600);
  await into(p, '[data-menu="odExportMenu"]');
  await p.click('[data-menu="odExportMenu"]'); await p.waitForTimeout(500);
  await shot(p, 'export', { menu: '#odExportMenu' });
  await el(p, '#odExportMenu', 'export-menu');
  await p.keyboard.press('Escape'); await p.mouse.click(5, 300);

  // QR participant
  await v.evaluate(() => { window.mesOnglet = 'inscriptions'; showPage('mes'); }); await v.waitForTimeout(1500);
  await into(v, '.mi-qr-img');
  await shot(v, 'qr', { qr: '.mi-qr-img' });
  await el(v, '.mi-qr-img', 'qr-el');
  const lien = await v.$eval('[data-qr]', e => e.dataset.qr);

  // Jour J
  for (const i of [0, 1, 2, 4, 5, 7]) await p.evaluate(([e, i]) => window.EBOK_DATA.pointerInscrit(e, i, true), [EV, ids[i]]);
  await O.go(lien.replace(/^https?:\/\/[^/]+/, '')); await p.waitForTimeout(2500);
  await p.evaluate(id => { orga.sel = id; orga.sous = 'jourj'; window.mesOnglet = 'organise'; showPage('mes'); }, EV); await p.waitForTimeout(1600);
  await into(p, '[data-sous="jourj"]', 'start'); await p.evaluate(() => scrollBy(0, -70));
  await shot(p, 'jourj');

  await el(p, '.topbar', 'bar-top');
  fs.writeFileSync(`${OUT}/layout.json`, JSON.stringify(L, null, 1));
  console.log(errs.join('\n') || 'no page errors'); await b.close();
})();
