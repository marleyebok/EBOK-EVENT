// Démo locale pour les 3 vidéos Instagram : COURCUTS Showcase (données du
// vrai site, fautes de frappe corrigées), organisé par « orga », inscrits fictifs.
import { pool } from '../../harness/test-lib.mjs';
import fs from 'node:fs';
const B = 'http://127.0.0.1:8790/api/events';
async function call(uid, method, q, body, path = B) {
  const r = await fetch(path + '?' + new URLSearchParams(q), { method, headers: { 'x-test-uid': uid, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch { j = t; }
  if (r.status >= 400) console.error('ERR', method, JSON.stringify(q), r.status, j);
  return j;
}
const prod = JSON.parse(fs.readFileSync(new URL('../../courcuts-prod.json', import.meta.url))).event;
const { rows } = await pool.query("SELECT id, data FROM event.events WHERE data->>'slug'='courcutsshowcase'");
const EV = rows[0].id;
const adresse = 'Halle des sports du SUAPS, Université de Bordeaux, allée Pierre de Coubertin, 33400 Talence';
const data = { ...rows[0].data, ...Object.fromEntries(Object.entries(prod).filter(([k]) => !['id', 'status', 'userId', 'featured', 'createdAt', 'favCount', 'poster'].includes(k))),
  lieu: adresse, infos: { ...prod.infos, adresse, horaires: '9 h - 18 h' },
  description: prod.description.replace('internationnal', 'international').replace('établissement,', 'établissements,'),
  lienInscription: '' };
await pool.query('UPDATE event.events SET data=$2, user_id=$3 WHERE id=$1', [EV, data, 'orga']);
// Inscriptions EBOK activées avec un formulaire de détection
await call('orga', 'PATCH', { r: 'insc', event: EV, reglages: 1 }, { inscription: {
  active: true, places: 30, documents: [{ nom: 'Autorisation parentale' }, { nom: 'Licence FFBB' }],
  questions: [{ preset: 'naissance', obligatoire: true }, { preset: 'categorie', obligatoire: true }, { preset: 'poste', obligatoire: true }, { preset: 'taille' },
    { preset: 'club' }, { preset: 'video' }, { preset: 'responsable' }, { preset: 'image' }, { preset: 'reglement' }],
  tarifs: [{ nom: 'Showcase 2 jours', prix: 89 }],
  pointage: { active: true, qr: true },
} });
// Fiche joueur de Jade (joueuse fictive) : pré-remplira son inscription
await call('joueur', 'POST', {}, { action: 'saveProfile', profile: { espace: 'joueur', role: 'Joueur', joueur: {
  naissance: '2009-04-12', sexe: 'Garçon', categorie: 'U18', taille: 191, poste: 'Ailier', niveau: 'National', club: 'JSA Bordeaux',
  video: 'https://youtube.com/@highlights', tel: '06 12 34 56 78', responsable: { nom: 'Sarah Martin', tel: '07 61 22 33 44', email: '' } } } }, 'http://127.0.0.1:8790/api/account');
// Fiche organisateur
await call('orga', 'POST', {}, { action: 'saveProfile', profile: { espace: 'organisateur', role: 'Organisateur', orgname: 'COURTCUTS', orgsite: 'https://courtcuts.fr', orginsta: 'courtcuts',
  orgsalle: 'Halle des sports du SUAPS', orgadresse: 'Allée Pierre de Coubertin, 33400 Talence', orgville: 'Talence' } }, 'http://127.0.0.1:8790/api/account');
// 12 inscrits fictifs
const P = ['Meneur', 'Arrière', 'Ailier', 'Ailier fort', 'Pivot'], CAT = ['U15', 'U17', 'U18', 'U21'], CLUBS = ['Stade Montois', 'JSA Bordeaux', 'Pau Basket Club', 'ASPTT Limoges', 'Union Tarbes', 'BC Angoulême'];
const etat = await call('d0', 'GET', { r: 'insc', event: EV, etat: 1 });
const ids = [];
for (let i = 0; i < 12; i++) {
  const r = await call('d' + i, 'POST', { r: 'insc', event: EV }, { nb: 1, message: '', consentement: true,
    reponses: { naissance: `200${5 + (i % 5)}-0${1 + (i % 9)}-1${i % 9}`, categorie: CAT[i % 4], poste: P[i % 5], taille: 175 + (i * 7) % 30, club: CLUBS[i % 6],
      responsable: { nom: 'Parent ' + (i + 1), tel: '06 1' + i + ' 22 33 44' }, image: 'oui', reglement: 'oui' },
    tarif: etat.tarifs[0].id });
  ids.push(r.id);
}
// Statuts variés : 7 validées, 1 refus, le reste en attente
for (const [k, st] of [[0, 'validee'], [1, 'validee'], [2, 'validee'], [3, 'validee'], [5, 'validee'], [6, 'validee'], [8, 'validee'], [9, 'refusee']])
  await call('orga', 'PATCH', { r: 'insc', id: ids[k] }, { statut: st });
fs.writeFileSync(new URL('./seed.json', import.meta.url), JSON.stringify({ EV, ids }));
console.log('ok', EV, ids.length, 'inscrits');
process.exit(0);
