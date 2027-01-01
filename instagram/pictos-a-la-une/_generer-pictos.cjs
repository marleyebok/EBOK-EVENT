const { chromium } = require('playwright');
const S = 'fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"';
const icons = {
  tournois: `<g ${S}><path d="M31 16H69V36C69 50 60 58 50 58C40 58 31 50 31 36Z"/><path d="M31 22H20V28C20 37 26 42 33 43"/><path d="M69 22H80V28C80 37 74 42 67 43"/><path d="M50 58V70"/><path d="M38 71H62L65 84H35Z"/></g>`,
  stages: `<g ${S}><path d="M26 50H74"/><rect x="14" y="30" width="10" height="40" rx="3"/><rect x="76" y="30" width="10" height="40" rx="3"/><rect x="26" y="37" width="8" height="26" rx="2.5"/><rect x="66" y="37" width="8" height="26" rx="2.5"/><path d="M6 50H12M88 50H94"/></g>`,
  camps: `<g ${S}><path d="M50 22L16 80H84Z"/><path d="M41 80L50 58L59 80"/><path d="M50 22L44 12M50 22L56 12"/><path d="M8 80H92"/></g>`,
  detections: `<g ${S}><circle cx="42" cy="42" r="24"/><path d="M60 60L84 84" stroke-width="10"/><path d="M30 38C31 32 36 28 42 27"/></g>`,
  '3x3': `<text x="50" y="71" text-anchor="middle" font-family="Anton" font-size="60" fill="currentColor">3x3</text>`,
  'clinic-coachs': `<g ${S}><rect x="22" y="18" width="56" height="70" rx="5"/><rect x="38" y="11" width="24" height="12" rx="3"/><path d="M33 38L43 48M43 38L33 48"/><circle cx="64" cy="70" r="6"/><path d="M44 56C54 54 60 56 62 62"/><path d="M55 59L62 62L63 55"/></g>`,
  'match-pro': `<g ${S}><circle cx="50" cy="50" r="35"/><path d="M50 15V85M15 50H85"/><path d="M26 25C38 37 38 63 26 75M74 25C62 37 62 63 74 75"/></g>`,
  voyages: `<g ${S}><rect x="14" y="32" width="72" height="50" rx="6"/><path d="M38 32V22C38 19 40 17 43 17H57C60 17 62 19 62 22V32"/><path d="M32 32V82M68 32V82"/></g>`,
  shows: `<g ${S}><path d="M50 12L61 37L88 39L67 57L74 84L50 69L26 84L33 57L12 39L39 37Z"/></g>`,
  handibasket: `<g ${S}><circle cx="44" cy="14" r="7" fill="currentColor"/><path d="M42 28V54H64L72 80"/><path d="M42 38H60"/><path d="M34 44A22 22 0 1 0 64 72"/></g>`,
};

const icons2 = {
  tournois: `<g ${S}><path d="M6 18H24V38H6M6 62H24V82H6M24 28H40V72H24M40 50H52"/><path d="M60 30H92V40C92 51 85 57 76 57C67 57 60 51 60 40Z"/><path d="M76 57V66M67 70H85"/></g>`,
  stages: `<g ${S}><circle cx="50" cy="57" r="30"/><path d="M50 57V40M50 57L61 64"/><path d="M42 12H58M50 12V27M75 31L82 24"/></g>`,
  camps: `<g ${S}><path d="M50 12C62 28 68 38 64 50C62 58 57 62 50 62C43 62 38 58 36 50C32 38 40 30 44 22C46 32 50 34 52 30C54 25 53 18 50 12Z"/><path d="M20 86L80 68M20 68L80 86"/></g>`,
  detections: `<g ${S}><path d="M6 50C20 28 35 20 50 20C65 20 80 28 94 50C80 72 65 80 50 80C35 80 20 72 6 50Z"/><circle cx="50" cy="50" r="17"/><path d="M33 50H67M42 35C46 42 46 58 42 65M58 35C54 42 54 58 58 65"/></g>`,
  '3x3': `<g ${S}><path d="M10 14H90V86H10Z"/><path d="M40 14A10 10 0 0 0 60 14"/><path d="M16 86V68A34 34 0 0 1 84 68V86"/><path d="M39 86V58H61V86"/><circle cx="50" cy="76" r="4"/></g>`,
  'clinic-coachs': `<g ${S}><path d="M88 38H42A22 22 0 1 0 64 60V52H88Z"/><circle cx="42" cy="60" r="6"/></g>`,
  'match-pro': `<g ${S}><rect x="16" y="10" width="68" height="42" rx="3"/><rect x="38" y="26" width="24" height="16"/><path d="M30 52H70"/><path d="M33 52L40 84H60L67 52M44 52L47 84M56 52L53 84M37 68H63"/></g>`,
  voyages: `<g ${S}><path d="M8 46L92 14L67 86L48 58Z"/><path d="M48 58L92 14M48 58V80L60 68"/></g>`,
  shows: `<g ${S}><rect x="36" y="8" width="28" height="46" rx="14"/><path d="M36 28H44M56 28H64M36 38H44M56 38H64"/><path d="M24 42C24 57 35 68 50 68C65 68 76 57 76 42"/><path d="M50 68V84M36 86H64"/></g>`,
  handibasket: `<g ${S}><circle cx="36" cy="16" r="7" fill="currentColor"/><path d="M34 30V54H56L64 80"/><path d="M34 38L58 28"/><path d="M26 44A22 22 0 1 0 56 72"/><circle cx="76" cy="20" r="12"/><path d="M64 20H88M76 8V32"/></g>`,
  agenda: `<g ${S}><rect x="12" y="20" width="76" height="66" rx="7"/><path d="M12 38H88M32 11V27M68 11V27"/></g><g fill="currentColor"><rect x="24" y="48" width="11" height="11" rx="3"/><rect x="44.5" y="48" width="11" height="11" rx="3"/><rect x="65" y="48" width="11" height="11" rx="3"/><rect x="24" y="66" width="11" height="11" rx="3"/><rect x="44.5" y="66" width="11" height="11" rx="3"/></g>`,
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
  for (const [dir, set] of [['', icons], ['pack-2/', icons2]]) for (const [k, ic] of Object.entries(set)) for (const [v, bg, fg] of [['bordeaux', bordeaux, beige], ['beige', beige, bordeaux]]) {
    await p.setContent(html(ic, bg, fg), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: `${__dirname}/${dir}${k}-${v}.png` });
  }
  await b.close();
})();
