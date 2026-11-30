const { chromium } = require('playwright'); const fs = require('fs');
const { EV, ids } = JSON.parse(fs.readFileSync(__dirname + '/seed-camp.json', 'utf8'));
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'fr-FR' });
  await ctx.addCookies([{ name: 'test_uid', value: 'orga', domain: '127.0.0.1', path: '/' }]);
  await ctx.addInitScript(() => { try { localStorage.setItem('ebok_intro_vue', '1'); } catch (e) {} });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8790/'); await p.waitForTimeout(2500);
  await p.evaluate(() => window.EBOK.onAuthChanged({ uid: 'orga', email: 'orga@test.fr', displayName: 'Olivia Orga', getIdToken: async () => null }, {}, false));
  await p.waitForTimeout(800); await p.evaluate(() => { if (typeof closeOnboarding === 'function') closeOnboarding(); });
  await p.addStyleTag({ content: '#ebokBandeau{display:none !important} html{scroll-snap-type:none !important}' });
  for (const i of [0, 1, 2, 4, 5]) await p.evaluate(([e, i]) => window.EBOK_DATA.pointerInscrit(e, i, true), [EV, ids[i]]);
  await p.evaluate(id => { orga.sel = id; orga.sous = 'jourj'; window.mesOnglet = 'organise'; showPage('mes'); }, EV); await p.waitForTimeout(2000);
  await p.evaluate(() => { const e = document.querySelector('[data-sous="jourj"]'); e.scrollIntoView({ block: 'start' }); scrollBy(0, -80); }); await p.waitForTimeout(500);
  await p.screenshot({ path: process.argv[2] });
  console.log('erreurs', errs); await b.close();
})();
