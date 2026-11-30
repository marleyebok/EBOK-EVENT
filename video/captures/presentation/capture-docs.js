// Documents : deux familles déposent leurs documents, l'organisateur en valide un et ouvre la fiche.
// Usage : node capture-docs.js <dossier de sortie> <fichier pdf factice>
const { chromium } = require('playwright'); const fs = require('fs');
const { EV, ids } = JSON.parse(fs.readFileSync(__dirname + '/seed-camp.json', 'utf8'));
const OUT = process.argv[2], PDF = process.argv[3];
(async () => {
  const b = await chromium.launch(); const errs = [];
  const page = async (uid, email, name) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'fr-FR' });
    await ctx.addCookies([{ name: 'test_uid', value: uid, domain: '127.0.0.1', path: '/' }]);
    await ctx.addInitScript(() => { try { localStorage.setItem('ebok_intro_vue', '1'); } catch (e) {} });
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(uid + ' ' + e.message)); p.on('dialog', d => d.accept());
    await p.goto('http://127.0.0.1:8790/'); await p.waitForTimeout(2500);
    await p.evaluate(([u, e, n]) => window.EBOK.onAuthChanged({ uid: u, email: e, displayName: n, getIdToken: async () => null }, {}, false), [uid, email, name]);
    await p.waitForTimeout(800); await p.evaluate(() => { if (typeof closeOnboarding === 'function') closeOnboarding(); });
    await p.addStyleTag({ content: '#ebokBandeau{display:none !important} html{scroll-snap-type:none !important}' });
    return p;
  };
  for (const [uid, n] of []) {
    const v = await page(uid, uid + '@demo.fr', uid);
    await v.evaluate(() => { window.mesOnglet = 'inscriptions'; showPage('mes'); }); await v.waitForTimeout(1500);
    const inputs = await v.$$('input[data-up]');
    for (const inp of inputs.slice(0, n)) { await inp.setInputFiles(PDF); await v.waitForTimeout(1600); }
    console.log(uid, 'documents déposés :', Math.min(n, inputs.length), '/', inputs.length);
  }
  const p = await page('orga', 'orga@test.fr', 'Olivia Orga');
  const etat = await p.evaluate(async (id) => (await (await fetch('/api/events?r=insc&event=' + id + '&etat=1')).json()), EV);
  const docs = (etat.documents || []).map(d => d.id);
  if (false) await p.evaluate(async ([id, d]) => fetch('/api/events?r=insc&id=' + id, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ docs: { [d]: 'valide' } }) }), [ids[3], docs[0]]);
  await p.evaluate(id => { orga.sel = id; orga.sous = 'inscrits'; window.mesOnglet = 'organise'; showPage('mes'); }, EV); await p.waitForTimeout(2000);
  await p.evaluate(id => ouvrirInscrit(id), ids[5]); await p.waitForTimeout(1200);
  await p.evaluate(() => { const e = document.querySelector('.ins-docs'); if (e) e.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(500);
  const box = await p.evaluate(() => { const e = document.querySelector('.ins-docs'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  await p.screenshot({ path: OUT + '/p-orga-docs.png' });
  console.log('docs box', JSON.stringify(box), 'erreurs', errs); await b.close();
})();
