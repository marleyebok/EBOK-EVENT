// Captures mobiles (390x844 @3x) des 3 vidéos Instagram EBOK.
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2];
const { EV, ids } = JSON.parse(fs.readFileSync(__dirname + '/seed.json', 'utf8'));
const L = {}; const errs = [];
(async () => {
  const b = await chromium.launch();
  const page = async (uid, email, name) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'fr-FR', timezoneId: 'Europe/Paris' });
    await ctx.addInitScript(() => { try { localStorage.setItem('ebok_intro_vu', '1'); } catch (e) {} });
    await ctx.addCookies([{ name: 'test_uid', value: uid, domain: '127.0.0.1', path: '/' }]);
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(uid + ' ' + e.message)); p.on('dialog', d => d.accept());
    return { p, go: async (url = '/') => {
      await p.goto('http://127.0.0.1:8790' + url); await p.waitForTimeout(2500);
      if (uid) await p.evaluate(async ([uid, e, n]) => { const d = await (await fetch('/api/account')).json(); window.EBOK.onAuthChanged({ uid, email: e, displayName: n, getIdToken: async () => null }, d.profile, false); }, [uid, email, name]);
      await p.waitForTimeout(900);
      await p.evaluate(() => { if (typeof closeOnboarding === 'function') closeOnboarding(); });
      await p.addStyleTag({ content: '#ebokBandeau{display:none !important} *{caret-color:transparent !important}' });
      await p.evaluate(() => document.fonts.ready);
    } };
  };
  const box = (p, s) => p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }, s);
  const shot = async (p, name, sels = {}) => {
    await p.waitForTimeout(600);
    await p.screenshot({ path: `${OUT}/${name}.png` });
    L[name] = {}; for (const [k, s] of Object.entries(sels)) L[name][k] = await box(p, s);
  };
  const el = async (p, sel, name) => { try { await p.locator(sel + ' >> visible=true').first().screenshot({ path: `${OUT}/${name}.png`, timeout: 8000 }); } catch (e) { errs.push('absent ' + sel); } };
  const into = (p, sel, block = 'center') => p.evaluate(([s, b]) => { const e = document.querySelector(s); if (e) e.scrollIntoView({ block: b }); return !!e; }, [sel, block]);

  // ---------- Joueuse (Jade) ----------
  const J = await page('joueur', 'joueur@test.fr', 'Jade Joueuse'); await J.go(); const j = J.p;
  await shot(j, 'home', { search: '#homeSearch', map: '#homeMapView' });
  await el(j, '#homeMapView', 'map-el');
  await into(j, '#uneMob', 'start'); await j.waitForTimeout(1200);
  await shot(j, 'une', { une: '#uneMob' });
  await into(j, '#derniersSlot', 'start'); await j.waitForTimeout(900);
  await shot(j, 'derniers', { liste: '#derniersListe' });
  // Recherche tapée
  await j.evaluate(() => scrollTo(0, 0)); await j.waitForTimeout(300);
  await j.click('#homeQ'); await j.type('#homeQ', 'détection bordeaux', { delay: 40 }); await j.waitForTimeout(900);
  await shot(j, 'tape', { search: '#homeSearch' });
  await j.press('#homeQ', 'Enter'); await j.waitForTimeout(1800);
  await j.evaluate(() => scrollTo(0, 0)); await j.waitForTimeout(400);
  await shot(j, 'resultats');
  // Fiche
  await j.evaluate(id => openEvent(id), EV); await j.waitForTimeout(1800); await j.evaluate(() => scrollTo(0, 0)); await j.waitForTimeout(500);
  await shot(j, 'fiche', { poster: '.fm-affiche', acts: '.fm-acts', bar: '.fm-bar', fav: '.fm-acts .fav-btn' });
  await el(j, '.fm-affiche', 'poster-el');
  await el(j, '.fm-bar', 'bar-el');
  await into(j, '.fm-tete', 'start'); await j.evaluate(() => scrollBy(0, -70)); await j.waitForTimeout(500);
  await shot(j, 'fiche-infos', { tabs: '.fm-tabs', panel: '#fmP-infos' });
  await el(j, '#fmP-infos', 'infos-el');
  await j.click('.fm-tab[data-fm-tab="desc"]'); await j.waitForTimeout(400); await shot(j, 'fiche-desc');
  await j.click('.fm-tab[data-fm-tab="contact"]'); await j.waitForTimeout(400); await shot(j, 'fiche-contact');
  await j.click('.fm-tab[data-fm-tab="infos"]');
  await j.click('.fm-acts .fav-btn'); await j.waitForTimeout(900);
  await j.evaluate(() => scrollTo(0, 0)); await j.waitForTimeout(400);
  await shot(j, 'fiche-fav', { fav: '.fm-acts .fav-btn' });
  await el(j, '.fm-acts', 'acts-fav-el');
  // Inscription pré-remplie
  await j.click('.fm-bar #btnInscEbok'); await j.waitForTimeout(1600);
  await shot(j, 'insc-1', { bandeau: '#inscFiche', box: '#inscModal .edit-box' });
  await el(j, '#inscFiche', 'bandeau-el');
  await j.$eval('#inscModal .edit-box', e => { e.scrollTop = 520; }); await j.waitForTimeout(400);
  await shot(j, 'insc-2');
  await j.$eval('[data-q="image"] input[value="oui"]', e => e.click());
  await j.$eval('[data-q="reglement"] input', e => e.click());
  await j.$eval('#inscModal .edit-box', e => { e.scrollTop = e.scrollHeight; }); await j.waitForTimeout(400);
  await shot(j, 'insc-3');
  await j.click('#inscSubmit'); await j.waitForTimeout(1600);
  await shot(j, 'insc-ok', { box: '#inscModal .edit-box' });
  await j.evaluate(() => { const m = document.getElementById('inscModal'); m.classList.remove('open'); m.setAttribute('aria-hidden', 'true'); });
  await j.evaluate(() => { window.mesOnglet = 'inscriptions'; showPage('mes'); }); await j.waitForTimeout(1600); await j.evaluate(() => scrollTo(0, 0));
  await shot(j, 'mes-insc');
  await j.evaluate(() => { showPage('profile'); }); await j.waitForTimeout(1200);
  await into(j, '#ficheJoueur', 'start'); await j.evaluate(() => scrollBy(0, -80)); await j.waitForTimeout(400);
  await shot(j, 'profil-joueur');

  // ---------- Organisateur ----------
  const O = await page('orga', 'orga@test.fr', 'COURTCUTS'); await O.go(); const p = O.p;
  await p.evaluate(() => showPage('create')); await p.waitForTimeout(1400); await p.evaluate(() => scrollTo(0, 0));
  await into(p, '#createForm', 'start'); await p.evaluate(() => scrollBy(0, -90)); await p.waitForTimeout(400);
  await shot(p, 'publier', { prefill: '#foPrefill', ia: '#wzChoiceIa' });
  await el(p, '#foPrefill', 'prefill-el');
  await p.evaluate(() => { showPage('profile'); }); await p.waitForTimeout(1200);
  await into(p, '#ficheOrga', 'start'); await p.evaluate(() => scrollBy(0, -80)); await p.waitForTimeout(400);
  await shot(p, 'profil-orga');
  await p.evaluate(id => { orga.sel = id; orga.sous = 'inscrits'; window.mesOnglet = 'organise'; showPage('mes'); }, EV); await p.waitForTimeout(2200);
  await into(p, '#orgaDash', 'start'); await p.evaluate(() => scrollBy(0, -80)); await p.waitForTimeout(400);
  await shot(p, 'orga-dash', { stats: '.od-stats' });
  await el(p, '.od-stats', 'stats-el');
  await into(p, '[data-sous="inscrits"]', 'start'); await p.evaluate(() => scrollBy(0, -80)); await p.waitForTimeout(400);
  await shot(p, 'orga-liste');
  await p.evaluate(id => ouvrirInscrit(id), ids[4]); await p.waitForTimeout(1100);
  await shot(p, 'orga-inscrit');
  await p.evaluate(() => { const m = document.getElementById('inscritModal'); if (m) { m.classList.remove('open'); m.setAttribute('aria-hidden', 'true'); } });
  await p.click('[data-sous="messages"]'); await p.waitForTimeout(800);
  await p.fill('#odSujet', 'Infos pratiques Showcase'); await p.fill('#odTexte', "Salut à tous ! Rendez-vous samedi 9 h à la Halle des sports du SUAPS. Pensez à votre licence et à une gourde. À samedi !");
  await into(p, '#odMsgForm', 'start'); await p.evaluate(() => scrollBy(0, -120)); await p.waitForTimeout(300);
  await shot(p, 'orga-message');
  await p.click('[data-sous="reglages"]'); await p.waitForTimeout(900);
  await into(p, '#fmModele', 'start').catch(() => {}); await p.evaluate(() => scrollBy(0, -120)); await p.waitForTimeout(300);
  await shot(p, 'orga-form');
  for (const i of [0, 1, 2, 3]) await p.evaluate(([e, i]) => window.EBOK_DATA.pointerInscrit(e, i, true), [EV, ids[i]]);
  await p.evaluate(id => { orga.sous = 'jourj'; window.mesOnglet = 'organise'; showPage('mes'); }, EV); await p.waitForTimeout(1800);
  await into(p, '[data-sous="jourj"]', 'start'); await p.evaluate(() => scrollBy(0, -80)); await p.waitForTimeout(400);
  await shot(p, 'orga-jourj');
  await p.click('[data-sous="inscrits"]'); await p.waitForTimeout(800);
  await into(p, '[data-menu="odExportMenu"]'); await p.click('[data-menu="odExportMenu"]'); await p.waitForTimeout(500);
  await shot(p, 'orga-export', { menu: '#odExportMenu' });
  await el(p, '#odExportMenu', 'export-el');
  // QR participant
  await j.evaluate(() => { window.mesOnglet = 'inscriptions'; showPage('mes'); }); await j.waitForTimeout(1500);
  await into(j, '.mi-qr-img'); await shot(j, 'qr', { qr: '.mi-qr-img' });
  await el(j, '.topbar', 'bar-top');
  fs.writeFileSync(`${OUT}/layout.json`, JSON.stringify(L, null, 1));
  console.log(errs.join('\n') || 'aucune erreur'); await b.close();
})();
