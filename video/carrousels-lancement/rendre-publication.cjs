// node rendre-publication.cjs → publication/*.png (1080x1350)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const D = path.join(__dirname, 'publication'); const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const f of fs.readdirSync(D).filter(f => f.endsWith('.html'))) {
    await p.goto('file://' + path.join(D, f)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(D, f.replace('.html', '.png')) });
  }
  await b.close();
})();
