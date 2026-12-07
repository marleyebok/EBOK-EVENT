// node rendre.cjs → png/<slide>.png (1080x1350) + planche-a/b/c.png (aperçu de chaque carrousel)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const D = __dirname; fs.mkdirSync(path.join(D, 'png'), { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  const only = process.argv[2] === 'maquettes' ? null : process.argv[2];
  const dir = process.argv[2] === 'maquettes' ? 'maquettes' : 'slides', outd = dir === 'maquettes' ? 'maquettes' : 'png';
  for (const f of fs.readdirSync(path.join(D, dir)).filter(f => f.endsWith('.html') && (!only || f.startsWith(only))).sort()) {
    await p.goto('file://' + path.join(D, dir, f)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(D, outd, f.replace('.html', '.png')) });
  }
  await b.close();
})();
