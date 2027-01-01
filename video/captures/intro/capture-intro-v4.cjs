// Intro de ebok.fr pour le Reel présentation V4 (bandeau « 2027 ») : canevas + bandeau du haut, image par image
// (les 10 villes s'allument au passage de l'onde), puis le carton de fin seul, sur fond transparent,
// sans la ligne « ou choisis ta région sur la carte ».
// node captures/intro/capture-intro-v4.cjs remotion/public/reel2/intro-v4
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2];
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3 });
  await p.goto('https://ebok.fr/?intro=1&t=0', { waitUntil: 'networkidle' });
  await p.waitForFunction(() => window.EbokIntro, null, { timeout: 90000 });
  await p.addStyleTag({ content: '#introFin,#introSon,#introPasser,#introBulle{display:none!important} .intro canvas{animation:none!important} .intro-hud,.intro-hud *{transition:none!important}' });
  await p.evaluate(() => { const e = document.querySelector('.intro-hud-titre'); if (e) e.innerHTML = e.innerHTML.replace('2030', '2027'); });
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
  await b.close();
})();
