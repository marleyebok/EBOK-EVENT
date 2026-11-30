// node rendre.cjs → png/slide-XX.png (1080x1350)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const D = __dirname; fs.mkdirSync(path.join(D, 'png'), { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const f of fs.readdirSync(path.join(D, 'slides')).filter(f => f.endsWith('.html')).sort()) {
    await p.goto('file://' + path.join(D, 'slides', f)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
    await p.screenshot({ path: path.join(D, 'png', f.replace('.html', '.png')) });
  }
  await b.close();
})();
