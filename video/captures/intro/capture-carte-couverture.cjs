// Carte de France de l'intro (10 villes qui vibrent), sans bandeau ni carton, au format 4:5
// pour la couverture des carrousels. node captures/intro/capture-carte-couverture.cjs <sortie.png> [t]
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2], tFin = parseFloat(process.argv[3] || '10.6');
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 432, height: 540 }, deviceScaleFactor: 2.5 });
  await p.goto('https://ebok.fr/?intro=1&t=0', { waitUntil: 'networkidle' });
  await p.waitForFunction(() => window.EbokIntro, null, { timeout: 90000 });
  await p.addStyleTag({ content: '#introFin,#introSon,#introPasser,#introBulle,.intro-hud{display:none!important}' });
  for (let t = 0; t <= tFin; t += 1 / 30) await p.evaluate(x => EbokIntro.image(x), t); // l'onde réveille les villes au passage
  await p.screenshot({ path: out });
  await b.close();
})();
