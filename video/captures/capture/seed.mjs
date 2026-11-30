// Démo « La Ligue C » (données fictives) pour la vidéo promo.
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
  { title: 'Open 3x3 du Vieux-Port', type: '3x3', city: 'Marseille', region: "Provence-Alpes-Côte d'Azur", dateStart: '2027-05-15', dateEnd: '2027-05-16' },
  { title: 'Stage U15 de printemps', type: 'Stage', city: 'Lyon', region: 'Auvergne-Rhône-Alpes', dateStart: '2027-04-19', dateEnd: '2027-04-23' },
  { title: 'Détection U17 Grand Ouest', type: 'Détection', city: 'Nantes', region: 'Pays de la Loire', dateStart: '2027-03-06', dateEnd: '2027-03-06' },
  { title: 'Tournoi des Quais', type: 'Tournoi', city: 'Bordeaux', region: 'Nouvelle-Aquitaine', dateStart: '2027-06-12', dateEnd: '2027-06-13' },
  { title: 'Camp été Pyrénées', type: 'Camp', city: 'Toulouse', region: 'Occitanie', dateStart: '2027-07-12', dateEnd: '2027-07-17' },
  { title: 'Playground Night Paris', type: '3x3', city: 'Paris', region: 'Île-de-France', dateStart: '2027-06-05', dateEnd: '2027-06-05' },
  { title: 'Tournoi U13 de Lille', type: 'Tournoi', city: 'Lille', region: 'Hauts-de-France', dateStart: '2027-05-08', dateEnd: '2027-05-09' },
];
for (const e of autres) await mk('autre', e);
const EV = await mk('orga', {
  title: 'La Ligue C', type: 'Tournoi', city: 'Montpellier', region: 'Occitanie', lieu: 'Gymnase Jean Bouin, Montpellier',
  dateStart: '2027-06-27', dateEnd: '2027-07-04', poster: '/assets/demo-ligue-c.jpg',
  description: "Le tournoi d'été de Montpellier : qualifications chaque soir à 19 h, demi-finales le 3 juillet, finale le 4. Inscris ton équipe de 5 à 8 joueurs.",
  price: '150 € par équipe',
}, true);
await call('orga', 'PATCH', { r: 'insc', event: EV, reglages: 1 }, { inscription: {
  active: true, places: 16, categories: ['Poule A', 'Poule B', 'Repêchage'],
  documents: [{ nom: "Droit à l'image" }],
  questions: [{ preset: 'niveau', obligatoire: true }, { preset: 'maillot' }, { preset: 'urgence', obligatoire: true },
    { label: "Couleur de maillot de l'équipe", type: 'texte' }, { label: 'Déjà joué la Ligue C ?', type: 'ouinon' }],
  equipes: { active: true, min: 5, max: 8 },
  tarifs: [{ nom: 'Équipe', prix: 150 }], options: [{ nom: 'Maillots floqués', prix: 120 }],
  logistique: { repas: false, hebergement: false, groupes: ['Poule A', 'Poule B', 'Poule C', 'Poule D'] },
  pointage: { active: true, qr: true },
} });
const etat = await call('d0', 'GET', { r: 'insc', event: EV, etat: 1 });
const EQUIPES = ['Paillade Hoops', 'Les Lions du Petit Bard', 'Antigone Shooters', 'Celleneuve BC', 'Les Arceaux', 'Gambetta Squad', 'Port Marianne 5', 'Figuerolles Kings', 'Lemasson Crew', "Croix d'Argent Club", 'Beaux-Arts Ballers', 'Les Aubes United'];
const PRENOMS = ['Karim', 'Yanis', 'Bilal', 'Théo', 'Moussa', 'Lucas', 'Enzo', 'Ibrahim', 'Nolan', 'Sofiane', 'Axel', 'Mamadou', 'Hugo', 'Rayan'];
const ids = [];
for (let i = 0; i < 12; i++) {
  const membres = Array.from({ length: 5 + (i % 3) }, (_, k) => ({ nom: PRENOMS[(i * 3 + k) % PRENOMS.length] + ' ' + String.fromCharCode(65 + ((i + k) % 26)) + '.' }));
  const r = await call('d' + i, 'POST', { r: 'insc', event: EV }, {
    equipe: EQUIPES[i], membres, message: '',
    reponses: { niveau: ['Régional', 'Départemental', 'National'][i % 3], maillot: ['M', 'L', 'XL'][i % 3], urgence: { nom: 'Contact ' + (i + 1), tel: '06 4' + i + ' 11 22 33' } },
    tarif: etat.tarifs[0].id, options: i % 4 === 0 ? [etat.options[0].id] : [],
  });
  ids.push(r.id);
}
for (let i = 0; i < 9; i++) {
  await call('orga', 'PATCH', { r: 'insc', id: ids[i] }, {
    statut: 'validee', categories: [['Poule A', 'Poule B'][i % 2]],
    gestion: { paiement: { statut: i % 4 === 0 ? 'partiel' : i % 5 === 3 ? 'a_payer' : 'paye', recu: i % 4 === 0 ? 75 : 0 }, groupe: ['Poule A', 'Poule B', 'Poule C'][i % 3] },
  });
}
console.log(JSON.stringify({ EV, ids }));
