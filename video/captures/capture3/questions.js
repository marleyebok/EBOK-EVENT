const { chromium } = require('playwright');
const { EV } = require('./seed.json');
(async () => {
  const B='http://127.0.0.1:8790'; const b = await chromium.launch();
  const ctx = await b.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:3, isMobile:true, hasTouch:true, locale:'fr-FR' });
  await ctx.addInitScript(() => { try { localStorage.setItem('ebok_intro_vu', '1'); } catch (e) {} });
  await ctx.addCookies([{ name:'test_uid', value:'orga', domain:'127.0.0.1', path:'/' }]);
  const p = await ctx.newPage(); await p.goto(B+'/'); await p.waitForTimeout(2500);
  await p.evaluate(async()=>{ const d=await (await fetch('/api/account')).json(); window.EBOK.onAuthChanged({uid:'orga',email:'orga@test.fr',displayName:'COURTCUTS',getIdToken:async()=>null},d.profile,false); });
  await p.waitForTimeout(800); await p.addStyleTag({ content: '#ebokBandeau{display:none !important}' });
  await p.evaluate(id=>{ if(typeof closeOnboarding==='function') closeOnboarding(); orga.sel=id; orga.sous='reglages'; window.mesOnglet='organise'; showPage('mes'); }, EV); await p.waitForTimeout(2000);
  const r = await p.evaluate(()=>{ const e=document.getElementById('fmModele'); const c=e && (e.closest('fieldset,section,.od-card,.fm-bloc')||e.parentElement); c.scrollIntoView({block:'start'}); scrollBy(0,-70); return !!c; });
  await p.waitForTimeout(600); await p.screenshot({ path:'../public/v5/orga-questions.png' });
  await p.evaluate(()=>scrollBy(0,520)); await p.waitForTimeout(400); await p.screenshot({ path:'../public/v5/orga-questions2.png' });
  console.log('ok', r); await b.close();
})();
