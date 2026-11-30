// Démo « Camp d'été » à Lyon (données fictives) pour la vidéo v3.
import fs from 'node:fs';
const B = 'http://127.0.0.1:8790/api/events';
async function call(uid, method, q, body) {
  const r = await fetch(B + '?' + new URLSearchParams(q), { method, headers: { 'x-test-uid': uid, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch { j = t; }
  if (r.status >= 400) console.error('ERR', method, JSON.stringify(q), r.status, j);
  return j;
}
const mk = async (uid, ev, featured) => {
  const r = await call(uid, 'POST', {}, ev);
  await call('admin', 'PATCH', { id: r.id }, { status: 'approved', ...(featured ? { featured: true } : {}) });
  return r.id;
};
const autres = [
  { title: 'Open 3x3 du Vieux-Port', type: 'Circuit 3x3', city: 'Marseille', region: "Provence-Alpes-Côte d'Azur", dateStart: '2027-05-15', dateEnd: '2027-05-16' },
  { title: 'La Ligue C', type: 'Tournoi', city: 'Montpellier', region: 'Occitanie', dateStart: '2027-06-27', dateEnd: '2027-07-04' },
  { title: 'Détection U17 Grand Ouest', type: 'Détections', city: 'Nantes', region: 'Pays de la Loire', dateStart: '2027-03-06', dateEnd: '2027-03-06' },
  { title: 'Tournoi des Quais', type: 'Tournoi', city: 'Bordeaux', region: 'Nouvelle-Aquitaine', dateStart: '2027-06-12', dateEnd: '2027-06-13' },
  { title: 'Stage Pyrénées', type: 'Stage', city: 'Toulouse', region: 'Occitanie', dateStart: '2027-07-12', dateEnd: '2027-07-17' },
  { title: 'Playground Night Paris', type: 'Circuit 3x3', city: 'Paris', region: 'Île-de-France', dateStart: '2027-06-05', dateEnd: '2027-06-05' },
  { title: 'Tournoi U13 de Lille', type: 'Tournoi', city: 'Lille', region: 'Hauts-de-France', dateStart: '2027-05-08', dateEnd: '2027-05-09' },
];
// (pas d autres événements fictifs : la base contient les vrais)
const poster = 'data:image/jpeg;base64,' + fs.readFileSync('/tmp/claude-0/-home-user-EBOK-EVENT/d16d27bb-2421-5cb3-8420-47df50a0b437/scratchpad/promo/capture/affiche-camp.jpg').toString('base64');
const EV = await mk('orga', {
  title: "Camp d'été U11-U17", type: 'Camp', city: 'Lyon', region: 'Auvergne-Rhône-Alpes', lieu: 'Gymnase Mado Bonnet, Lyon 8e',
  dateStart: '2027-07-12', dateEnd: '2027-07-16', poster,
  description: 'Cinq jours de basket pour les U11 à U17 : technique individuelle, matchs, analyse vidéo. Pension complète ou externe.',
  price: 'De 250 à 390 €',
}, true);
await call('orga', 'PATCH', { r: 'insc', event: EV, reglages: 1 }, { inscription: {
  active: true, places: 48, categories: ['Licencié club', 'Nouveau', 'Fratrie'],
  documents: [{ nom: 'Autorisation parentale' }, { nom: "Droit à l'image" }],
  questions: [{ preset: 'naissance', obligatoire: true }, { preset: 'categorie', obligatoire: true }, { preset: 'poste' }, { preset: 'maillot' },
    { preset: 'regime' }, { preset: 'allergies' }, { preset: 'responsable', obligatoire: true }],
  tarifs: [{ nom: 'Pensionnaire', prix: 390 }, { nom: 'Externe', prix: 250 }], options: [{ nom: 'Navette gare Part-Dieu', prix: 20 }],
  logistique: { repas: true, hebergement: true, chambres: ['Chambre 1', 'Chambre 2', 'Dortoir A', 'Dortoir B'], groupes: ['U11', 'U13', 'U15', 'U17'] },
  pointage: { active: true, qr: true },
} });
const etat = await call('d0', 'GET', { r: 'insc', event: EV, etat: 1 });
const ids = [];
const P = ['Meneur', 'Arrière', 'Ailier', 'Ailier fort', 'Pivot'];
for (let i = 0; i < 12; i++) {
  const pens = i % 3 !== 2;
  const r = await call('d' + i, 'POST', { r: 'insc', event: EV }, { nb: 1, message: '',
    reponses: { naissance: `201${1 + (i % 4)}-0${1 + (i % 9)}-1${i % 9}`, categorie: ['U13', 'U15', 'U17', 'U11'][i % 4], poste: P[i % 5], maillot: ['S', 'M', 'L'][i % 3], responsable: { nom: 'Parent ' + (i + 1), tel: '06 1' + i + ' 22 33 44' } },
    tarif: (pens ? etat.tarifs[0] : etat.tarifs[1]).id, options: i % 3 === 0 ? [etat.options[0].id] : [],
    repas: pens ? 'Pension complète' : 'Demi-pension', hebergement: pens ? 'pensionnaire' : 'externe' });
  ids.push(r.id);
}
const ch = ['Chambre 1', 'Chambre 2', 'Dortoir A', 'Dortoir B'];
const blob = (n) => `https://demo.public.blob.vercel-storage.com/documents/${n}.pdf`;
for (let i = 0; i < 12; i++) {
  if (i >= 9) continue;
  const pens = i % 3 !== 2;
  await call('orga', 'PATCH', { r: 'insc', id: ids[i] }, { statut: 'validee', categories: i % 3 === 0 ? ['Licencié club'] : ['Nouveau'],
    gestion: { paiement: { statut: i % 4 === 0 ? 'partiel' : i % 5 === 3 ? 'a_payer' : 'paye', recu: i % 4 === 0 ? 150 : 0 }, groupe: ['U13', 'U15', 'U17', 'U11'][i % 4], chambre: pens ? ch[i % 4] : '' } });
  // documents déposés par les familles
  for (const d of etat.documents || []) await call('d' + i, 'PATCH', { r: 'insc', id: ids[i], doc: d.id }, { url: blob(`d${i}-${d.id}`) });
  if (i % 2 === 0) await call('orga', 'PATCH', { r: 'insc', id: ids[i] }, { docs: Object.fromEntries((etat.documents || []).map((d) => [d.id, 'valide'])) });
}
console.log(JSON.stringify({ EV, ids }));
