// Intro de ebok.fr pour le Reel présentation V2 : canevas + bandeau du haut, image par image
// (les 10 villes s'allument au passage de l'onde), puis le carton de fin seul, sur fond transparent,
// sans la ligne « ou choisis ta région sur la carte ».
// node captures/intro/capture-intro-v2.cjs remotion/public/reel2/intro
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2];
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3 });
  await p.goto('https://ebok.fr/?intro=1&t=0', { waitUntil: 'networkidle' });
  await p.waitForFunction(() => window.EbokIntro, null, { timeout: 90000 });
  await p.addStyleTag({ content: '#introFin,#introSon,#introPasser,#introBulle{display:none!important} .intro canvas{animation:none!important} .intro-hud,.intro-hud *{transition:none!important}' });
  const info = await p.evaluate(() => ({ d: EbokIntro.duree, r: EbokIntro.reperes }));
  console.log(JSON.stringify(info));
  const fin = info.d + 4.0, fps = 30;
  let n = 0;
  for (let t = 0; t <= fin; t += 1 / fps) {
    await p.evaluate(x => EbokIntro.image(x), t);
    await p.screenshot({ path: `${out}/f${String(n).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 90 });
    n++;
  }
  console.log('frames', n);
  // Carton de fin seul (fond transparent)
  await p.addStyleTag({ content: `#introFin{display:flex!important} .intro-astuce{display:none!important} #introCanvas,.intro-hud{visibility:hidden!important}
    .intro,body,html{background:transparent!important} .intro-fin>*{opacity:1!important;transform:none!important;transition:none!important}` });
  await p.evaluate(() => document.getElementById('intro').classList.add('fin'));
  await p.waitForTimeout(800);
  await p.screenshot({ path: `${out}/carton.png`, omitBackground: true });
  await b.close();
})();
