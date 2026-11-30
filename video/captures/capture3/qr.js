const { chromium } = require('playwright');
const { EV } = require('./seed.json');
(async () => {
  const B='http://127.0.0.1:8790';
  const mine = await (await fetch(B+'/api/events?r=insc&mine=1',{headers:{'x-test-uid':'joueur'}})).json();
  const id = mine.inscriptions.find(i=>i.eventId===EV || i.event===EV || true).id;
  await fetch(B+'/api/events?r=insc&id='+id,{method:'PATCH',headers:{'x-test-uid':'orga','Content-Type':'application/json'},body:JSON.stringify({statut:'validee'})});
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:3, isMobile:true, hasTouch:true, locale:'fr-FR' });
  await ctx.addInitScript(() => { try { localStorage.setItem('ebok_intro_vu', '1'); } catch (e) {} });
  await ctx.addCookies([{ name:'test_uid', value:'joueur', domain:'127.0.0.1', path:'/' }]);
  const p = await ctx.newPage(); await p.goto(B+'/'); await p.waitForTimeout(2500);
  await p.evaluate(async()=>{ const d=await (await fetch('/api/account')).json(); window.EBOK.onAuthChanged({uid:'joueur',email:'joueur@test.fr',displayName:'Jade',getIdToken:async()=>null},d.profile,false); });
  await p.waitForTimeout(800); await p.evaluate(()=>{ if(typeof closeOnboarding==='function') closeOnboarding(); window.mesOnglet='inscriptions'; showPage('mes'); }); await p.waitForTimeout(1800);
  await p.evaluate(()=>scrollTo(0,0)); await p.waitForTimeout(300); await p.screenshot({ path:'../public/v5/mes-valide.png' });
  const ok = await p.evaluate(()=>{ const e=document.querySelector('.mi-qr-img'); if(e) e.scrollIntoView({block:'center'}); return !!e; });
  await p.waitForTimeout(500); await p.screenshot({ path:'../public/v5/qr.png' });
  console.log('QR visible:', ok); await b.close();
})();
