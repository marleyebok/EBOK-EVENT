// Fiche LAP CAMP (Limoges) sur ebok.fr pour le Reel V2 (390 px de large, @2x) :
// la page entière sans les barres fixes + la barre d'action du bas, à part.
// node captures/intro/capture-fiche-v2.cjs remotion/public/reel2
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2];
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await p.addInitScript(() => { try { localStorage.setItem('ebok-intro', '1'); } catch (e) {} });
  await p.goto('https://ebok.fr/lapcamplimoges', { waitUntil: 'load' });
  await p.waitForTimeout(6000);
  const fixes = await p.evaluate(() => [...document.querySelectorAll('body *')].filter(e => {
    const s = getComputedStyle(e); return (s.position === 'fixed' || s.position === 'sticky') && e.offsetHeight > 0 && s.display !== 'none';
  }).map(e => { const r = e.getBoundingClientRect(); const id = 'fx' + Math.random().toString(36).slice(2, 7); e.dataset.fx = id; return { id, cls: e.className, tag: e.tagName, top: r.top, h: r.height, w: r.width }; }));
  console.log(JSON.stringify(fixes));
  const bas = fixes.filter(f => f.top > 600 && f.w > 300).sort((a, b) => b.h - a.h)[0];
  if (bas) {
    const el = await p.$(`[data-fx="${bas.id}"]`);
    await el.screenshot({ path: `${out}/fiche-barre.png` });
  }
  if (bas) await p.addStyleTag({ content: `[data-fx="${bas.id}"]{visibility:hidden!important}` });
  await p.screenshot({ path: `${out}/fiche-lapcamp.png`, fullPage: true });
  for (const onglet of ['Description', 'Contact']) {
    await p.click(`.fm-tabs >> text=${onglet}`); await p.waitForTimeout(900);
    await p.screenshot({ path: `${out}/fiche-lapcamp-${onglet.toLowerCase()}.png`, fullPage: true });
  }
  await b.close();
})();
