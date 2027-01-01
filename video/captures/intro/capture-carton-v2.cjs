// Carton de fin de l'intro (« Partout où ça game ! »), seul sur fond transparent, sans la ligne
// « ou choisis ta région sur la carte ». node captures/intro/capture-carton-v2.cjs remotion/public/reel2/intro/carton.png
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3 });
  await p.goto('https://ebok.fr/?intro=1&t=0', { waitUntil: 'load' });
  await p.waitForFunction(() => window.EbokIntro, null, { timeout: 90000 });
  await p.evaluate(() => EbokIntro.passer());
  await p.addStyleTag({ content: `body > *:not(#intro){display:none!important} #introCanvas,.intro-hud,#introSon,#introPasser,#introBulle,.intro-astuce{visibility:hidden!important}
    html,body,.intro{background:transparent!important} .intro-fin>*{transition:none!important}` });
  await p.waitForTimeout(1500);
  await p.screenshot({ path: process.argv[2], omitBackground: true });
  await b.close();
})();
