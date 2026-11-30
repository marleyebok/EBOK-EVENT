// Captures « ordinateur » (1280x800 @2x) des outils organisateur + accueil tablette, pour le carrousel « Organisateurs v2 ».
// Prérequis : base fraîche + seed-camp.mjs. Usage : node capture-ordi.js <dossier de sortie>
const { chromium } = require('playwright'); const fs = require('fs');
const { EV, ids } = JSON.parse(fs.readFileSync(__dirname + '/seed-camp.json', 'utf8'));
const OUT = process.argv[2]; const API = 'http://127.0.0.1:8790';
const call = async (uid, method, path, body) => {
  const r = await fetch(API + path, { method, headers: { 'x-test-uid': uid, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); if (r.status >= 400) console.log('ERR', method, path, r.status, t.slice(0, 160)); try { return JSON.parse(t); } catch { return t; }
};
const L = {};
(async () => {
  // Données de démo : documents déposés par la famille 5, pointage de 5 joueurs, un co-organisateur
  const etat = await call('d5', 'GET', `/api/events?r=insc&event=${EV}&etat=1`);
  const docs = (etat.documents || []).map(d => d.id);
  for (const [i, d] of docs.entries()) await call('d5', 'PATCH', `/api/events?r=insc&id=${ids[5]}&doc=${d}`, { url: `https://demo.public.blob.vercel-storage.com/event/d5/documents/${i ? 'droit-image' : 'autorisation'}.pdf` });
  if (docs[0]) await call('orga', 'PATCH', `/api/events?r=insc&id=${ids[5]}`, { docs: { [docs[0]]: 'valide' } });

  const b = await chromium.launch(); const errs = [];
  const page = async (vp, mobile) => {
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 2, isMobile: !!mobile, hasTouch: !!mobile, locale: 'fr-FR' });
    await ctx.addCookies([{ name: 'test_uid', value: 'orga', domain: '127.0.0.1', path: '/' }]);
    await ctx.addInitScript(() => { try { localStorage.setItem('ebok_intro_vue', '1'); } catch (e) {} });
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
    await p.goto(API + '/'); await p.waitForTimeout(2600);
    await p.evaluate(() => window.EBOK.onAuthChanged({ uid: 'orga', email: 'orga@test.fr', displayName: 'Olivia Orga', getIdToken: async () => null }, {}, false));
    await p.waitForTimeout(900); await p.evaluate(() => { if (typeof closeOnboarding === 'function') closeOnboarding(); });
    await p.addStyleTag({ content: '#ebokBandeau{display:none !important} html{scroll-snap-type:none !important}' });
    return p;
  };
  const p = await page({ width: 1280, height: 800 });
  const shot = async (n) => { await p.waitForTimeout(700); await p.screenshot({ path: `${OUT}/${n}.png` }); };
  const vers = async (sel, dy = -90) => { await p.evaluate(([s, dy]) => { const e = document.querySelector(s); if (e) { e.scrollIntoView({ block: 'start' }); scrollBy(0, dy); } }, [sel, dy]); await p.waitForTimeout(500); };
  const go = async (sous) => { await p.evaluate(([id, s]) => { orga.sel = id; orga.sous = s; window.mesOnglet = 'organise'; showPage('mes'); }, [EV, sous]); await p.waitForTimeout(2200); };
  const fermer = () => p.evaluate(() => { const m = document.getElementById('inscritModal'); if (m) { m.classList.remove('open'); m.setAttribute('aria-hidden', 'true'); } });

  // Accueil + aperçu carte (diffusion)
  await p.evaluate(() => scrollTo(0, 0)); await shot('d-home');
  await p.evaluate(() => { const pins = [...document.querySelectorAll('#pinLayer .pin')]; const q = pins.find(x => /Talence/.test((showTooltip(x), document.getElementById('mapTooltip').textContent)) && x.classList.contains('pin-cluster')); if (q) showTooltip(q); });
  await shot('d-carte');
  // Publier : assistant IA
  await p.evaluate(() => showPage('create')); await p.waitForTimeout(1400); await p.click('#wzChoiceIa').catch(() => {}); await p.waitForTimeout(900);
  await vers('#ia-drop', -420); await shot('d-publier');
  // Tableau de bord + inscrits
  await go('inscrits'); await vers('#orgaDash', -70); await shot('d-dash');
  await vers('[data-sous="inscrits"]', -70); await shot('d-liste');
  // Fiche d'un inscrit (paiement) puis documents
  await p.evaluate(id => ouvrirInscrit(id), ids[4]); await p.waitForTimeout(1200); await shot('d-inscrit');
  await fermer(); await p.evaluate(id => ouvrirInscrit(id), ids[5]); await p.waitForTimeout(1200);
  await p.evaluate(() => { const e = document.querySelector('.ins-docs'); if (e) e.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(500); await shot('d-docs');
  await fermer();
  // Messages
  await p.click('[data-sous="messages"]'); await p.waitForTimeout(800);
  await p.fill('#odSujet', 'Infos pratiques du camp'); await p.fill('#odTexte', "Salut à tous ! Rendez-vous lundi 9 h au gymnase Mado Bonnet. Pensez à votre licence, une gourde et deux tenues. À lundi !");
  await vers('#odMsgForm', -140); await shot('d-message');
  // Réglages : formulaire, tarifs, logistique
  await go('reglages');
  await p.evaluate(() => { const e = document.getElementById('fmModele'); const c = e && (e.closest('fieldset,section,.od-card,.fm-bloc') || e.parentElement); if (c) { c.scrollIntoView({ block: 'start' }); scrollBy(0, -90); } }); await p.waitForTimeout(500);
  await shot('d-form');
  await vers('#fmTarifs', -150); await shot('d-tarifs');
  await vers('#fmRepas', -120); await shot('d-logistique');
  // Jour J
  for (const i of [0, 1, 2, 4, 5]) await p.evaluate(([e, i]) => window.EBOK_DATA.pointerInscrit(e, i, true), [EV, ids[i]]);
  await go('jourj'); await vers('[data-sous="jourj"]', -70); await shot('d-jourj');
  // Export
  await go('inscrits'); await vers('[data-menu="odExportMenu"]', -260); await p.click('[data-menu="odExportMenu"]'); await p.waitForTimeout(500); await shot('d-export');
  // Co-organisateurs
  await go('equipe');
  await p.evaluate(async () => { const i = document.getElementById('odMail'); if (!i) return; i.value = 'coach.dupont@demo.fr'; document.getElementById('odInvite').requestSubmit(); await new Promise(r => setTimeout(r, 1500)); });
  await p.waitForTimeout(1000); await vers('#orgaDash', -70); await p.evaluate(() => { const t = document.querySelector('[data-sous="equipe"]'); if (t) { const y = t.getBoundingClientRect().top + scrollY - 120; scrollTo(0, y); } }); await shot('d-equipe');
  // Tablette : accueil
  const t = await page({ width: 820, height: 1180 }, true); await t.evaluate(() => scrollTo(0, 0)); await t.waitForTimeout(800);
  await t.screenshot({ path: `${OUT}/t-home.png` });
  console.log('erreurs', errs); await b.close();
})();
