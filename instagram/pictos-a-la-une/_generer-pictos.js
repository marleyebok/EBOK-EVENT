const { chromium } = require('playwright');
const S = 'fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"';
const icons = {
  tournois: `<g ${S}><path d="M31 16H69V36C69 50 60 58 50 58C40 58 31 50 31 36Z"/><path d="M31 22H20V28C20 37 26 42 33 43"/><path d="M69 22H80V28C80 37 74 42 67 43"/><path d="M50 58V70"/><path d="M38 71H62L65 84H35Z"/></g>`,
  stages: `<g ${S}><path d="M26 50H74"/><rect x="14" y="30" width="10" height="40" rx="3"/><rect x="76" y="30" width="10" height="40" rx="3"/><rect x="26" y="37" width="8" height="26" rx="2.5"/><rect x="66" y="37" width="8" height="26" rx="2.5"/><path d="M6 50H12M88 50H94"/></g>`,
  camps: `<g ${S}><path d="M50 22L16 80H84Z"/><path d="M41 80L50 58L59 80"/><path d="M50 22L44 12M50 22L56 12"/><path d="M8 80H92"/></g>`,
  detections: `<g ${S}><circle cx="42" cy="42" r="24"/><path d="M60 60L84 84" stroke-width="10"/><path d="M30 38C31 32 36 28 42 27"/></g>`,
  '3x3': `<text x="50" y="86" text-anchor="middle" font-family="Anton" font-size="90" fill="currentColor">3</text>`,
  'clinic-coachs': `<g ${S}><rect x="22" y="18" width="56" height="70" rx="5"/><rect x="38" y="11" width="24" height="12" rx="3"/><path d="M33 38L43 48M43 38L33 48"/><circle cx="64" cy="70" r="6"/><path d="M44 56C54 54 60 56 62 62"/><path d="M55 59L62 62L63 55"/></g>`,
  'match-pro': `<g ${S}><circle cx="50" cy="50" r="35"/><path d="M50 15V85M15 50H85"/><path d="M26 25C38 37 38 63 26 75M74 25C62 37 62 63 74 75"/></g>`,
  voyages: `<g ${S}><rect x="14" y="32" width="72" height="50" rx="6"/><path d="M38 32V22C38 19 40 17 43 17H57C60 17 62 19 62 22V32"/><path d="M32 32V82M68 32V82"/></g>`,
  shows: `<g ${S}><path d="M50 12L61 37L88 39L67 57L74 84L50 69L26 84L33 57L12 39L39 37Z"/></g>`,
  handibasket: `<g ${S}><circle cx="44" cy="14" r="7" fill="currentColor"/><path d="M42 28V54H64L72 80"/><path d="M42 38H60"/><path d="M34 44A22 22 0 1 0 64 72"/></g>`,
};
const bordeaux = '#9B1C2C', beige = '#F1EDE5';
const html = (icon, bg, fg) => `<!DOCTYPE html><html><head>
<link href="https://fonts.googleapis.com/css2?family=Anton&display=swap" rel="stylesheet">
<style>html,body{margin:0}body{width:1080px;height:1080px;background:${bg};display:grid;place-items:center}
.t{width:700px;height:700px;box-sizing:border-box;border:34px solid ${fg};border-radius:150px 14px 150px 14px;display:grid;place-items:center;color:${fg}}
svg{width:470px;height:470px;overflow:visible}</style></head>
<body><div class="t"><svg viewBox="0 0 100 100">${icon}</svg></div></body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1080 } });
  for (const [k, ic] of Object.entries(icons)) for (const [v, bg, fg] of [['bordeaux', bordeaux, beige], ['beige', beige, bordeaux]]) {
    await p.setContent(html(ic, bg, fg), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: `${__dirname}/${k}-${v}.png` });
  }
  await b.close();
})();
