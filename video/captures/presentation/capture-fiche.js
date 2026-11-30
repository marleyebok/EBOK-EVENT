const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2]; const ID = '10fd2fb9-6491-4d5e-b1a9-4a63f4cc7b88';
const L = JSON.parse(fs.readFileSync(OUT + '/layout.json', 'utf8'));
(async () => {
  const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'fr-FR', timezoneId: 'Europe/Paris' });
  await ctx.addCookies([{ name: 'test_uid', value: 'joueur', domain: '127.0.0.1', path: '/' }]);
  await ctx.addInitScript(() => { try { localStorage.setItem('ebok_intro_vue', '1'); } catch (e) {} });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8790/'); await p.waitForTimeout(2500);
  await p.evaluate(() => window.EBOK.onAuthChanged({ uid: 'joueur', email: 'joueur@test.fr', displayName: 'Jade Joueuse', getIdToken: async () => null }, {}, false));
  await p.waitForTimeout(800);
  await p.evaluate(() => { if (typeof closeOnboarding === 'function') closeOnboarding(); });
  await p.addStyleTag({ content: '#ebokBandeau{display:none !important} html{scroll-snap-type:none !important}' });
  await p.evaluate(id => openEvent(id), ID); await p.waitForTimeout(2200);
  // fautes de la vraie fiche corrigées pour la vidéo (« campus Monaday » retiré : nom exact inconnu)
  await p.evaluate(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { n.nodeValue = n.nodeValue.replace(/Unversité/g, 'Université').replace(/, campus Monaday\./g, ',').replace(/internationnal/g, 'international'); } });
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(500);
  const box = s => p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }, s);
  const shot = async (n, sels = {}) => { await p.waitForTimeout(500); await p.screenshot({ path: `${OUT}/${n}.png` }); L[n] = {}; for (const [k, s] of Object.entries(sels)) L[n][k] = await box(s); };
  await shot('fiche-haut', { bar: '.fm-bar', go: '.fm-go', contact: '#btnContactMenu' });
  // descend jusqu'aux infos (onglet Infos)
  await p.evaluate(() => { const t = document.querySelector('.fm-tabs, [role=tablist]'); if (t) { t.scrollIntoView({ block: 'start' }); scrollBy(0, -70); } });
  await shot('fiche-infos', { tabs: '.fm-tabs, [role=tablist]', go: '.fm-go', contact: '#btnContactMenu' });
  await p.click('#btnContactMenu'); await p.waitForTimeout(600);
  await shot('fiche-contact', { menu: '#popContact', contact: '#btnContactMenu' });
  fs.writeFileSync(OUT + '/layout.json', JSON.stringify(L, null, 1));
  console.log('erreurs', errs, JSON.stringify({ h: L['fiche-haut'], i: L['fiche-infos'], c: L['fiche-contact'] }));
  await b.close();
})();
