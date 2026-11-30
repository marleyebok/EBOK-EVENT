// Captures « Présentation EBOK » (portable 390x844 @3x). Usage : node capture.js <sortie> <etape>
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2]; const ONLY = process.argv[3] || 'all';
const COURCUTS = '10fd2fb9-6491-4d5e-b1a9-4a63f4cc7b88';
const L = fs.existsSync(OUT + '/layout.json') ? JSON.parse(fs.readFileSync(OUT + '/layout.json', 'utf8')) : {};
(async () => {
  const b = await chromium.launch(); const errs = [];
  const page = async (uid, email, name) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'fr-FR', timezoneId: 'Europe/Paris' });
    await ctx.addCookies([{ name: 'test_uid', value: uid, domain: '127.0.0.1', path: '/' }]);
    await ctx.addInitScript(() => { try { localStorage.setItem('ebok_intro_vue', '1'); sessionStorage.setItem('ebok_intro_vue', '1'); } catch (e) {} });
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(uid + ' ' + e.message)); p.on('dialog', d => d.accept());
    return { p, go: async (url = '/') => {
      await p.goto('http://127.0.0.1:8790' + url); await p.waitForTimeout(2500);
      await p.evaluate(([uid, e, n]) => window.EBOK.onAuthChanged({ uid, email: e, displayName: n, getIdToken: async () => null }, {}, false), [uid, email, name]);
      await p.waitForTimeout(900);
      await p.evaluate(() => { if (typeof closeOnboarding === 'function') closeOnboarding(); });
      await p.addStyleTag({ content: '#ebokBandeau{display:none !important} html{scroll-snap-type:none !important}' });
      await p.evaluate(() => document.fonts.ready);
    } };
  };
  const box = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }, sel);
  const shot = async (p, name, sels = {}) => {
    await p.waitForTimeout(600);
    await p.screenshot({ path: `${OUT}/${name}.png` });
    L[name] = {};
    for (const [k, s] of Object.entries(sels)) L[name][k] = await box(p, s);
  };
  const into = (p, sel, block = 'center') => p.evaluate(([s, b]) => { const e = document.querySelector(s); if (e) e.scrollIntoView({ block: b }); return !!e; }, [sel, block]);
  const want = (k) => ONLY === 'all' || ONLY.split(',').includes(k);

  if (want('public')) {
    const V = await page('joueur', 'joueur@test.fr', 'Jade Joueuse'); await V.go(); const v = V.p;
    await shot(v, 'home', { titre: '.hero-titre h1', search: '#homeQ', map: '#homeMapView' });
    // Aperçu au toucher d'une épingle (COURCUTS, Bordeaux)
    await v.waitForTimeout(800);
    const pin = await v.evaluate(() => {
      const pins = [...document.querySelectorAll('#pinLayer .pin')];
      const p = pins.find(p => /Talence/.test((showTooltip(p), document.getElementById('mapTooltip').textContent)) && p.classList.contains('pin-cluster'));
      if (!p) return null; showTooltip(p); const r = p.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
    L.pinCourcuts = pin; await v.waitForTimeout(700);
    await shot(v, 'map-apercu', { tooltip: '.map-tooltip' });
    await v.evaluate(() => { if (typeof hideTooltip === 'function') hideTooltip(0); });
    // Recherche avancée
    await v.evaluate(() => scrollTo(0, 0)); await v.waitForTimeout(300);
    await v.tap('#homeQ'); await v.fill('#homeQ', 'détection'); await v.waitForTimeout(900);
    await shot(v, 'recherche-tape', { search: '#homeQ', suggest: '#homeSuggest' });
    await v.press('#homeQ', 'Enter'); await v.waitForTimeout(1800);
    await shot(v, 'recherche-res', {});
    // Alerte
    await v.evaluate(() => scrollTo(0, 0));
    const alertBtn = await v.$('[data-new-alert="home"]');
    if (alertBtn) { await alertBtn.scrollIntoViewIfNeeded(); await alertBtn.click(); await v.waitForTimeout(1200); }
    await shot(v, 'alerte', {});
  }
  if (want('ia')) {
    const O = await page('orga', 'orga@test.fr', 'Olivia Orga'); await O.go(); const p = O.p;
    await p.route('**/api/import-event', async (r) => {
      await new Promise(res => setTimeout(res, 3000));
      const poster = 'data:image/jpeg;base64,' + fs.readFileSync(__dirname + '/courcuts.jpg').toString('base64');
      await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, poster, event: {
        title: 'COURCUTS Showcase - Bordeaux', type: 'Détections', city: 'Talence', region: 'Nouvelle-Aquitaine', pays: 'France',
        address: 'Halle des sports du SUAPS, Université de Bordeaux, allée Pierre de Coubertin, 33400 Talence',
        dateStart: '2027-01-02', dateEnd: '2027-01-03', sexe: 'Masculin', age: ['U15', 'U17', 'U18', 'U21'], tarif: '89€',
        description: "Deux jours pour faire évaluer ton profil par le staff Courtcuts, te mesurer à d'autres joueurs et repartir avec des données et des vidéos pour présenter ton jeu aux clubs, coachs et établissements, en France comme à l'international.",
        orgName: 'COURTCUTS', insta: 'courtcuts', site: 'https://courtcuts.fr' } }) });
    });
    await p.evaluate(() => showPage('create')); await p.waitForTimeout(1200);
    await p.evaluate(() => scrollTo(0, 0));
    await shot(p, 'publier-depart', { ia: '#wzChoiceIa' });
    await p.click('#wzChoiceIa'); await p.waitForTimeout(900); await into(p, '#ia-drop', 'center');
    await shot(p, 'publier-drop', { drop: '#ia-drop', status: '#ia-status' });
    await p.setInputFiles('#ia-file', __dirname + '/courcuts.jpg');
    await p.waitForTimeout(900);
    await shot(p, 'publier-analyse', { drop: '#ia-drop', status: '#ia-status' });
    await p.waitForTimeout(3500); await p.evaluate(() => scrollTo(0, 0));
    await shot(p, 'publier-rempli', {});
    for (let i = 1; i <= 3; i++) { await p.evaluate(() => scrollBy(0, 640)); await p.waitForTimeout(400); await shot(p, 'publier-rempli-' + i, {}); }
  }
  if (want('orga')) {
    const { EV, ids } = JSON.parse(fs.readFileSync(__dirname + '/seed-camp.json', 'utf8'));
    const O = await page('orga', 'orga@test.fr', 'Olivia Orga'); await O.go(); const p = O.p;
    await p.evaluate(id => { orga.sel = id; orga.sous = 'inscrits'; window.mesOnglet = 'organise'; showPage('mes'); }, EV); await p.waitForTimeout(2200);
    await into(p, '#orgaDash', 'start'); await p.evaluate(() => scrollBy(0, -80)); await p.waitForTimeout(400);
    await shot(p, 'orga-dash', { stats: '.od-stats' });
    await into(p, '[data-sous="inscrits"]', 'start'); await p.evaluate(() => scrollBy(0, -80)); await p.waitForTimeout(400);
    await shot(p, 'orga-liste', { table: 'table' });
    await p.evaluate(id => ouvrirInscrit(id), ids[4]); await p.waitForTimeout(1100);
    await shot(p, 'orga-inscrit');
    await p.evaluate(() => { const m = document.getElementById('inscritModal'); if (m) { m.classList.remove('open'); m.setAttribute('aria-hidden', 'true'); } });
    await p.click('[data-sous="messages"]'); await p.waitForTimeout(800);
    await p.fill('#odSujet', 'Infos pratiques du camp'); await p.fill('#odTexte', "Salut à tous ! Rendez-vous lundi 9 h au gymnase Mado Bonnet. Pensez à votre licence, une gourde et deux tenues. À lundi !");
    await into(p, '#odMsgForm', 'start'); await p.evaluate(() => scrollBy(0, -120)); await p.waitForTimeout(300);
    await shot(p, 'orga-message', { form: '#odMsgForm' });
    await p.click('[data-sous="reglages"]'); await p.waitForTimeout(900);
    await p.evaluate(() => { const e = document.getElementById('fmModele'); const c = e && (e.closest('fieldset,section,.od-card,.fm-bloc') || e.parentElement); if (c) { c.scrollIntoView({ block: 'start' }); scrollBy(0, -70); } });
    await p.waitForTimeout(400);
    await shot(p, 'orga-form');
    await p.evaluate(() => scrollBy(0, 520)); await p.waitForTimeout(400);
    await shot(p, 'orga-form2');
    await p.click('[data-sous="inscrits"]'); await p.waitForTimeout(800);
    await into(p, '[data-menu="odExportMenu"]'); await p.click('[data-menu="odExportMenu"]'); await p.waitForTimeout(500);
    await shot(p, 'orga-export', { menu: '#odExportMenu' });
  }
  fs.writeFileSync(OUT + '/layout.json', JSON.stringify(L, null, 1));
  console.log('erreurs', errs);
  await b.close();
})();
