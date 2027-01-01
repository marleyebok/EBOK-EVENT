/* =========================================================
   EBOK — LOGIQUE APPLICATIVE
   Navigation, filtres, carte, calendrier, recherche, détail
   événement, carrousel. S'appuie sur les données de data.js.
   ========================================================= */
function isPast(ev){ return ev.dateEnd < TODAY; }

let currentGallery = [];

// Libellés/couleurs de disponibilité des places.
const DISPO_META = {
  dispo:   { label: 'Places dispo',   cls: 'dispo-dispo'   },
  limite:  { label: 'Bientôt complet', cls: 'dispo-limite'  },
  complet: { label: 'Complet',         cls: 'dispo-complet' }
};

// Catégories d'âge. Un événement peut en viser plusieurs : `age` est une liste.
const AGE_OPTIONS = ['Tout public', 'U7', 'U9', 'U11', 'U13', 'U15', 'U17',
  'U18', 'U21', 'Adulte', 'Non renseigné'];

/* Les fiches publiées avant le passage au multi-choix portent une tranche
   unique ("Séniors (18-35 ans)"…). Plutôt que de réécrire la base, on traduit
   ces valeurs à la lecture : rien n'est perdu, et une fiche rouverte puis
   enregistrée repart naturellement au nouveau format. */
const LEGACY_AGES = {
  'Enfants':  ['U7', 'U9', 'U11'],
  'Ados':     ['U13', 'U15', 'U17'],
  'Séniors':  ['Adulte'],
  'Vétérans': ['Adulte']
};

/* Renvoie toujours une liste de tranches, quel que soit le format stocké. */
function ageList(age){
  if(Array.isArray(age)) return age.filter(Boolean);
  const raw = String(age == null ? '' : age).trim();
  if(!raw) return [];
  if(AGE_OPTIONS.includes(raw)) return [raw];
  for(const prefix in LEGACY_AGES){
    if(raw.startsWith(prefix)) return LEGACY_AGES[prefix];
  }
  return [raw];   // valeur inattendue : on l'affiche plutôt que de la perdre
}

function ageLabel(age){
  const list = ageList(age);
  return list.length ? list.join(', ') : 'Non renseigné';
}

/* Public d'un événement pour les listes (âges, sexe) : seulement ce que
   l'organisateur a vraiment renseigné, pour que chaque mot affiché apprenne
   quelque chose. */
function publicCourt(ev){
  const ages = ageList(ev.age).join(', ');
  return [ages, ev.sexe].filter(Boolean);
}

/* Remplit un conteneur de cases à cocher (les 11 tranches) et coche `selected`. */
function renderAgeChoices(containerId, selected){
  const box = document.getElementById(containerId);
  if(!box) return;
  const on = new Set(ageList(selected));
  box.innerHTML = AGE_OPTIONS.map(opt=>`
    <label class="chip-choice">
      <input type="checkbox" value="${opt}"${on.has(opt) ? ' checked' : ''}>
      <span>${opt}</span>
    </label>`).join('');
}

/* Tranches cochées dans un conteneur. */
function readAgeChoices(containerId){
  const box = document.getElementById(containerId);
  if(!box) return [];
  return Array.from(box.querySelectorAll('input[type="checkbox"]:checked')).map(i=> i.value);
}

const DEFAULT_COUNTRY = 'France';

/* Un événement sans pays est en France : c'était le seul cas possible avant
   l'ouverture à l'international, et les fiches existantes n'ont pas ce champ. */
function eventCountry(ev){
  return (ev && ev.pays ? String(ev.pays) : DEFAULT_COUNTRY).trim() || DEFAULT_COUNTRY;
}
function isAbroad(ev){
  return eventCountry(ev) !== DEFAULT_COUNTRY;
}


/* Codes ISO 3166-1 des pays. Les libellés français sont dérivés au moment de
   l'affichage : embarquer la liste des noms coûterait plusieurs kilo-octets
   pour un champ ouvert une fois par publication. */
const COUNTRY_CODES = ('AD AE AF AG AL AM AO AR AT AU AZ BA BB BD BE BF BG BH BI BJ BN BO BR BS BT BW BY BZ ' +
  'CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FM FR GA GB GD GE ' +
  'GH GM GN GQ GR GT GW GY HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KI KM KN KP KR KW KZ LA LB ' +
  'LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NR ' +
  'NZ OM PA PE PG PH PK PL PT PW PY QA RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SY SZ TD ' +
  'TG TH TJ TL TM TN TO TR TT TV TZ UA UG US UY UZ VC VE VN VU WS YE ZA ZM ZW').split(' ');

let countryNamesCache = null;
function countryNames(){
  if(countryNamesCache) return countryNamesCache;
  let names;
  try{
    const dn = new Intl.DisplayNames(['fr'], { type: 'region' });
    names = COUNTRY_CODES.map(c => dn.of(c)).filter(n => n && n !== DEFAULT_COUNTRY);
  }catch(e){
    names = [];   // navigateur sans Intl.DisplayNames : le champ reste utilisable
  }
  countryNamesCache = [...new Set(names)].sort((a, b) => a.localeCompare(b, 'fr'));
  return countryNamesCache;
}

/* Pays francophones visés en priorité : affichés juste sous la France. Le
   Québec est au Canada (la province va dans le champ « région »). */
const PAYS_FRANCOPHONES = ['Belgique', 'Suisse', 'Canada', 'Luxembourg'];

/* Remplit un <select> avec la liste des pays : France, puis les pays
   francophones visés, puis tous les autres. */
function renderCountrySelect(id, selected){
  const el = document.getElementById(id);
  if(!el) return;
  const current = selected || DEFAULT_COUNTRY;
  const autres = countryNames().filter(n => !PAYS_FRANCOPHONES.includes(n));
  const opt = n => `<option value="${esc(n)}"${n === current ? ' selected' : ''}>${esc(n)}</option>`;
  el.innerHTML = opt(DEFAULT_COUNTRY)
    + `<optgroup label="Francophonie">${PAYS_FRANCOPHONES.map(opt).join('')}</optgroup>`
    + `<optgroup label="Autres pays">${autres.map(opt).join('')}</optgroup>`;
}

/* Les détails de voyage (départ, destination, logement) ne concernent que les
   événements de type « Voyage » : ailleurs le bloc reste masqué. */
function toggleVoyageBlock(blockId, type){
  const box = document.getElementById(blockId);
  if(box) box.classList.toggle('hidden', type !== 'Voyage');
}

const VOYAGE_FIELDS = ['dateDepart', 'dateRetour', 'lieuxDepart', 'lieuRetour', 'destination', 'logement'];
const VOYAGE_INPUT_SUFFIX = {
  dateDepart:  'voy-date-depart',
  dateRetour:  'voy-date-retour',
  lieuxDepart: 'voy-lieux-depart',
  lieuRetour:  'voy-lieu-retour',
  destination: 'voy-destination',
  logement:    'voy-logement'
};

/* Lit le bloc voyage d'un formulaire ("c" création / "e" édition).
   Renvoie null hors type Voyage, pour ne rien stocker d'inutile. */
function readVoyage(prefix, type){
  if(type !== 'Voyage') return null;
  const out = {};
  let filled = false;
  for(const key of VOYAGE_FIELDS){
    const el = document.getElementById(`${prefix}-${VOYAGE_INPUT_SUFFIX[key]}`);
    const v = (el && el.value || '').trim();
    out[key] = v;
    if(v) filled = true;
  }
  return filled ? out : null;
}

/* Remplit le bloc voyage d'un formulaire. */
function fillVoyage(prefix, voyage){
  const v = voyage || {};
  for(const key of VOYAGE_FIELDS){
    const el = document.getElementById(`${prefix}-${VOYAGE_INPUT_SUFFIX[key]}`);
    if(el) el.value = v[key] || '';
  }
}

function eventCardHtml(ev){
  return `
    <div class="event-card" data-id="${esc(ev.id)}">
      <div class="card-media">
        ${safeImg(ev.poster) ? `<img src="${esc(safeImg(ev.poster))}" alt="Affiche ${esc(ev.title)}">` : `<div class="card-noposter"><span class="card-noposter-ville">${esc(ev.city || ev.type || '')}</span></div>`}
        <span class="card-type-badge" style="background:${typeColor(ev.type)}">${esc(ev.type)}</span>
        ${isPast(ev) ? `<span class="card-past-badge">Terminé</span>` : ``}
        ${ev.dispo && DISPO_META[ev.dispo] ? `<span class="dispo-badge ${DISPO_META[ev.dispo].cls}">${DISPO_META[ev.dispo].label}</span>` : ``}
        <button class="fav-btn ${favorites.has(ev.id) ? 'active' : ''}" data-fav="${esc(ev.id)}" aria-label="Enregistrer en favori" title="Mettre de côté">${ico('heart')}</button>
        <span class="fav-count ${Number(ev.favCount) > 0 ? '' : 'hidden'}" data-fav-count="${esc(ev.id)}" title="Personnes intéressées">${Number(ev.favCount) || ''}</span>
        ${currentIsAdmin ? `<button class="edit-btn" data-edit="${esc(ev.id)}" aria-label="Modifier cet événement" title="Modifier">${ico('edit')}</button>` : ``}
      </div>
      <div class="card-body">
        <h4><a class="card-link" href="${esc(urlEvenement(ev))}" data-spa>${esc(ev.title)}</a></h4>
        <div class="card-meta">
          <b>${esc(ev.city)}</b> · ${fmtDateRange(ev.dateStart, ev.dateEnd)}<br>
          ${esc(publicCourt(ev).join(' · '))}
        </div>
      </div>
    </div>`;
}


let selectedRegion = '';

/* Les régions se choisissent dans une liste, jamais au clavier : mêmes noms
   que sur la carte et dans la base de villes, donc aucune faute de frappe
   possible. Métropole par ordre alphabétique, puis outre-mer. */
function listeRegions(){
  const tri = (a, b)=> a.localeCompare(b, 'fr');
  const metro = FRANCE_REGIONS.map(r=> r.name).sort(tri);
  const outreMer = (typeof FRANCE_INSETS !== 'undefined' ? FRANCE_INSETS.map(r=> r.name) : []).sort(tri);
  return { metro, outreMer };
}
function fillRegionSelect(id, libelleVide){
  const sel = document.getElementById(id);
  if(!sel) return;
  const { metro, outreMer } = listeRegions();
  const opts = l=> l.map(n=> `<option value="${esc(n)}">${esc(n)}</option>`).join('');
  sel.innerHTML = `<option value="">${esc(libelleVide)}</option>
    <optgroup label="Métropole">${opts(metro)}</optgroup>
    ${outreMer.length ? `<optgroup label="Outre-mer">${opts(outreMer)}</optgroup>` : ''}`;
}
/* Sélectionne une région. Une valeur hors liste (région d'un autre pays sur
   une fiche existante) est ajoutée plutôt que perdue. */
function setRegionValue(id, value){
  const sel = document.getElementById(id);
  if(!sel) return;
  const v = value || '';
  if(v && !Array.from(sel.options).some(o=> o.value === v)) sel.add(new Option(v, v));
  sel.value = v;
}

/* La région est une région française : hors de France, la case est grisée
   (et vidée quand l'utilisateur change de pays). `garder` laisse la valeur
   d'une fiche existante intacte à l'ouverture. */
function val_pays(id){ const el = document.getElementById(id); return (el && el.value) || DEFAULT_COUNTRY; }
function lierPaysRegion(paysId, regionId){
  const pays = document.getElementById(paysId), region = document.getElementById(regionId);
  if(!pays || !region) return;
  const synchro = (garder)=>{
    const etranger = (pays.value || DEFAULT_COUNTRY) !== DEFAULT_COUNTRY;
    if(etranger && !garder) region.value = '';
    region.disabled = etranger;
    region.title = etranger ? 'Sans objet hors de France' : '';
    const champ = region.closest('.field');
    if(champ) champ.classList.toggle('is-grise', etranger);
  };
  if(!pays.dataset.regionLiee){
    pays.dataset.regionLiee = '1';
    pays.addEventListener('change', ()=> synchro(false));
  }
  synchro(true);
}

function buildMap(){
  const svg = document.getElementById('franceMap');
  svg.setAttribute('viewBox', MAP_VIEWBOX);
  positionAllEvents();

  // Socle sombre (décalé vers le bas) = épaisseur / relief de la carte.
  const base = FRANCE_REGIONS.map(r=> `<path class="region-base" d="${r.d}"/>`).join('');
  // Faces supérieures : une région cliquable / survolable par zone.
  const tops = FRANCE_REGIONS.map(r=>
    `<path class="region" data-region="${r.name}" tabindex="0" role="button" aria-label="Région ${r.name}" d="${r.d}"><title>${r.name}</title></path>`
  ).join('');

  // Encart « reste du monde » : même principe qu'un territoire d'outre-mer,
  // une vignette cliquable qui ouvre la recherche des événements hors France.
  // Volontairement schématique — il ne localise rien, il sert de raccourci.
  const abroadCount = events.filter(isAbroad).length;
  const worldInset = `
    <g class="world-inset" tabindex="0" role="button"
       aria-label="Voir les événements hors de France${abroadCount ? ` (${abroadCount})` : ''}">
      <title>Événements internationaux${abroadCount ? ` — ${abroadCount}` : ''}</title>
      <rect class="inset-frame" x="12" y="16" width="104" height="104" rx="8"/>
      <g class="globe" transform="translate(64 62)">
        <circle class="globe-disc" r="30"/>
        <ellipse class="globe-line" rx="12" ry="30"/>
        <ellipse class="globe-line" rx="24" ry="30"/>
        <line class="globe-line" x1="-30" y1="0" x2="30" y2="0"/>
        <line class="globe-line" x1="-26" y1="-15" x2="26" y2="-15"/>
        <line class="globe-line" x1="-26" y1="15" x2="26" y2="15"/>
        <line class="globe-line" x1="0" y1="-30" x2="0" y2="30"/>
      </g>
      ${abroadCount ? `<circle class="world-badge-bg" cx="102" cy="30" r="12"/>
      <text class="world-badge" x="102" y="34" text-anchor="middle">${abroadCount}</text>` : ''}
      <text class="inset-label" x="64" y="112" text-anchor="middle">Monde</text>
    </g>`;

  // Encarts outre-mer (DROM) : cadre + territoire cliquable + libellé.
  const insetCounts = {};
  for(const ev of events){ const n = insetOf(ev); if(n) insetCounts[n] = (insetCounts[n] || 0) + 1; }
  const overseas = (typeof FRANCE_INSETS !== 'undefined') ? `
    <g class="overseas-layer">
      <line class="overseas-sep" x1="12" y1="${OVERSEAS_BAND_TOP-16}" x2="${MAP_W-12}" y2="${OVERSEAS_BAND_TOP-16}"/>
      <text class="overseas-caption" x="12" y="${OVERSEAS_BAND_TOP-6}">Outre-mer</text>
      ${FRANCE_INSETS.map(ins=> `<rect class="inset-frame" x="${ins.box.x}" y="${ins.box.y}" width="${ins.box.w}" height="${ins.box.h}" rx="8"/>`).join('')}
      <g id="insetLayer">
        ${FRANCE_INSETS.map(ins=> `<path class="region inset-region" data-region="${ins.name}" tabindex="0" role="button" aria-label="Territoire ${ins.name}" d="${ins.d}"><title>${ins.name}</title></path>`).join('')}
      </g>
      ${FRANCE_INSETS.map(ins=> `<text class="inset-label" x="${ins.cx}" y="${ins.labelY}" text-anchor="middle">${ins.name}</text>`).join('')}
      ${FRANCE_INSETS.map(ins=>{
        // Pastille du nombre d'événements du territoire, comme sur « Monde ».
        const n = insetCounts[ins.name] || 0;
        if(!n) return '';
        const bx = ins.box.x + ins.box.w - 14, by = ins.box.y + 14;
        return `<g class="inset-badge" role="button" tabindex="0" data-region="${ins.name}" aria-label="${n} événement${n > 1 ? 's' : ''} — ${ins.name}">
          <title>${ins.name} — ${n} événement${n > 1 ? 's' : ''}</title>
          <circle class="world-badge-bg" cx="${bx}" cy="${by}" r="12"/>
          <text class="world-badge" x="${bx}" y="${by + 4}" text-anchor="middle">${n}</text>
        </g>`;
      }).join('')}
    </g>` : '';

  // Le fond (régions, encarts) est dans un groupe qui se zoome ; les noms de
  // villes et les épingles sont dessinés par-dessus, à taille constante, et
  // recalculés à chaque changement de vue (renderMapOverlay).
  svg.innerHTML = `
    <g id="mapZoom">
      <g class="region-base-layer">${base}</g>
      <g class="region-layer" id="regionLayer">${tops}</g>
      ${overseas}
      ${worldInset}
    </g>
    <g class="city-layer" id="cityLayer"></g>
    <g class="pin-layer" id="pinLayer"></g>`;
  applyMapView();

  // Interactions régions : le relief au survol/focus est géré en CSS pur
  // (:hover / :focus) — pas de manipulation du DOM, donc plus d'effet
  // "bloqué en relief" quand la souris quitte la zone.
  // Clic = ouvre la recherche filtrée sur cette région.
  svg.querySelectorAll('.region, .inset-badge').forEach(reg=>{
    reg.addEventListener('click', ()=> openRegionSearch(reg.dataset.region));
    reg.addEventListener('keydown', e=>{
      if(e.key==='Enter' || e.key===' '){ e.preventDefault(); openRegionSearch(reg.dataset.region); }
    });
  });

  const world = svg.querySelector('.world-inset');
  if(world){
    world.addEventListener('click', openAbroadSearch);
    world.addEventListener('keydown', e=>{
      if(e.key==='Enter' || e.key===' '){ e.preventDefault(); openAbroadSearch(); }
    });
  }

  // Épingles et bulles : elles sont redessinées à chaque zoom, on écoute donc
  // leur calque plutôt que chacune.
  const pinLayer = svg.querySelector('#pinLayer');
  const activer = pin=>{
    if(pin.dataset.cluster != null){
      // Alvéole ou pastille d'un seul événement : on ouvre sa fiche directement.
      const g = mapClusters[Number(pin.dataset.cluster)];
      if(g && g.items.length === 1) openEvent(g.items[0].id);
      else zoomOnCluster(Number(pin.dataset.cluster));
    }
    else openEvent(pin.dataset.id);
  };
  const tactile = ()=> window.matchMedia && window.matchMedia('(hover: none)').matches;
  pinLayer.addEventListener('mouseover', e=>{ const pin = e.target.closest('.pin'); if(pin && !tactile()) showTooltip(pin); });
  pinLayer.addEventListener('mouseout', e=>{ if(e.target.closest('.pin') && !tactile()) hideTooltip(220); });
  pinLayer.addEventListener('click', e=>{
    const pin = e.target.closest('.pin');
    if(!pin) return;
    e.stopPropagation();
    // Écran tactile : le premier appui montre l'aperçu, le second agit.
    if(tactile()){
      const tt = document.getElementById('mapTooltip');
      const cle = pin.dataset.cluster != null ? 'c' + pin.dataset.cluster : 'e' + pin.dataset.id;
      if(!(tt && tt.classList.contains('show') && tt.dataset.cle === cle)){ showTooltip(pin); return; }
    }
    hideTooltip();
    activer(pin);
  });
  pinLayer.addEventListener('keydown', e=>{
    const pin = e.target.closest('.pin');
    if(pin && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); activer(pin); }
  });
}

/* =========================================================
   CARTE : ZOOM ET REGROUPEMENT DES ÉPINGLES
   ---------------------------------------------------------
   Plusieurs événements proches à l'écran sont fondus en une bulle qui porte
   leur nombre. En zoomant, la bulle se défait en bulles plus petites, puis en
   épingles. Le calcul se fait en distance à l'écran : c'est donc le zoom qui
   décide de ce qui est regroupé, pas la ville.
   ========================================================= */
const MAP_MAX_ZOOM = 8;
const CLUSTER_DIST = 27;                 // en unités de la carte, à l'écran
const mapView = { k: 1, x: 0, y: 0 };    // échelle et décalage du fond
let mapVisibleIds = null;                // événements retenus par les filtres (null = tous)
let mapClusters = [];
let mapTween = null;
/* Sur téléphone la carte est affichée deux fois plus petite : épingles et
   bulles sont agrandies d'autant (jusqu'à ×1,7) pour rester visibles et
   touchables du doigt. */
let mapUnit = 1;
function updateMapUnit(){
  const svg = document.getElementById('franceMap');
  const w = svg ? svg.getBoundingClientRect().width : 0;
  mapUnit = w ? Math.min(1.7, Math.max(1, MAP_W / w)) : 1;
}

function mapPt(x, y){ return [x * mapView.k + mapView.x, y * mapView.k + mapView.y]; }

function clusterEvents(list){
  const groups = [];
  // Ordre stable : le même zoom donne toujours les mêmes bulles.
  const sorted = list.slice().sort((a, b)=> String(a.id).localeCompare(String(b.id)));
  for(const ev of sorted){
    const [px, py] = mapPt(ev.x, ev.y);
    const g = groups.find(g=> Math.hypot(g.x - px, g.y - py) < CLUSTER_DIST * mapUnit);
    if(g){
      g.items.push(ev);
      g.x += (px - g.x) / g.items.length;
      g.y += (py - g.y) / g.items.length;
    }else{
      groups.push({ x: px, y: py, items: [ev] });
    }
  }
  return groups;
}

function pinSvg(ev, x, y){
  const c = TYPE_COLORS[ev.type] || '#607D8B';
  return `<g class="pin" data-id="${esc(ev.id)}" data-type="${esc(ev.type)}" data-sx="${x.toFixed(1)}" data-sy="${y.toFixed(1)}"
      tabindex="0" role="button" aria-label="${esc(ev.title)}">
    <circle class="core" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(8 * mapUnit).toFixed(1)}" fill="${c}"></circle>
    <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(2.6 * mapUnit).toFixed(1)}" fill="#fff"></circle>
  </g>`;
}

/* Carte, vue d'ensemble (zoom < 1,5) : tuiles à la forme du logo EBOK,
   teintées selon le nombre d'événements (choix du 27/11/2026, à la place des
   bulles bordeaux). Une fois zoomé : tuiles chiffrées pour les groupes,
   épingles de couleur pour les événements seuls. */
const ZOOM_DETAIL = 1.5;

/* Alvéoles hexagonales (repère de la carte, donc elles suivent le zoom). */
const ALVEOLE_R = 13;
function grouperEnAlveoles(list){
  const w = Math.sqrt(3) * ALVEOLE_R, h = 1.5 * ALVEOLE_R, bins = new Map();
  for(const ev of list){
    const row = Math.round(ev.y / h), off = (row & 1) ? w / 2 : 0, col = Math.round((ev.x - off) / w), k = row + ':' + col;
    if(!bins.has(k)) bins.set(k, { cx: col * w + off, cy: row * h, items: [] });
    bins.get(k).items.push(ev);
  }
  return [...bins.values()].map(b=>{ const [x, y] = mapPt(b.cx, b.cy); return { x, y, items: b.items }; });
}
/* Rectangle aux coins arrondis en diagonale (forme du logo). */
function formeLogo(x, y, w, h, r, r2){
  return `M${x + r},${y}H${x + w - r2}Q${x + w},${y} ${x + w},${y + r2}V${y + h - r}Q${x + w},${y + h} ${x + w - r},${y + h}H${x + r2}Q${x},${y + h} ${x},${y + h - r2}V${y + r}Q${x},${y} ${x + r},${y}Z`;
}

function renderMapOverlay(){
  const pinLayer = document.getElementById('pinLayer');
  const cityLayer = document.getElementById('cityLayer');
  if(!pinLayer || !cityLayer) return;
  updateMapUnit();
  const visible = (x, y)=> x > -60 && x < MAP_W + 60 && y > -60 && y < MAP_H + 60;

  // Les événements à l'étranger n'ont pas de place sur la carte des régions :
  // ils sont repris par la vignette mondiale.
  const shown = events.filter(ev=> !isAbroad(ev) && (!mapVisibleIds || mapVisibleIds.has(ev.id)));
  const vueEnsemble = mapView.k < ZOOM_DETAIL;
  if(vueEnsemble){
    mapClusters = grouperEnAlveoles(shown);
    cityLayer.innerHTML = '';
    pinLayer.innerHTML = mapClusters.map((g, i)=>{
      // Tuile à la forme du logo EBOK (coins arrondis en diagonale), même
      // grille, même taille et mêmes teintes que les alvéoles.
      const n = g.items.length, t = 19.5 * mapView.k;
      const niveau = n >= 5 ? 4 : n >= 3 ? 3 : n === 2 ? 2 : 1;
      return `<g class="pin pin-cluster pin-alveole" data-cluster="${i}" data-sx="${g.x.toFixed(1)}" data-sy="${g.y.toFixed(1)}"
          tabindex="0" role="button" aria-label="${n} événement${n > 1 ? 's' : ''} ici — zoomer">
        <path class="alveole niv-${niveau}" d="${formeLogo(g.x - t / 2, g.y - t / 2, t, t, t * 0.36, t * 0.08)}"></path>
      </g>`;
    }).join('') +
    // Les noms des grandes villes restent, par-dessus, pour se repérer.
    Object.entries(CITY_LABELS).map(([name, [cx, cy]])=>{
      const [x, y] = mapPt(cx, cy);
      return visible(x, y) ? `<text class="city-name city-name-alveole" x="${(x + 9).toFixed(1)}" y="${(y + 3.5).toFixed(1)}">${name}</text>` : '';
    }).join('');
    return;
  }
  mapClusters = clusterEvents(shown);
  // Libellés des villes : si une bulle ou une épingle est posée sur la ville,
  // le nom passe à droite de la bulle au lieu d'être caché dessous.
  const rayonGroupe = g=> g.items.length > 1 ? Math.min(12 + 3 * Math.sqrt(g.items.length), 30) * mapUnit : 8 * mapUnit;
  cityLayer.innerHTML = Object.entries(CITY_LABELS).map(([name, [cx, cy]])=>{
    const [x, y] = mapPt(cx, cy);
    if(!visible(x, y)) return '';
    const g = mapClusters.find(g=> Math.hypot(g.x - x, g.y - y) < rayonGroupe(g) + 10);
    if(g){
      const r = rayonGroupe(g);
      return `<text class="city-name" x="${(g.x + r + 5).toFixed(1)}" y="${(g.y + 4).toFixed(1)}">${name}</text>`;
    }
    return `<circle class="city-dot-halo" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6"></circle>
     <circle class="city-dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3"></circle>
     <text class="city-name" x="${(x + 8).toFixed(1)}" y="${(y + 3.5).toFixed(1)}">${name}</text>`;
  }).join('');
  const auMax = mapView.k >= MAP_MAX_ZOOM - 0.01;

  pinLayer.innerHTML = mapClusters.map((g, i)=>{
    if(!visible(g.x, g.y)) return '';
    const n = g.items.length;
    if(n === 1) return pinSvg(g.items[0], g.x, g.y);
    if(auMax){
      // Zoom maximal et toujours au même endroit (même salle, même ville) :
      // on écarte les épingles en couronne pour que chacune reste cliquable.
      const rayon = Math.max(15, n * 19 / (2 * Math.PI)) * mapUnit;
      return g.items.map((ev, j)=>{
        const a = (j / n) * 2 * Math.PI - Math.PI / 2;
        return pinSvg(ev, g.x + rayon * Math.cos(a), g.y + rayon * Math.sin(a));
      }).join('');
    }
    // Groupes une fois zoomé : tuiles chiffrées, même langage que la vue d'ensemble.
    {
      const t = 28 * mapUnit, niveau = n >= 5 ? 4 : n >= 3 ? 3 : 2;
      return `<g class="pin pin-cluster pin-alveole" data-cluster="${i}" data-sx="${g.x.toFixed(1)}" data-sy="${g.y.toFixed(1)}"
          tabindex="0" role="button" aria-label="${n} événements ici — zoomer">
        <path class="alveole niv-${niveau}" d="${formeLogo(g.x - t / 2, g.y - t / 2, t, t, t * 0.36, t * 0.08)}"></path>
        <text class="alveole-count${niveau >= 3 ? ' is-clair' : ''}" x="${g.x.toFixed(1)}" y="${(g.y + 4.2 * mapUnit).toFixed(1)}" font-size="${(12 * mapUnit).toFixed(1)}">${n}</text>
      </g>`;
    }
    const r = Math.min(12 + 3 * Math.sqrt(n), 30) * mapUnit;
    return `<g class="pin pin-cluster" data-cluster="${i}" data-sx="${g.x.toFixed(1)}" data-sy="${g.y.toFixed(1)}"
        tabindex="0" role="button" aria-label="${n} événements ici — zoomer">
      <circle class="cluster-halo" cx="${g.x.toFixed(1)}" cy="${g.y.toFixed(1)}" r="${(r + 6 * mapUnit).toFixed(1)}"></circle>
      <circle class="cluster-core" cx="${g.x.toFixed(1)}" cy="${g.y.toFixed(1)}" r="${r.toFixed(1)}"></circle>
      <text class="cluster-count" x="${g.x.toFixed(1)}" y="${(g.y + 4.6 * mapUnit).toFixed(1)}" font-size="${(13.5 * mapUnit).toFixed(1)}">${n}</text>
    </g>`;
  }).join('');
}

/* Applique la vue courante : déplace le fond, redessine épingles et libellés. */
function applyMapView(){
  const zoom = document.getElementById('mapZoom');
  if(zoom) zoom.setAttribute('transform', `translate(${mapView.x.toFixed(2)} ${mapView.y.toFixed(2)}) scale(${mapView.k.toFixed(4)})`);
  // Le relief du socle (7 px sous la carte) garde son épaisseur à l'écran.
  const socle = document.querySelector('#mapZoom .region-base-layer');
  if(socle) socle.style.transform = `translateY(${(7 / mapView.k).toFixed(3)}px)`;
  const wrap = document.getElementById('homeMapView');
  const zoomed = mapView.k > 1.001;
  if(wrap) wrap.classList.toggle('zoomed', zoomed);
  const out = document.getElementById('mapZoomOut'), inn = document.getElementById('mapZoomIn'), reset = document.getElementById('mapZoomReset');
  if(out) out.disabled = !zoomed;
  if(inn) inn.disabled = mapView.k >= MAP_MAX_ZOOM - 0.01;
  if(reset) reset.hidden = !zoomed;
  hideTooltip();
  renderMapOverlay();
}

/* Borne la vue : le fond ne peut pas sortir de son cadre. */
function clampMapView(k, x, y){
  k = Math.min(MAP_MAX_ZOOM, Math.max(1, k));
  x = Math.min(0, Math.max(MAP_W * (1 - k), x));
  y = Math.min(0, Math.max(MAP_H * (1 - k), y));
  return { k, x, y };
}
function setMapView(k, x, y, animate){
  const cible = clampMapView(k, x, y);
  if(mapTween){ cancelAnimationFrame(mapTween); mapTween = null; }
  const calme = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!animate || calme){ Object.assign(mapView, cible); applyMapView(); return; }
  const depart = { ...mapView }, t0 = performance.now(), duree = 320;
  const pas = now=>{
    const t = Math.min(1, (now - t0) / duree), e = 1 - Math.pow(1 - t, 3);
    mapView.k = depart.k + (cible.k - depart.k) * e;
    mapView.x = depart.x + (cible.x - depart.x) * e;
    mapView.y = depart.y + (cible.y - depart.y) * e;
    applyMapView();
    mapTween = t < 1 ? requestAnimationFrame(pas) : null;
  };
  mapTween = requestAnimationFrame(pas);
}
/* Zoome en gardant sous le doigt (ou le curseur) le point (sx, sy) de l'écran.
   (tx, ty) : où ce point doit se retrouver ; par défaut, là où il est. */
function zoomMapAt(k, sx, sy, animate, tx, ty){
  k = Math.min(MAP_MAX_ZOOM, Math.max(1, k));
  const mx = (sx - mapView.x) / mapView.k, my = (sy - mapView.y) / mapView.k;
  setMapView(k, (tx == null ? sx : tx) - mx * k, (ty == null ? sy : ty) - my * k, animate);
}
/* Clic sur une bulle : on zoome juste assez pour qu'elle se défasse, en la
   ramenant vers le centre. */
function zoomOnCluster(i){
  const g = mapClusters[i];
  if(!g) return;
  let ecart = 0;
  for(const a of g.items) for(const b of g.items) ecart = Math.max(ecart, Math.hypot(a.x - b.x, a.y - b.y));
  const pourSeparer = ecart > 0 ? (CLUSTER_DIST * mapUnit * 1.7) / ecart : MAP_MAX_ZOOM;
  const k = Math.min(MAP_MAX_ZOOM, Math.max(mapView.k * 1.8, pourSeparer));
  zoomMapAt(k, g.x, g.y, true, (g.x + MAP_W / 2) / 2, (g.y + 300) / 2);
}

/* Gestes : pincement à deux doigts, glisser quand on a zoomé, Ctrl + molette
   (ou pincement au pavé tactile), double-clic, boutons + / −. La molette
   seule continue de faire défiler la page. */
function initMapZoom(){
  const wrap = document.getElementById('homeMapView');
  const svg = document.getElementById('franceMap');
  if(!wrap || !svg) return;
  // Position d'un point de la fenêtre dans le repère de la carte à l'écran.
  const pos = (cx, cy)=>{
    const r = svg.getBoundingClientRect();
    const f = MAP_W / (r.width || MAP_W);
    return [(cx - r.left) * f, (cy - r.top) * f, f];
  };
  const doigts = new Map();
  let pince = null, glisse = null, aBouge = false;

  wrap.addEventListener('pointerdown', e=>{
    if(e.pointerType === 'mouse' && e.button !== 0) return;
    doigts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    aBouge = false;
    if(doigts.size === 2){
      const [a, b] = [...doigts.values()];
      pince = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, k: mapView.k };
      glisse = null;
    }else if(doigts.size === 1){
      glisse = { x: e.clientX, y: e.clientY, vx: mapView.x, vy: mapView.y };
    }
  });
  wrap.addEventListener('pointermove', e=>{
    if(!doigts.has(e.pointerId)) return;
    doigts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if(pince && doigts.size >= 2){
      const [a, b] = [...doigts.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      const [sx, sy] = pos((a.x + b.x) / 2, (a.y + b.y) / 2);
      aBouge = true;
      zoomMapAt(pince.k * d / pince.d, sx, sy, false);
    }else if(glisse && mapView.k > 1.001){
      const dx = e.clientX - glisse.x, dy = e.clientY - glisse.y;
      if(!aBouge && Math.hypot(dx, dy) < 6) return;
      if(!aBouge){ aBouge = true; try{ wrap.setPointerCapture(e.pointerId); }catch(_){} wrap.classList.add('dragging'); }
      const f = pos(0, 0)[2];
      setMapView(mapView.k, glisse.vx + dx * f, glisse.vy + dy * f, false);
    }
  });
  const fin = e=>{
    doigts.delete(e.pointerId);
    if(doigts.size < 2) pince = null;
    if(doigts.size === 0){ glisse = null; wrap.classList.remove('dragging'); }
    else if(doigts.size === 1){
      // Un doigt reste après un pincement : il reprend le glisser d'ici.
      const p = [...doigts.values()][0];
      glisse = { x: p.x, y: p.y, vx: mapView.x, vy: mapView.y };
    }
  };
  wrap.addEventListener('pointerup', fin);
  wrap.addEventListener('pointercancel', fin);
  // Un glisser ne doit pas finir en clic sur la région ou l'épingle relâchée.
  wrap.addEventListener('click', e=>{
    if(aBouge){ e.stopPropagation(); e.preventDefault(); aBouge = false; }
  }, true);

  wrap.addEventListener('wheel', e=>{
    if(!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const [sx, sy] = pos(e.clientX, e.clientY);
    zoomMapAt(mapView.k * Math.exp(-e.deltaY * 0.012), sx, sy, false);
  }, { passive: false });

  wrap.addEventListener('dblclick', e=>{
    if(e.target.closest('.pin, .map-zoom-ctl')) return;
    e.preventDefault();
    const [sx, sy] = pos(e.clientX, e.clientY);
    zoomMapAt(mapView.k * 2, sx, sy, true);
  });

  const centre = ()=> [MAP_W / 2, 300];
  const bouton = (id, action)=>{ const b = document.getElementById(id); if(b) b.addEventListener('click', e=>{ e.stopPropagation(); action(); }); };
  bouton('mapZoomIn',  ()=> zoomMapAt(mapView.k * 1.8, ...centre(), true));
  bouton('mapZoomOut', ()=> zoomMapAt(mapView.k / 1.8, ...centre(), true));
  bouton('mapZoomReset', ()=> setMapView(1, 0, 0, true));
  // La taille des épingles dépend de la largeur affichée de la carte.
  window.addEventListener('resize', renderMapOverlay);
}


/* Positionne chaque événement sur la carte à partir de sa ville (mêmes
   coordonnées projetées que les régions), avec un léger décalage stable
   pour éviter que plusieurs événements d'une même ville se superposent. */
function positionAllEvents(){
  for(const ev of events) positionEvent(ev);
}
/* Outre-mer : la projection de la métropole enverrait ces événements hors de
   la carte. On les place dans leur encart, en ramenant leurs coordonnées
   GPS sur le contour du territoire dessiné. Bornes géographiques approchées
   de chaque territoire (île principale et dépendances proches). */
const INSET_GEO = {
  'Guadeloupe': { lat: [15.83, 16.52], lng: [-61.81, -61.00] },
  'Martinique': { lat: [14.39, 14.88], lng: [-61.23, -60.81] },
  'Guyane':     { lat: [2.11, 5.75],   lng: [-54.60, -51.62] },
  'La Réunion': { lat: [-21.39, -20.87], lng: [55.22, 55.84] },
  'Mayotte':    { lat: [-13.00, -12.64], lng: [45.02, 45.30] }
};
let insetBoundsCache = null;
function insetBounds(){
  if(insetBoundsCache) return insetBoundsCache;
  insetBoundsCache = {};
  if(typeof FRANCE_INSETS === 'undefined') return insetBoundsCache;
  for(const ins of FRANCE_INSETS){
    const n = (ins.d.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
    const xs = n.filter((_, i)=> i % 2 === 0), ys = n.filter((_, i)=> i % 2 === 1);
    insetBoundsCache[ins.name] = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
  }
  return insetBoundsCache;
}
/* Territoire d'outre-mer de l'événement : par sa région, sinon par ses
   coordonnées GPS. */
function insetOf(ev){
  if(!ev || isAbroad(ev)) return '';
  if(ev.region && INSET_GEO[ev.region]) return ev.region;
  if(typeof ev.lat === 'number' && typeof ev.lng === 'number'){
    for(const [name, g] of Object.entries(INSET_GEO)){
      if(ev.lat >= g.lat[0] - 0.3 && ev.lat <= g.lat[1] + 0.3 && ev.lng >= g.lng[0] - 0.3 && ev.lng <= g.lng[1] + 0.3) return name;
    }
  }
  return '';
}
function positionInset(ev, name){
  const b = insetBounds()[name], g = INSET_GEO[name];
  if(!b) return false;
  let fx = 0.5, fy = 0.5;
  if(typeof ev.lat === 'number' && typeof ev.lng === 'number'){
    fx = Math.min(1, Math.max(0, (ev.lng - g.lng[0]) / (g.lng[1] - g.lng[0])));
    fy = Math.min(1, Math.max(0, (g.lat[1] - ev.lat) / (g.lat[1] - g.lat[0])));
  }
  ev.x = Math.round((b.x0 + fx * (b.x1 - b.x0)) * 10) / 10;
  ev.y = Math.round((b.y0 + fy * (b.y1 - b.y0)) * 10) / 10;
  return true;
}
function positionEvent(ev){
  const c = CITY_COORDS[ev.city];
  const ins = c ? '' : insetOf(ev);
  if(ins && positionInset(ev, ins)){
    // placé dans son encart outre-mer
  }else if(c){
    const j = stableJitter(ev.id);
    ev.x = c[0] + j.dx;
    ev.y = c[1] + j.dy;
  }else if((typeof ev.x !== 'number' || typeof ev.y !== 'number') && typeof ev.lat === 'number' && typeof ev.lng === 'number'){
    // Ville absente de la liste locale mais géolocalisée par le serveur
    // (événement détecté automatiquement) : on la projette sur la carte.
    const [x, y] = projGeo(ev.lat, ev.lng);
    ev.x = Math.round(x); ev.y = Math.round(y);
  }else if(typeof ev.x !== 'number' || typeof ev.y !== 'number'){
    ev.x = MAP_W/2; ev.y = MAP_H/2;
  }
  // Coordonnées géographiques réelles (pour la distance "autour de moi").
  const ll = CITY_LATLON[ev.city];
  if(ll){ ev.lat = ll[0]; ev.lng = ll[1]; }
}
function stableJitter(id){
  let h = 0; const s = String(id);
  for(let i=0;i<s.length;i++) h = (h*31 + s.charCodeAt(i)) >>> 0;
  return { dx: (h % 15) - 7, dy: ((h >> 4) % 15) - 7 };
}

/* Clic sur une région : ouvre la recherche filtrée sur cette région,
   avec les résultats triés par date de début (géré par renderResults). */
function openRegionSearch(name){
  const form = document.getElementById('searchForm');
  if(form) form.reset();
  searchAbroad = false;
  setRegionValue('f-region', name);
  showPage('search');
  renderResults();
}
/* Depuis la vignette « Monde » : la recherche ne porte plus sur un lieu mais
   sur tout ce qui se déroule hors de France. */
function openAbroadSearch(){
  const form = document.getElementById('searchForm');
  if(form) form.reset();
  searchAbroad = true;
  showPage('search');
  renderResults();
}
function applySelectedRegionStyle(){
  document.querySelectorAll('.region').forEach(r=>{
    r.classList.toggle('selected', r.dataset.region === selectedRegion);
  });
}
/* Aligne le surlignage de région sur le filtre ville/région courant
   (ex. recherche d'une ville → plus aucune région surlignée). */
function syncRegionSelection(){
  selectedRegion = homeRegion;
  applySelectedRegionStyle();
}

/* Aperçu au survol d'une tuile ou d'une épingle (maquettes 0 et 3, 29/11/2026) :
   - un événement : vignette de l'affiche, type, titre, date et ville ;
   - plusieurs : liste compacte (3 lignes cliquables) puis « Voir tout ».
   L'aperçu reste ouvert quand la souris passe dessus, pour cliquer dedans.
   Sur écran tactile : 1er appui = aperçu, 2e appui = ouvrir / zoomer. */
let ttFermeture = 0;
function itemsDuPin(pin){
  if(pin.dataset.cluster != null){ const g = mapClusters[Number(pin.dataset.cluster)]; return g ? g.items : []; }
  const ev = events.find(e=> e.id === pin.dataset.id);
  return ev ? [ev] : [];
}
function vignetteTt(ev, cls){
  const img = safeImg(ev.poster);
  return img ? `<img class="${cls}" src="${esc(img)}" alt="" loading="lazy">`
    : `<span class="${cls} tt-vide" style="background:${safeColor(typeColor(ev.type))}"></span>`;
}
function showTooltip(pin){
  const tt = document.getElementById('mapTooltip');
  const wrap = document.querySelector('.map-wrap');
  const svg = document.getElementById('franceMap');
  if(!tt || !wrap || !svg) return;
  clearTimeout(ttFermeture);
  // À venir d'abord (du plus proche au plus lointain), les événements passés ensuite.
  const items = itemsDuPin(pin).slice().sort((x, y)=> (isPast(x) - isPast(y)) || String(x.dateStart || '').localeCompare(String(y.dateStart || '')));
  if(!items.length) return;
  const cle = pin.dataset.cluster != null ? 'c' + pin.dataset.cluster : 'e' + pin.dataset.id;
  tt.dataset.cle = cle;
  if(items.length === 1){
    const ev = items[0];
    tt.innerHTML = `<button type="button" class="tt-un" data-tt-open="${esc(ev.id)}">
        ${vignetteTt(ev, 'tt-affiche')}
        <span class="tt-txt"><span class="tt-tag" style="background:${safeColor(typeColor(ev.type))}">${esc(ev.type || 'Événement')}</span>
          <b class="tt-titre">${esc(ev.title)}</b>
          <span class="tt-meta">${esc([fmtDateRange(ev.dateStart, ev.dateEnd), ev.city].filter(Boolean).join(' · '))}</span>
          <span class="tt-voir">Voir la fiche →</span></span>
      </button>`;
  }else{
    const g = pin.dataset.cluster != null ? mapClusters[Number(pin.dataset.cluster)] : null;
    const villes = [...new Set(items.map(e=> e.city).filter(Boolean))];
    const lieu = villes.length === 1 ? villes[0] : (g && g.region) || villes.slice(0, 2).join(', ');
    const reste = items.length - 3;
    tt.innerHTML = `<div class="tt-tete">${items.length} événements${lieu ? ' · ' + esc(lieu) : ''}</div>
      ${items.slice(0, 3).map(ev=> `<button type="button" class="tt-ligne" data-tt-open="${esc(ev.id)}">
        ${vignetteTt(ev, 'tt-mini')}
        <span class="tt-l-txt"><b>${esc(ev.title)}</b><span>${esc([fmtDateRange(ev.dateStart, ev.dateEnd), ev.city].filter(Boolean).join(' · '))}</span></span>
        <span class="tt-tag" style="background:${safeColor(typeColor(ev.type))}">${esc(ev.type || '')}</span>
      </button>`).join('')}
      <button type="button" class="tt-tout" data-tt-zoom="${esc(pin.dataset.cluster ?? '')}">${reste > 0 ? `+ ${reste} autre${reste > 1 ? 's' : ''} · ` : ''}Voir tout →</button>`;
  }
  // Position : au-dessus de la tuile, ou en dessous si elle est trop haut ;
  // jamais hors du cadre de la carte.
  const svgRect = svg.getBoundingClientRect(), wrapRect = wrap.getBoundingClientRect();
  const scale = svgRect.width / MAP_W;
  const px = (svgRect.left - wrapRect.left) + Number(pin.dataset.sx) * scale;
  const py = (svgRect.top - wrapRect.top) + Number(pin.dataset.sy) * scale;
  tt.classList.add('show');
  const w = tt.offsetWidth, h = tt.offsetHeight;
  const dessous = py - h - 22 < 0;
  tt.classList.toggle('dessous', dessous);
  const left = Math.min(Math.max(px, w / 2 + 6), wrap.clientWidth - w / 2 - 6);
  tt.style.left = left + 'px';
  tt.style.top = (dessous ? py + 18 : py - 14) + 'px';
  tt.style.setProperty('--fleche', (px - left) + 'px');
}
function hideTooltip(delai = 0){
  const tt = document.getElementById('mapTooltip');
  if(!tt) return;
  clearTimeout(ttFermeture);
  const fermer = ()=>{ tt.classList.remove('show'); tt.dataset.cle = ''; };
  if(delai) ttFermeture = setTimeout(fermer, delai); else fermer();
}
(function brancherTooltip(){
  const tt = document.getElementById('mapTooltip');
  if(!tt) return;
  tt.addEventListener('mouseenter', ()=> clearTimeout(ttFermeture));
  tt.addEventListener('mouseleave', ()=> hideTooltip(200));
  tt.addEventListener('click', e=>{
    e.stopPropagation();
    const o = e.target.closest('[data-tt-open]');
    if(o){ hideTooltip(); openEvent(o.dataset.ttOpen); return; }
    const z = e.target.closest('[data-tt-zoom]');
    if(z && z.dataset.ttZoom !== ''){ hideTooltip(); zoomOnCluster(Number(z.dataset.ttZoom)); }
  });
})();

/* =========================================================
   FILTERS — home map
   ========================================================= */

function initHomeFilters(){

  // Ville : autocomplétion sur les villes des événements. La région se
  // choisit sur la carte ou dans la phrase de recherche.
  const cities = [...new Set(events.map(e=> e.city).filter(Boolean))].sort();
  const citySearch = document.getElementById('citySearch');
  const citySuggestions = document.getElementById('citySuggestions');
  
  function showSuggestions(value){
    if(!value.trim()){
      citySuggestions.classList.add('hidden');
      return;
    }
    const lower = value.toLowerCase();
    const filtered = cities.filter(c=> c.toLowerCase().includes(lower));
    if(filtered.length === 0){
      citySuggestions.classList.add('hidden');
      return;
    }
    citySuggestions.innerHTML = filtered.map(city=> `
      <div class="city-suggestion" data-city="${city}">${city}</div>`).join('');
    citySuggestions.classList.remove('hidden');
    citySuggestions.querySelectorAll('.city-suggestion').forEach(el=>{
      if(el.dataset.city === homeCity) el.classList.add('active');
      el.addEventListener('click', ()=>{
        homeCity = el.dataset.city;
        citySearch.value = homeCity;
        citySuggestions.classList.add('hidden');
        syncRegionSelection();
        applyMapFilters();
      });
    });
  }
  
  citySearch.addEventListener('input', (e)=>{
    // Filtre en temps réel dès la frappe (pas besoin de choisir une
    // suggestion) : recherche rapide et interactive, comme sur la carte.
    homeCity = e.target.value.trim();
    syncRegionSelection();
    applyMapFilters();
    showSuggestions(e.target.value);
  });
  citySearch.addEventListener('blur', ()=> setTimeout(()=> citySuggestions.classList.add('hidden'), 150));
  citySearch.addEventListener('keydown', (e)=>{
    if(e.key === 'Escape'){
      citySearch.value = '';
      homeCity = '';
      citySuggestions.classList.add('hidden');
      syncRegionSelection();
      applyMapFilters();
    }
  });

  // Calendrier de période (composant partagé avec la recherche avancée).
  const calAccueil = calendrierPeriode(document.getElementById('periodSelector'), (du, au)=>{
    periodStart = du; periodEnd = au; applyMapFilters();
  });
  // La barre de recherche de l'accueil pose une période (un mois, l'été).
  setHomePeriod = (debut, fin)=>{ calAccueil.poser(debut || '', fin || ''); periodStart = debut || ''; periodEnd = fin || ''; };

  const typeWrap = document.getElementById('typeFilterHome');
  typeWrap.classList.add('type-list');
  Object.entries(TYPE_COLORS).forEach(([type,color])=>{
    typeWrap.insertAdjacentHTML('beforeend',
      `<button type="button" class="type-chip" data-type="${type}" style="--chip:${color}" aria-pressed="false"><span class="dot"></span>${type}</button>`);
  });
  typeWrap.querySelectorAll('.type-chip').forEach(chip=>{
    chip.addEventListener('click', ()=>{
      const on = chip.classList.toggle('active');
      chip.setAttribute('aria-pressed', on ? 'true' : 'false');
      updateTypeLabel();
      applyMapFilters();
    });
  });

  // Menu déroulant "Types" (ouverture/fermeture + tout sélectionner/retirer)
  const ddBtn = document.getElementById('typeDdBtn');
  const ddPanel = document.getElementById('typeDdPanel');
  ddBtn.addEventListener('click', (e)=>{
    e.stopPropagation();
    ddPanel.classList.toggle('hidden');
    ddBtn.classList.toggle('open', !ddPanel.classList.contains('hidden'));
  });
  document.addEventListener('click', (e)=>{
    if(!document.getElementById('typeDropdown').contains(e.target)){
      ddPanel.classList.add('hidden'); ddBtn.classList.remove('open');
    }
  });
  const setAllTypes = (on)=>{
    typeWrap.querySelectorAll('.type-chip').forEach(c=>{
      c.classList.toggle('active', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    updateTypeLabel();
    applyMapFilters();
  };
  // "Réinitialiser" : aucune pastille cochée = aucune restriction (tous les types affichés).
  document.getElementById('typeNone').addEventListener('click', ()=> setAllTypes(false));
  // "OK" : valide le choix et referme la liste.
  const fermerTypes = ()=>{ ddPanel.classList.add('hidden'); ddBtn.classList.remove('open'); ddBtn.focus(); };
  document.getElementById('typeOk').addEventListener('click', fermerTypes);
  ddPanel.addEventListener('keydown', e=>{ if(e.key === 'Escape') fermerTypes(); });

  updateTypeLabel();
  applyMapFilters();
}

/* =========================================================
   CALENDRIER DE PÉRIODE (accueil et recherche avancée)
   ---------------------------------------------------------
   Un seul champ « Date » : on choisit un jour unique ou une période
   (début → fin). `onChange(du, au)` reçoit des dates AAAA-MM-JJ ; en
   période, `au` vide = « à partir du ». Les jours se choisissent en
   direct ; « OK » referme, « Réinitialiser » vide.
   ========================================================= */
function calendrierPeriode(racine, onChange){
  const auj = new Date();
  let mois = new Date(auj.getFullYear(), auj.getMonth());
  let mode = 'range', du = '', au = '';
  racine.classList.add('period-selector');
  racine.innerHTML = `
    <button type="button" class="period-display" aria-haspopup="true" aria-expanded="false"><span class="period-text">Indifférent</span>
      <span class="period-icon">${ico('chevron')}</span></button>
    <div class="period-picker hidden">
      <div class="picker-header">
        <button type="button" class="picker-nav" data-nav-mois="-1" aria-label="Mois précédent">‹</button>
        <span class="picker-month"></span>
        <button type="button" class="picker-nav" data-nav-mois="1" aria-label="Mois suivant">›</button>
      </div>
      <div class="picker-weekdays"><div>L</div><div>M</div><div>M</div><div>J</div><div>V</div><div>S</div><div>D</div></div>
      <div class="picker-days"></div>
      <div class="picker-footer">
        <div class="mode-toggle">
          <button type="button" class="mode-btn active" data-mode="range">Période</button>
          <button type="button" class="mode-btn" data-mode="single">Jour unique</button>
        </div>
        <div class="picker-actions">
          <button type="button" class="btn btn-ghost btn-sm" data-cal="vider">Réinitialiser</button>
          <button type="button" class="btn btn-primary btn-sm" data-cal="ok">OK</button>
        </div>
      </div>
    </div>`;
  const affichage = racine.querySelector('.period-display'), panneau = racine.querySelector('.period-picker');
  const jourCourt = d=> new Date(d + 'T00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  const texte = ()=>{
    racine.querySelector('.period-text').textContent = !du ? 'Indifférent'
      : mode === 'single' || du === au ? jourCourt(du)
      : !au ? `À partir du ${jourCourt(du)}` : `${jourCourt(du)} → ${jourCourt(au)}`;
  };
  const ouvrir = on=>{ panneau.classList.toggle('hidden', !on); affichage.setAttribute('aria-expanded', on); };
  const dessiner = ()=>{
    const y = mois.getFullYear(), m = mois.getMonth();
    const nom = mois.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    racine.querySelector('.picker-month').textContent = nom.charAt(0).toUpperCase() + nom.slice(1);
    const premier = new Date(y, m, 1).getDay() || 7, nbJours = new Date(y, m + 1, 0).getDate(), finPrec = new Date(y, m, 0).getDate();
    let h = '', n = 0;
    for(let i = premier - 1; i > 0; i--, n++) h += `<button type="button" class="day-cell other" disabled>${finPrec - i + 1}</button>`;
    for(let d = 1; d <= nbJours; d++, n++){
      const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      let c = 'day-cell';
      if(du && au && iso >= du && iso <= au) c += ' inrange';
      if(iso === du || iso === au) c += ' selected';
      h += `<button type="button" class="${c}" data-date="${iso}">${d}</button>`;
    }
    for(let d = 1; n < 42; d++, n++) h += `<button type="button" class="day-cell other" disabled>${d}</button>`;
    racine.querySelector('.picker-days').innerHTML = h;
  };
  const changer = ()=>{ texte(); dessiner(); onChange(du, au); };
  affichage.addEventListener('click', e=>{ e.stopPropagation(); ouvrir(panneau.classList.contains('hidden')); });
  panneau.addEventListener('click', e=>{
    // Les jours sont redessinés à chaque clic : sans ceci, le « clic dehors »
    // verrait une cible détachée et refermerait le calendrier.
    e.stopPropagation();
    const j = e.target.closest('[data-date]'), nav = e.target.closest('[data-nav-mois]'), md = e.target.closest('[data-mode]'), act = e.target.closest('[data-cal]');
    if(j){
      const d = j.dataset.date;
      if(mode === 'single'){ if(du === d){ du = ''; au = ''; } else { du = d; au = d; } }
      else if(!du || (du && au) || d < du){ du = d; au = ''; }
      else au = d;
      changer();
    }else if(nav){ mois = new Date(mois.getFullYear(), mois.getMonth() + Number(nav.dataset.navMois)); dessiner(); }
    else if(md){ mode = md.dataset.mode; racine.querySelectorAll('.mode-btn').forEach(b=> b.classList.toggle('active', b === md)); du = ''; au = ''; changer(); }
    else if(act && act.dataset.cal === 'vider'){ du = ''; au = ''; changer(); }
    else if(act && act.dataset.cal === 'ok'){ ouvrir(false); affichage.focus(); }
  });
  panneau.addEventListener('keydown', e=>{ if(e.key === 'Escape'){ ouvrir(false); affichage.focus(); } });
  document.addEventListener('click', e=>{ if(!racine.contains(e.target)) ouvrir(false); });
  texte(); dessiner();
  return {
    poser(d, f){ mode = 'range'; racine.querySelectorAll('.mode-btn').forEach(b=> b.classList.toggle('active', b.dataset.mode === 'range')); du = d || ''; au = f || ''; if(du) mois = new Date(du + 'T00:00'); texte(); dessiner(); },
    vider(){ du = ''; au = ''; texte(); dessiner(); },
  };
}

/* Met à jour l'intitulé du bouton "Types" selon la sélection.
   Aucune pastille cochée = aucune restriction (comme "toutes cochées"). */
function updateTypeLabel(){
  const chips = document.querySelectorAll('#typeFilterHome .type-chip');
  const active = document.querySelectorAll('#typeFilterHome .type-chip.active');
  const label = document.getElementById('typeDdLabel');
  if(!label) return;
  if(active.length === 0 || active.length === chips.length) label.textContent = 'Tous';
  else if(active.length === 1) label.textContent = active[0].dataset.type;
  else label.textContent = `${active.length} types`;
}

let homeView = 'map';
let homeCity = '';
let homeRegion = '';       // région choisie dans la liste de la recherche rapide
let homeNom = [];          // mots d'un nom d'événement tapés dans la barre de recherche
let setHomePeriod = ()=>{}; // posé par initHomeFilters (le calendrier vit dans sa portée)

// Variables du calendrier de période
let periodStart = '';
let periodEnd = '';

// Centre approximatif de la France dans le repère de la carte (secours)
const FRANCE_CENTER = {x: 305, y: 300};

// Distance réelle entre deux points géographiques (formule de Haversine), en km.
function haversine(aLat, aLng, bLat, bLng){
  const R = 6371, toRad = x => x * Math.PI / 180;
  const dLat = toRad(bLat - aLat), dLng = toRad(bLng - aLng);
  const s = Math.sin(dLat/2)**2 + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng/2)**2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

// Projette une position lat/lon dans le repère de la carte métropole.
function projGeo(lat, lng){
  const P = MAP_PROJ;
  return [ P.pad + (lng * P.cosLat - P.minX) * P.scale, P.pad + (-lat - P.minY) * P.scale ];
}

/* Tri d'affichage commun aux listes d'événements : du plus récent au plus
   ancien. Les fiches passées gardent leur pastille « Terminé », elles restent
   donc reconnaissables au milieu des autres. */
function parDateRecente(a, b){
  return String(b.dateStart || '').localeCompare(String(a.dateStart || ''));
}

function computeHomeFilteredEvents(){
  const checkedTypes = Array.from(document.querySelectorAll('#typeFilterHome .type-chip.active')).map(c=>c.dataset.type);
  
  return events.filter(ev=>{
    // Aucune pastille cochée = aucune restriction de type (tout est affiché).
    if(checkedTypes.length && !checkedTypes.includes(ev.type)) return false;
    if(periodStart && ev.dateEnd < periodStart) return false;
    if(periodEnd && ev.dateStart > periodEnd) return false;
    if(homeCity){
      const q = homeCity.toLowerCase();
      const inCity = (ev.city || '').toLowerCase().includes(q);
      const inLieu = (ev.lieu || '').toLowerCase().includes(q);
      if(!inCity && !inLieu) return false;
    }
    if(homeRegion && ev.region !== homeRegion) return false;
    if(homeNom.length && !nomCorrespond(ev, homeNom)) return false;
    return true;
  });
}

function applyMapFilters(){
  const filtered = computeHomeFilteredEvents();
  const filteredIds = filtered.map(e=>e.id);
  // La carte ne montre que les événements retenus : les bulles comptent
  // donc ce qui correspond aux filtres.
  mapVisibleIds = new Set(filteredIds);
  renderMapOverlay();
  scannerCarteSiFiltresChanges();
  document.getElementById('homeCount').textContent = `${filtered.length} événement${filtered.length>1?'s':''}`;
  if(homeView === 'list') renderHomeList(filtered);
}

/* Vue liste de l'accueil : 5 événements à la fois, avec ‹ › pour défiler.
   La page revient au début dès que les filtres changent. */
const LISTE_ACCUEIL_PAR_PAGE = 5;
let listeAccueilPage = 0;
let listeAccueilCle = '';
function renderHomeList(filtered){
  const grid = document.getElementById('homeListView');
  if(filtered.length === 0){
    grid.innerHTML = `<div class="empty-state"><h4>Aucun événement ne correspond</h4><p>Essaie d'élargir tes filtres — semaine ou type d'événement.</p></div>`;
    return;
  }
  const tries = filtered.slice().sort(parDateRecente);
  const cle = tries.map(e=> e.id).join(',');
  if(cle !== listeAccueilCle){ listeAccueilCle = cle; listeAccueilPage = 0; }
  const pages = Math.ceil(tries.length / LISTE_ACCUEIL_PAR_PAGE);
  listeAccueilPage = Math.min(Math.max(0, listeAccueilPage), pages - 1);
  const debut = listeAccueilPage * LISTE_ACCUEIL_PAR_PAGE;
  const page = tries.slice(debut, debut + LISTE_ACCUEIL_PAR_PAGE);
  const nav = pages > 1 ? `
    <nav class="home-list-nav" aria-label="Défiler la liste">
      <button type="button" class="icon-btn" data-liste-page="-1" aria-label="Événements précédents" ${listeAccueilPage === 0 ? 'disabled' : ''}>${ico('chevronLeft')}</button>
      <span class="home-list-pos" aria-live="polite">${debut + 1}–${debut + page.length} sur ${tries.length}</span>
      <button type="button" class="icon-btn" data-liste-page="1" aria-label="Événements suivants" ${listeAccueilPage >= pages - 1 ? 'disabled' : ''}>${ico('chevronRight')}</button>
    </nav>` : '';
  // Lignes compactes (vignette, titre, date, lieu, type) : 5 tiennent dans
  // le cadre de la carte, sur ordinateur comme sur mobile.
  grid.innerHTML = page.map(ev=>{
    const img = safeImg(ev.poster);
    const lieu = [ev.city, ev.region].filter(Boolean).join(' · ');
    return `<a class="hl-row" href="${esc(urlEvenement(ev))}" data-spa data-open="${esc(ev.id)}">
      <span class="hl-thumb" style="${img ? '' : `background:${safeColor(typeColor(ev.type))}22`}">${img ? `<img src="${esc(img)}" alt="" loading="lazy">` : `<span>${esc(String(ev.type || '').slice(0, 1))}</span>`}</span>
      <span class="hl-main">
        <span class="hl-title">${esc(ev.title)}</span>
        <span class="hl-meta"><b>${fmtDateRange(ev.dateStart, ev.dateEnd)}</b>${lieu ? ' · ' + esc(lieu) : ''}</span>
        <span class="hl-type"><span class="ag-dot" style="background:${safeColor(typeColor(ev.type))}"></span>${esc(ev.type || '')}${isPast(ev) ? ' · Terminé' : ''}</span>
      </span>
      <span class="ag-go">${ico('chevronRight')}</span>
    </a>`;
  }).join('') + nav;
  grid.querySelectorAll('[data-open]').forEach(row=>{
    row.addEventListener('click', ()=> openEvent(row.dataset.open));
  });
  grid.querySelectorAll('[data-liste-page]').forEach(b=> b.addEventListener('click', ()=>{
    listeAccueilPage += Number(b.dataset.listePage);
    renderHomeList(filtered);
    const dest = grid.querySelector(`[data-liste-page="${b.dataset.listePage}"]:not([disabled])`) || grid.querySelector('[data-liste-page]:not([disabled])');
    if(dest) dest.focus();
  }));
}

function setHomeView(view){
  homeView = view;
  document.getElementById('viewBtnMap').classList.toggle('active', view==='map');
  document.getElementById('viewBtnList').classList.toggle('active', view==='list');
  document.getElementById('homeMapView').classList.toggle('hidden', view!=='map');
  document.getElementById('homeListView').classList.toggle('hidden', view!=='list');
  if(view==='list') renderHomeList(computeHomeFilteredEvents());
}
document.getElementById('viewBtnMap').addEventListener('click', ()=> setHomeView('map'));

/* =========================================================
   TABLEAU DE MARQUE — la date d'un événement façon panneau de score
   ========================================================= */
const MOIS_COURTS = ['JANV','FÉVR','MARS','AVR','MAI','JUIN','JUIL','AOÛT','SEPT','OCT','NOV','DÉC'];
const JOURS_COURTS = ['DIM','LUN','MAR','MER','JEU','VEN','SAM'];
function tableauDeMarque(ev, grand){
  const a = parseDay(ev.dateStart), b = parseDay(ev.dateEnd || ev.dateStart);
  if(!a || isNaN(a)) return '';
  const p = n => String(n).padStart(2, '0');
  const cls = 'score' + (grand ? ' score-big' : '');
  const label = esc(fmtDateRange(ev.dateStart, ev.dateEnd));
  if(!b || isNaN(b) || +a === +b){
    return `<span class="${cls}" aria-label="${label}"><span class="sc-d">${JOURS_COURTS[a.getDay()]}</span><span class="sc-n">${p(a.getDate())}</span><span class="sc-m">${MOIS_COURTS[a.getMonth()]}</span></span>`;
  }
  const mois = MOIS_COURTS[a.getMonth()] + (a.getMonth() !== b.getMonth() ? ' · ' + MOIS_COURTS[b.getMonth()] : '');
  return `<span class="${cls}" aria-label="${label}"><span class="sc-d">${JOURS_COURTS[a.getDay()]} → ${JOURS_COURTS[b.getDay()]}</span><span class="sc-n">${p(a.getDate())}<i>–</i>${p(b.getDate())}</span><span class="sc-m">${mois}</span></span>`;
}

/* =========================================================
   BARRE DE RECHERCHE DE L'ACCUEIL
   ---------------------------------------------------------
   Lit une phrase libre (« je cherche un camp à Lyon en juillet ») ou un nom
   d'événement (« Ligue C », « Tony Parker ») et remplit les filtres de la
   carte : type, ville, région, période. Les mots qui ne sont ni un type, ni
   une ville, ni un mois sont cherchés dans les noms d'événements.
   Tout se fait ici, sans service extérieur.
   ========================================================= */
const normTxt = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const MOTS_VIDES = new Set(('je j cherche cherches chercher recherche trouver veux voudrais un une des le la les l a au aux en de du d pour sur mois '
  + 'cet cette ce et pres chez dans vers moi on nous qui avec basket basketball evenement evenements event events prochain prochaine').split(' '));
const TYPE_MOTS = [
  [/^3 ?x ?3$|^3x3$/, 'Circuit 3x3'], [/^camps?$/, 'Camp'], [/^stages?$/, 'Stage'], [/^tournois?$/, 'Tournoi'],
  [/^detections?$|^recrutement$|^scouting$/, 'Détections'], [/^clinics?$|^coachs?$/, 'Clinic Coachs'],
  [/^voyages?$|^sejours?$/, 'Voyage'], [/^shows?$|^streetball$|^all ?stars?$|^allstar$/, 'Show'],
  [/^handi(basket)?$|^handisport$/, 'Handibasket'], [/^gala$|^pro$/, 'Match Pro'],
];
const MOIS_LONGS = ['janvier','fevrier','mars','avril','mai','juin','juillet','aout','septembre','octobre','novembre','decembre'];
function motsDe(q){ return normTxt(q).replace(/3\s*x\s*3/g, '3x3').replace(/all[\s-]star/g, 'allstar').split(/[^a-z0-9]+/).filter(w=> w && !MOTS_VIDES.has(w)); }
function nomCorrespond(ev, mots){
  const foin = normTxt([ev.title, ev.city, ev.lieu].filter(Boolean).join(' '));
  return mots.every(w=> foin.includes(w));
}
function moisVersPeriode(m){
  const now = new Date(), an = now.getFullYear() + (m < now.getMonth() ? 1 : 0);
  const fin = new Date(an, m + 1, 0).getDate();
  return [`${an}-${String(m + 1).padStart(2, '0')}-01`, `${an}-${String(m + 1).padStart(2, '0')}-${fin}`];
}
function lirePhrase(q){
  const mots = motsDe(q), f = { types: [], city: '', region: '', periode: null, libellePeriode: '' }, reste = [];
  const villes = [...new Set(events.map(e=> e.city).filter(Boolean))];
  const lr = listeRegions(), regions = [...lr.metro, ...lr.outreMer];
  const n = ' ' + mots.join(' ') + ' ';
  // Villes et régions en plusieurs mots (« la rochelle », « ile de france ») : on les cherche dans la phrase entière.
  const ville = villes.map(v=> [v, ' ' + normTxt(v).replace(/[-'’]/g, ' ') + ' ']).filter(([, nv])=> n.includes(nv)).sort((a, b)=> b[1].length - a[1].length)[0];
  if(ville) f.city = ville[0];
  const region = regions.map(r=> [r, ' ' + normTxt(r).replace(/[-'’]/g, ' ') + ' ']).filter(([, nr])=> n.includes(nr))[0];
  if(region) f.region = region[0];
  const pris = new Set([...(ville ? ville[1].trim().split(' ') : []), ...(region ? region[1].trim().split(' ') : [])]);
  for(const w of mots){
    if(pris.has(w)) continue;
    const type = TYPE_MOTS.find(([re])=> re.test(w));
    if(type){ if(TYPE_COLORS[type[1]] && !f.types.includes(type[1])) f.types.push(type[1]); continue; }
    const m = MOIS_LONGS.indexOf(w);
    if(m >= 0){ f.periode = moisVersPeriode(m); f.libellePeriode = MOIS_LONGS[m].replace('fevrier', 'février').replace('aout', 'août').replace('decembre', 'décembre'); continue; }
    if(w === 'ete'){
      const now = new Date(), an = now.getFullYear() + (now.getMonth() > 7 ? 1 : 0);
      f.periode = [`${an}-06-01`, `${an}-08-31`]; f.libellePeriode = 'cet été'; continue;
    }
    reste.push(w);
  }
  return { f, reste };
}
function poserTypesAccueil(types){
  document.querySelectorAll('#typeFilterHome .type-chip').forEach(c=>{
    const on = types.includes(c.dataset.type);
    c.classList.toggle('active', on);
    c.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  updateTypeLabel();
}
function initHomeSearch(){
  const form = document.getElementById('homeSearch'), input = document.getElementById('homeQ');
  const box = document.getElementById('homeSuggest'), msg = document.getElementById('homeUnderstood');
  if(!form || !input || !box) return;
  const AIDE = msg ? msg.textContent : '';
  let sel = -1, props = [];
  const fermer = ()=>{ box.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); sel = -1; };
  const dateCourte = ev=>{ const a = parseDay(ev.dateStart); return a && !isNaN(a) ? `${String(a.getDate()).padStart(2, '0')} ${MOIS_COURTS[a.getMonth()]}` : ''; };
  function suggerer(){
    const mots = motsDe(input.value);
    props = mots.join('').length >= 2 ? events.filter(ev=> nomCorrespond(ev, mots))
      .sort((a, b)=> (isPast(a) - isPast(b)) || String(a.dateStart).localeCompare(String(b.dateStart))).slice(0, 5) : [];
    sel = -1;
    if(!props.length){ fermer(); return; }
    box.innerHTML = props.map((ev, i)=> `<li role="option" id="hsOpt${i}" data-i="${i}" aria-selected="false">
        <span class="hs-d">${dateCourte(ev)}</span><span class="hs-t">${esc(ev.title)}</span><span class="hs-c">${esc(ev.city || '')}</span></li>`).join('');
    box.hidden = false; input.setAttribute('aria-expanded', 'true');
  }
  input.addEventListener('input', suggerer);
  input.addEventListener('keydown', e=>{
    const items = [...box.querySelectorAll('[role=option]')];
    if(e.key === 'Escape'){ if(!box.hidden){ e.preventDefault(); fermer(); } return; }
    if(box.hidden || !items.length) return;
    if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){
      e.preventDefault();
      sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items.forEach((li, i)=> li.setAttribute('aria-selected', i === sel ? 'true' : 'false'));
      input.setAttribute('aria-activedescendant', 'hsOpt' + sel);
    }else if(e.key === 'Enter' && sel >= 0){
      e.preventDefault(); const ev = props[sel]; fermer(); openEvent(ev.id);
    }
  });
  // Une suggestion ouvre directement la fiche de l'événement.
  box.addEventListener('mousedown', e=>{
    const li = e.target.closest('[data-i]'); if(!li) return;
    e.preventDefault(); const ev = props[+li.dataset.i]; fermer(); openEvent(ev.id);
  });
  input.addEventListener('blur', ()=> setTimeout(fermer, 120));
  input.addEventListener('search', ()=>{ if(!input.value) form.requestSubmit(); });

  form.addEventListener('submit', e=>{
    e.preventDefault(); fermer();
    const q = input.value.trim();
    const { f, reste } = lirePhrase(q);
    // Les mots restants : un nom d'événement s'ils en désignent un.
    homeNom = reste.length && events.some(ev=> nomCorrespond(ev, reste)) ? reste : [];
    poserTypesAccueil(f.types);
    homeCity = f.city;
    const cs = document.getElementById('citySearch'); if(cs) cs.value = f.city;
    homeRegion = f.region;
    setHomePeriod(f.periode ? f.periode[0] : '', f.periode ? f.periode[1] : '');
    syncRegionSelection();
    if(homeView !== 'map') setHomeView('map');
    applyMapFilters();
    const n = computeHomeFilteredEvents().length, pl = n > 1 ? 's' : '';
    const crit = [...f.types, f.city, f.region, f.libellePeriode].filter(Boolean).map(esc);
    let texte = AIDE;
    if(q && homeNom.length){
      const un = n === 1 ? computeHomeFilteredEvents()[0] : null;
      texte = un ? `Trouvé : <b>${esc(un.title)}</b> · ${esc(un.city || '')}`
                 : `Nom contenant <b>« ${esc(homeNom.join(' '))} »</b>${crit.length ? ' · <b>' + crit.join(' · ') + '</b>' : ''} · ${n} résultat${pl}`;
    }else if(q && crit.length){
      texte = `Compris : <b>${crit.join(' · ')}</b> · ${n} résultat${pl}`
        + (reste.length ? ` · aucun événement ne s'appelle « ${esc(reste.join(' '))} »` : '');
    }else if(q){
      texte = `Aucun type, ville, mois ou nom d'événement reconnu. Essaie « tournoi à Paris en juillet » ou un nom d'événement.`;
    }
    if(msg) msg.innerHTML = texte;
    // Sur téléphone, la carte est sous la barre : on l'amène à l'écran.
    if(window.innerWidth <= 980){
      const carte = document.getElementById('homeMapView');
      if(carte) carte.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    }
  });
  // Un filtre touché à la main efface le nom recherché.
  const oublierNom = ()=>{ if(homeNom.length){ homeNom = []; if(msg) msg.textContent = AIDE; applyMapFilters(); } };
  const cs = document.getElementById('citySearch'); if(cs) cs.addEventListener('input', oublierNom);
  document.querySelectorAll('#typeFilterHome .type-chip').forEach(c=> c.addEventListener('click', oublierNom));
}

/* =========================================================
   EFFET SCAN DE LA CARTE
   ---------------------------------------------------------
   Quand les filtres changent, une ligne bordeaux balaie la carte de haut
   en bas et les épingles retenues s'allument à son passage. Rien si le
   visiteur a demandé moins d'animations, ni pour un simple zoom.
   ========================================================= */
let dernierFiltre = null, scanAnim = 0, scanAttente = 0;
function signatureFiltres(){
  const types = [...document.querySelectorAll('#typeFilterHome .type-chip.active')].map(c=> c.dataset.type).join(',');
  return [types, homeCity, homeRegion, periodStart, periodEnd, homeNom.join(' ')].join('|');
}
const SCAN_DUREE = 2000;          // durée d'un balayage (ms)
const SCAN_DELAI_ACCUEIL = 1500;  // attente avant le premier balayage, à l'arrivée sur l'accueil
function scannerCarteSiFiltresChanges(){
  const sig = signatureFiltres();
  if(sig === dernierFiltre) return;
  const premier = dernierFiltre === null;
  dernierFiltre = sig;
  if(premier) scanDArrivee(); else scannerCarte();
}
/* Premier affichage : les épingles attendent, puis la ligne passe une fois,
   pour donner un peu de vie à la carte. Si l'intro animée se joue, on
   attend qu'elle soit terminée. */
function scanDArrivee(){
  const svg = document.getElementById('franceMap');
  const accueil = document.getElementById('page-home');
  if(!svg || !accueil || !accueil.classList.contains('active')) return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  svg.classList.add('scanning');
  const lancer = ()=>{ scanAttente = setTimeout(()=>{
    if(accueil.classList.contains('active')) scannerCarte();
    else svg.classList.remove('scanning');
  }, SCAN_DELAI_ACCUEIL); };
  const html = document.documentElement;
  if(!html.classList.contains('intro-on')){ lancer(); return; }
  const obs = new MutationObserver(()=>{
    if(!html.classList.contains('intro-on')){ obs.disconnect(); lancer(); }
  });
  obs.observe(html, { attributes: true, attributeFilter: ['class'] });
}
function scannerCarte(){
  clearTimeout(scanAttente);
  const svg = document.getElementById('franceMap'), wrap = document.getElementById('homeMapView');
  if(!svg) return;
  if(!wrap || wrap.classList.contains('hidden') || matchMedia('(prefers-reduced-motion: reduce)').matches){
    svg.classList.remove('scanning'); return;
  }
  cancelAnimationFrame(scanAnim);
  const H = 90, NS = 'http://www.w3.org/2000/svg';
  let g = document.getElementById('mapScan');
  if(!g){
    g = document.createElementNS(NS, 'g'); g.id = 'mapScan'; g.setAttribute('class', 'map-scan'); g.setAttribute('aria-hidden', 'true');
    g.innerHTML = `<defs><linearGradient id="mapScanTrail" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B32A3B" stop-opacity="0"/><stop offset="1" stop-color="#B32A3B" stop-opacity=".16"/></linearGradient></defs>
      <rect x="0" y="0" width="${MAP_W}" height="${H}" fill="url(#mapScanTrail)"/><rect class="map-scan-line" x="0" y="${H - 1.5}" width="${MAP_W}" height="1.5"/>`;
  }
  svg.appendChild(g);   // toujours au-dessus des épingles
  svg.classList.add('scanning');
  const fin = MAP_H, t0 = performance.now(), D = SCAN_DUREE;
  const pas = now=>{
    // Vitesse régulière, adoucie au départ et à l'arrivée.
    const k = Math.min(1, (now - t0) / D), y = -H + (fin + H) * (0.5 - Math.cos(Math.PI * k) / 2);
    g.setAttribute('transform', `translate(0 ${y.toFixed(1)})`);
    svg.querySelectorAll('#pinLayer .pin:not(.lit)').forEach(p=>{ if(+p.dataset.sy <= y + H) p.classList.add('lit'); });
    if(k < 1) scanAnim = requestAnimationFrame(pas);
    else { svg.classList.remove('scanning'); g.remove(); }
  };
  scanAnim = requestAnimationFrame(pas);
}
document.getElementById('viewBtnList').addEventListener('click', ()=> setHomeView('list'));

/* =========================================================
   SEARCH PAGE
   ========================================================= */
let searchAbroad = false;   // Recherche restreinte aux événements hors de France
let searchDu = '', searchAu = '';   // période choisie dans le calendrier de la recherche
function initSearchPage(){
  const typeSel = document.getElementById('f-type');
  Object.keys(TYPE_COLORS).forEach(t=>{
    const opt = document.createElement('option'); opt.value=t; opt.textContent=t;
    typeSel.appendChild(opt);
  });
  fillRegionSelect('f-region', 'Toutes les régions');
  document.getElementById('f-region').addEventListener('change', renderResults);
  document.getElementById('searchForm').addEventListener('submit',(e)=>{ e.preventDefault(); renderResults(); });
  // Date : un seul calendrier (jour unique ou période).
  const calRecherche = calendrierPeriode(document.getElementById('f-dates'), (du, au)=>{ searchDu = du; searchAu = au; renderResults(); });
  document.getElementById('resetSearch').addEventListener('click', ()=>{
    document.getElementById('searchForm').reset();
    searchAbroad = false;
    searchDu = ''; searchAu = ''; calRecherche.vider();
    choisirVilleRecherche(null);
    renderResults();
  });

  // Ville + rayon : une ville choisie dans la liste (ou tapée en entier)
  // devient un point de départ ; on garde les événements à moins de X km.
  attachCityAutocomplete('f-lieu', 'f-lieu-ac', pick=>{ choisirVilleRecherche(pick); renderResults(); });
  const lieu = document.getElementById('f-lieu');
  let attente = null;
  lieu.addEventListener('input', ()=>{
    if(searchCity && normalizeCity(lieu.value) !== normalizeCity(searchCity.city)) choisirVilleRecherche(null);
    clearTimeout(attente);
    attente = setTimeout(villeExacte, 400);
  });
  const rayon = document.getElementById('f-rayon');
  rayon.addEventListener('input', ()=>{ afficherRayon(); renderResults(); });
  renderResults();
}

let searchCity = null;   // { city, lat, lng } : centre du rayon de recherche
function choisirVilleRecherche(pick){
  searchCity = pick && typeof pick.lat === 'number' ? { city: pick.city, lat: pick.lat, lng: pick.lng } : null;
  document.getElementById('f-rayon-wrap').classList.toggle('hidden', !searchCity);
  afficherRayon();
}
function afficherRayon(){
  const r = document.getElementById('f-rayon');
  document.getElementById('f-rayon-val').textContent = r.value + ' km';
  r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%');
}
/* Nom de ville tapé en entier sans passer par la liste : on le reconnaît
   dans la base locale pour proposer le rayon quand même. */
async function villeExacte(){
  const champ = document.getElementById('f-lieu');
  const q = normalizeCity(champ.value);
  if(searchCity || q.length < 2) return;
  await ensureCitiesLoaded();
  const c = searchCitiesLocal(champ.value).find(v=> normalizeCity(v.city) === q);
  if(c && normalizeCity(champ.value) === q){ choisirVilleRecherche(c); renderResults(); }
}

function renderResults(){
  const lieu = document.getElementById('f-lieu').value.trim().toLowerCase();
  const regionChoisie = document.getElementById('f-region').value;
  const type = document.getElementById('f-type').value;
  const dStart = searchDu, dEnd = searchAu;
  const sexe = document.getElementById('f-sexe').value;
  const age = document.getElementById('f-age').value;
  const afficheOnly = document.getElementById('f-affiche').checked;
  const rayonKm = searchCity ? Number(document.getElementById('f-rayon').value) : 0;

  let results = events.filter(ev=>{
    if(searchAbroad && !isAbroad(ev)) return false;
    if(regionChoisie && ev.region !== regionChoisie) return false;
    if(rayonKm && typeof ev.lat === 'number' && typeof ev.lng === 'number'){
      if(haversine(searchCity.lat, searchCity.lng, ev.lat, ev.lng) > rayonKm) return false;
    }else if(lieu && !(String(ev.city || '').toLowerCase().includes(lieu)
      || String(ev.lieu || '').toLowerCase().includes(lieu) || eventCountry(ev).toLowerCase().includes(lieu))) return false;
    if(type !== 'all' && ev.type !== type) return false;
    if(dStart && ev.dateEnd < dStart) return false;
    if(dEnd && ev.dateStart > dEnd) return false;
    if(sexe !== 'all' && ev.sexe !== sexe && ev.sexe !== 'Mixte') return false;
    if(age !== 'all' && !ageList(ev.age).includes(age)) return false;
    if(afficheOnly && !ev.poster) return false;
    return true;
  }).sort(parDateRecente);

  // Carte régionale quand une région est choisie.
  const region = (typeof FRANCE_REGIONS !== 'undefined')
    ? FRANCE_REGIONS.find(r=> r.name === regionChoisie) : null;
  if(region) renderRegionMap(region.name, results); else hideRegionMap();

  document.getElementById('resultsCount').textContent = `${results.length} résultat${results.length>1?'s':''}`;

  // Sans repère visible, une liste restreinte au monde passerait pour un bug.
  const abroadNote = searchAbroad
    ? `<div class="abroad-note">${ico('globe')}Événements <b>hors de France</b> uniquement
         <button type="button" id="abroadClear">Voir tout</button></div>`
    : '';

  const grid = document.getElementById('resultsGrid');
  // Proposition d'alerte : en tête quand la recherche ramène peu de chose
  // (c'est là qu'elle rend service), en fin de liste sinon.
  const cta = searchAbroad ? '' : alerteCtaHtml(results.length);
  const enTete = results.length <= 3;
  if(results.length===0){
    grid.innerHTML = `${abroadNote}<div class="empty-state"><h4>Aucun événement ne correspond</h4><p>${searchAbroad ? 'Aucun événement à l’étranger n’est publié pour le moment.' : 'Essaie d’élargir tes filtres — lieu, dates ou public.'}</p></div>${cta}`;
    bindAbroadClear();
    bindAlerteCta();
    return;
  }
  grid.innerHTML = abroadNote + (enTete ? cta : '') + results.map(ev=>`
${eventCardHtml(ev)}`).join('') + (enTete ? '' : cta);
  bindAbroadClear();
  bindAlerteCta();

  grid.querySelectorAll('.event-card').forEach(card=>{
    card.addEventListener('click', ()=> openEvent(card.dataset.id));
  });
}

/* Compte un clic vers l'organisateur (S'inscrire, Billetterie, Site officiel,
   Contacter). sendBeacon survit à l'ouverture du lien ; le serveur ne compte
   qu'une fois par visiteur, par jour et par bouton. */
function compterClic(eventId, bouton){
  if(!eventId || !bouton || location.protocol === 'file:') return;
  if(navigator.doNotTrack === '1' || window.doNotTrack === '1') return;   // « ne pas me suivre »
  const url = `/api/views?clic=${encodeURIComponent(bouton)}&id=${encodeURIComponent(eventId)}`;
  try{
    if(navigator.sendBeacon && navigator.sendBeacon(url)) return;
    fetch(url, { method: 'POST', keepalive: true }).catch(()=>{});
  }catch(e){ /* une mesure ne doit jamais gêner la navigation */ }
}

/* =========================================================
   ALERTE PROPOSÉE APRÈS UNE RECHERCHE
   ---------------------------------------------------------
   Une recherche décevante (« camp U13 en Occitanie » : 2 résultats) devient
   une raison de créer un compte : « préviens-moi du prochain ». Les critères
   de la recherche sont repris tels quels ; un membre connecté crée l'alerte en
   un clic ; un visiteur s'inscrit, et l'alerte est créée à son retour.
   ========================================================= */
const AGES_ALERTE = AGE_OPTIONS.filter(a=> a !== 'Tout public' && a !== 'Non renseigné');
const ALERTE_EN_ATTENTE = 'ebok-alerte-en-attente';

/* Critères d'alerte tirés des filtres de la page Recherche. */
function criteresRecherche(){
  const val = id=> (document.getElementById(id) || {}).value || '';
  const c = { regions: [], types: [], ages: [] };
  const region = val('f-region');
  if(searchCity) c.ville = { nom: searchCity.city, lat: searchCity.lat, lng: searchCity.lng, rayon: Number(val('f-rayon')) || 30 };
  else if(region) c.regions = [region];
  if(searchDu) c.du = searchDu;
  if(searchAu) c.au = searchAu;
  const type = val('f-type');
  if(TYPE_COLORS[type]) c.types = [type];
  const age = val('f-age');
  if(AGES_ALERTE.includes(age)) c.ages = [age];
  return c;
}
const criteresVides = c=> !c.regions.length && !c.types.length && !c.ages.length && !c.ville && !c.du && !c.au;
const memesCriteres = (a, b)=> ['regions', 'types', 'ages'].every(k=>
  JSON.stringify([...(a[k] || [])].sort()) === JSON.stringify([...(b[k] || [])].sort()))
  && (a.du || '') === (b.du || '') && (a.au || '') === (b.au || '')
  && ((!a.ville && !b.ville) || (a.ville && b.ville && normalizeCity(a.ville.nom) === normalizeCity(b.ville.nom) && Number(a.ville.rayon) === Number(b.ville.rayon)));

function alerteCtaHtml(nbResultats){
  const c = criteresRecherche();
  if(criteresVides(c)) return '';
  const quoi = [...c.types, ...c.ages].join(' · ');
  const ou = c.ville ? `à ${c.ville.rayon} km de ${c.ville.nom}` : c.regions.length ? c.regions[0] : 'toute la France';
  const deja = currentUser && mesAlertes.some(a=> a.actif && memesCriteres(a.criteres || {}, c));
  const titre = nbResultats === 0 ? 'Rien pour l’instant ? Sois le premier prévenu.'
    : nbResultats <= 3 ? 'Peu d’événements pour l’instant. Sois prévenu des prochains.'
    : 'Ne rate pas les prochains.';
  const phrase = `Dès qu'un nouvel événement${quoi ? ` <b>${esc(quoi)}</b>` : ''} est publié${c.ville ? '' : c.regions.length ? ' en' : ' dans'} <b>${esc(ou)}</b>, on t'envoie un e-mail.`;
  const action = deja
    ? `<span class="alerte-cta-ok">✓ Tu as déjà une alerte pour cette recherche. <button type="button" class="alerte-cta-lien" data-alerte-gerer>Mes alertes</button></span>`
    : `<button type="button" class="btn btn-primary alerte-cta-btn" data-alerte-cta>${ico('bell')}${currentUser ? 'Créer l’alerte' : 'Créer l’alerte, c’est gratuit'}</button>
       ${currentUser ? '' : '<span class="alerte-cta-aide">Compte créé en 30 secondes, avec Google ou ton e-mail.</span>'}`;
  return `<div class="alerte-cta" role="region" aria-label="Alerte e-mail">
    <div class="alerte-cta-texte"><h4>${titre}</h4><p>${phrase}</p></div>
    <div class="alerte-cta-action">${action}</div>
  </div>`;
}

function bindAlerteCta(){
  const btn = document.querySelector('#resultsGrid [data-alerte-cta]');
  if(btn) btn.addEventListener('click', ()=> creerAlerteDepuisRecherche(btn));
  const gerer = document.querySelector('#resultsGrid [data-alerte-gerer]');
  if(gerer) gerer.addEventListener('click', ()=> showPage('alertes'));
}

async function creerAlerteDepuisRecherche(btn){
  const criteres = criteresRecherche();
  if(!currentUser){
    // Le visiteur part s'inscrire (parfois via Google, donc hors de la page) :
    // on garde ses critères pour créer l'alerte à son retour.
    try{ localStorage.setItem(ALERTE_EN_ATTENTE, JSON.stringify({ criteres, at: Date.now() })); }catch(e){}
    openAuth('signup');
    return;
  }
  if(btn){ btn.disabled = true; btn.textContent = 'Création…'; }
  const ok = await enregistrerAlerte(criteres);
  if(!ok && btn){ btn.disabled = false; btn.innerHTML = ico('bell') + 'Créer l’alerte'; }
}

async function enregistrerAlerte(criteres){
  if(!window.EBOK_DATA || !window.EBOK_DATA.createAlert) return false;
  try{
    const creee = await window.EBOK_DATA.createAlert({ nom: '', criteres });
    if(creee) mesAlertes.unshift(creee);
    afficherBandeau(`Alerte créée : ${resumeCriteres(criteres)}. Tu recevras un e-mail à chaque nouvel événement.`, 'Mes alertes', ()=> showPage('alertes'));
    if(document.getElementById('page-search').classList.contains('active')) renderResults();
    renderAlertes();
    return true;
  }catch(err){
    afficherBandeau(err && err.code === 'trop_d_alertes'
      ? 'Tu as déjà 10 alertes : supprimes-en une pour en créer une nouvelle.'
      : 'L’alerte n’a pas pu être créée. Réessaie dans un instant.');
    return false;
  }
}

/* Au retour d'une inscription lancée depuis la proposition d'alerte. */
async function reprendreAlerteEnAttente(){
  if(!currentUser) return;
  let attente = null;
  try{ attente = JSON.parse(localStorage.getItem(ALERTE_EN_ATTENTE) || 'null'); localStorage.removeItem(ALERTE_EN_ATTENTE); }catch(e){}
  if(!attente || !attente.criteres || Date.now() - (attente.at || 0) > 2 * 3600 * 1000) return;
  if(mesAlertes.some(a=> memesCriteres(a.criteres || {}, attente.criteres))) return;
  await enregistrerAlerte(attente.criteres);
}

/* Petit bandeau de confirmation en bas de l'écran. */
function afficherBandeau(texte, libelleAction, action, opts){
  let b = document.getElementById('ebokBandeau');
  if(!b){
    b = document.createElement('div');
    b.id = 'ebokBandeau';
    b.className = 'ebok-bandeau';
    b.setAttribute('role', 'status');
    document.body.appendChild(b);
  }
  b.replaceChildren();
  const t = document.createElement('span'); t.textContent = texte; b.appendChild(t);
  if(libelleAction && action){
    const a = document.createElement('button'); a.type = 'button'; a.textContent = libelleAction;
    a.addEventListener('click', ()=>{ b.classList.remove('is-visible'); action(); });
    b.appendChild(a);
  }
  const x = document.createElement('button'); x.type = 'button'; x.className = 'ebok-bandeau-x';
  x.setAttribute('aria-label', 'Fermer'); x.textContent = '×';
  x.addEventListener('click', ()=> b.classList.remove('is-visible'));
  b.appendChild(x);
  requestAnimationFrame(()=> b.classList.add('is-visible'));
  clearTimeout(afficherBandeau._t);
  // { garder: true } : reste affiché jusqu'à ce qu'on le ferme ou qu'on agisse.
  if(!(opts && opts.garder)) afficherBandeau._t = setTimeout(()=> b.classList.remove('is-visible'), 9000);
}

function bindAbroadClear(){
  const btn = document.getElementById('abroadClear');
  if(btn) btn.addEventListener('click', ()=>{ searchAbroad = false; renderResults(); });
}

/* ---- Carte régionale (page recherche) ---- */
function hideRegionMap(){
  const wrap = document.getElementById('resultsMap');
  if(wrap){ wrap.classList.add('hidden'); wrap.innerHTML = ''; }
}

/* Boîte englobante d'un tracé SVG (coordonnées x y en paires). */
function pathBBox(d){
  const nums = (d.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for(let i = 0; i + 1 < nums.length; i += 2){
    const x = nums[i], y = nums[i + 1];
    if(x < minX) minX = x; if(x > maxX) maxX = x;
    if(y < minY) minY = y; if(y > maxY) maxY = y;
  }
  return { minX, minY, maxX, maxY };
}

/* Dessine la carte d'une région avec un point par événement affiché. */
function renderRegionMap(regionName, results){
  const wrap = document.getElementById('resultsMap');
  if(!wrap || typeof FRANCE_REGIONS === 'undefined') return;
  const region = FRANCE_REGIONS.find(r=> r.name === regionName);
  if(!region){ hideRegionMap(); return; }
  const bb = pathBBox(region.d);
  const pad = 20;
  const vbX = bb.minX - pad, vbY = bb.minY - pad;
  const vbW = (bb.maxX - bb.minX) + pad * 2, vbH = (bb.maxY - bb.minY) + pad * 2;

  // On ne pointe que les événements géographiquement dans le cadre de la région.
  const inView = results.filter(ev=> ev.x != null && ev.y != null
    && ev.x >= bb.minX && ev.x <= bb.maxX && ev.y >= bb.minY && ev.y <= bb.maxY);

  inView.sort((a, b)=> (a.dateStart || '').localeCompare(b.dateStart || ''));

  const pins = inView.map(ev=>{
    const c = TYPE_COLORS[ev.type] || '#607D8B';
    return `<g class="rmap-pin" data-id="${esc(ev.id)}" tabindex="0" role="button" aria-label="${esc(ev.title)}">
      <circle class="rmap-halo" cx="${Number(ev.x)}" cy="${Number(ev.y)}" r="9" fill="${c}"></circle>
      <circle class="rmap-core" cx="${Number(ev.x)}" cy="${Number(ev.y)}" r="4.6" fill="${c}"></circle>
      <circle cx="${Number(ev.x)}" cy="${Number(ev.y)}" r="1.7" fill="#fff"></circle>
      <title>${esc(ev.title)} · ${esc(ev.city || '')}</title>
    </g>`;
  }).join('');

  wrap.classList.remove('hidden');
  wrap.innerHTML = `
    <div class="rmap-title">${esc(regionName)} — ${inView.length} événement${inView.length > 1 ? 's' : ''}</div>
    <div class="region-panel">
      <div class="rmap-col">
        <svg class="rmap-svg" viewBox="${vbX} ${vbY} ${vbW} ${vbH}" role="img" aria-label="Carte de ${esc(regionName)}">
          <path class="rmap-region" d="${region.d}"></path>
          ${pins}
        </svg>
      </div>
      <div class="rpreview-col" id="rpreviewCol">${regionDefaultPanel(inView)}</div>
    </div>`;

  const panel = document.getElementById('rpreviewCol');
  const byId = id=> inView.find(e=> e.id === id);
  wrap.querySelectorAll('.rmap-pin').forEach(g=>{
    const ev = byId(g.dataset.id);
    g.addEventListener('click', ()=> openEvent(g.dataset.id));
    g.addEventListener('keydown', e=>{ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); openEvent(g.dataset.id); } });
    g.addEventListener('mouseenter', ()=>{ if(ev){ panel.innerHTML = regionPreviewCard(ev); panel.classList.add('previewing'); } });
    g.addEventListener('focus', ()=>{ if(ev){ panel.innerHTML = regionPreviewCard(ev); panel.classList.add('previewing'); } });
    g.addEventListener('mouseleave', ()=>{ panel.innerHTML = regionDefaultPanel(inView); panel.classList.remove('previewing'); wireRegionPanel(panel); });
  });
  wireRegionPanel(panel);
}

/* Panneau par défaut : les 3 prochains événements de la région. */
function regionDefaultPanel(list){
  if(!list.length) return `<div class="rpv-empty">Aucun événement sur la carte pour cette recherche.</div>`;
  const cards = list.slice(0, 3).map(regionMiniCard).join('');
  const more = list.length > 3 ? `<div class="rpv-more">+${list.length - 3} autre${list.length - 3 > 1 ? 's' : ''} plus bas</div>` : '';
  return `<div class="rpv-head">À l’affiche</div>${cards}${more}
    <div class="rpv-hint">Survole un point pour voir l’affiche</div>`;
}

/* Grande fiche affichée au survol d'un point. */
function regionPreviewCard(ev){
  const c = TYPE_COLORS[ev.type] || '#607D8B';
  const poster = safeImg(ev.poster)
    ? `<img src="${esc(safeImg(ev.poster))}" alt="Affiche ${esc(ev.title)}">`
    : `<div class="rpv-ph" style="background:linear-gradient(160deg, ${c}55, var(--asphalt-3));color:${c}">${esc(ev.type || '')}</div>`;
  return `<div class="rpv-poster">${poster}</div>
    <div class="rpv-info">
      <span class="rpv-badge" style="background:${c}">${esc(ev.type || '')}</span>
      <b>${esc(ev.title)}</b>
      <span class="rpv-meta">${fmtDateRange(ev.dateStart, ev.dateEnd)}</span>
      <span class="rpv-meta">${esc(ev.city || '')}</span>
    </div>`;
}

/* Petite carte de la liste par défaut. */
function regionMiniCard(ev){
  const c = TYPE_COLORS[ev.type] || '#607D8B';
  const thumb = safeImg(ev.poster)
    ? `<img src="${esc(safeImg(ev.poster))}" alt="">`
    : `<div class="rmini-ph" style="background:${c}22;color:${c}">${esc((ev.type || '?').slice(0, 2))}</div>`;
  return `<button class="rmini" data-id="${esc(ev.id)}">
    <span class="rmini-thumb">${thumb}</span>
    <span class="rmini-txt"><b>${esc(ev.title)}</b><span>${fmtDateRange(ev.dateStart, ev.dateEnd)} · ${esc(ev.city || '')}</span></span>
  </button>`;
}

function wireRegionPanel(panel){
  panel.querySelectorAll('.rmini').forEach(b=> b.addEventListener('click', ()=> openEvent(b.dataset.id)));
}

/* =========================================================
   CREATE EVENT PAGE
   ========================================================= */
/* Pré-remplit le bloc « organisateur » du formulaire de publication avec le
   profil diffuseur. On ne touche QU'AUX champs laissés vides : une saisie en
   cours n'est jamais écrasée. */
function prefillOrgFromProfile(){
  // L'admin publie surtout pour d'autres clubs : ses coordonnées ne doivent
  // ni remplir la fiche, ni être réécrites par celles de chaque événement.
  const garder = document.getElementById('c-save-contact');
  if(garder){
    const ligne = garder.closest('label');
    if(ligne) ligne.classList.toggle('hidden', currentIsAdmin);
    if(currentIsAdmin) garder.checked = false;
  }
  // Fiche organisateur (js/fiche-orga.js) : case « Pré-remplir » à cocher.
  if(typeof foMajCasePublication === 'function'){ foMajCasePublication(); return; }
  const p = currentProfile || {};
  const socials = p.socials || {};
  // Pour chaque champ : la valeur du profil diffuseur, sinon ce qu'on sait
  // déjà ailleurs (Instagram du questionnaire, e-mail du compte).
  const valeurs = {
    'c-orgname': p.orgname,
    'c-insta':   p.orginsta || socials.instagram,
    'c-site':    p.orgsite,
    'c-tel':     p.orgtel,
    'c-email':   p.orgemail || (currentUser && currentUser.email),
  };
  for(const [id, v] of Object.entries(valeurs)){
    const el = document.getElementById(id);
    if(el && !el.value && v) el.value = id === 'c-insta' ? String(v).replace(/^@/, '') : String(v);
  }
}

/* Enregistre le contact saisi dans le profil diffuseur, pour qu'il soit
   pré-rempli au prochain événement (case « Enregistrer ces coordonnées »,
   cochée par défaut). Les champs laissés vides n'effacent rien. */
async function memoriserContact(){
  const coche = document.getElementById('c-save-contact');
  if(!coche || !coche.checked || !currentUser || currentIsAdmin) return;
  if(!window.EBOK_DATA || typeof window.EBOK_DATA.updateUserProfile !== 'function') return;
  const val = id => (document.getElementById(id)?.value || '').trim();
  const contact = {
    orgname: val('c-orgname'),
    orginsta: val('c-insta').replace(/^@/, ''),
    orgsite: val('c-site'),
    orgtel: val('c-tel'),
    orgemail: val('c-email'),
  };
  for(const k of Object.keys(contact)) if(!contact[k]) delete contact[k];
  if(!Object.keys(contact).length) return;
  try{
    await window.EBOK_DATA.updateUserProfile(currentUser.uid, contact);
    currentProfile = Object.assign({}, currentProfile || {}, contact);
  }catch(e){ console.warn('[EBOK] Contact non mémorisé dans le profil', e); }
}

function initCreatePage(){
  const dz = document.getElementById('dropzone');
  const input = document.getElementById('c-affiche');
  const preview = document.getElementById('dzPreview');
  const label = document.getElementById('dzLabel');

  renderAgeChoices('c-age', []);
  renderCountrySelect('c-pays', DEFAULT_COUNTRY);
  lierPaysRegion('c-pays', 'c-region');
  // « Réinitialiser » du formulaire : la région redevient active avec la France.
  const formCreation = document.getElementById('createForm');
  if(formCreation) formCreation.addEventListener('reset', ()=> setTimeout(()=> lierPaysRegion('c-pays', 'c-region'), 0));

  // Les détails de voyage n'ont de sens que pour ce type d'événement.
  const typeSel = document.getElementById('c-type');
  if(typeSel){
    const sync = ()=> toggleVoyageBlock('c-voyage', typeSel.value);
    typeSel.addEventListener('change', sync);
    sync();
  }

  // Autocomplétion de ville (fixe la localisation + la région).
  attachCityAutocomplete('c-ville', 'c-ville-ac', pick=>{
    createPickedLocation = pick;
    if(val_pays('c-pays') === DEFAULT_COUNTRY) setRegionValue('c-region', pick.region);
    const hint = document.getElementById('c-ville-hint');
    if(hint){ hint.textContent = pick.city + (pick.region ? ' · ' + pick.region : '') + ' — localisé sur la carte.'; hint.style.color = 'var(--green)'; }
  });
  brancherRegionAuto('c-ville', 'c-region', 'c-pays');

  input.addEventListener('change', async ()=>{
    const file = input.files[0];
    if(!file) return;
    try{
      preview.src = await compressImage(file, 1200, 0.8);   // réduit le poids avant hébergement
      preview.classList.remove('hidden');
      label.style.display = 'none';
    }catch(err){ console.warn('[EBOK] Compression affiche échouée', err); }
  });
  ['dragover'].forEach(evt=> dz.addEventListener(evt, e=>{ e.preventDefault(); dz.style.borderColor='var(--accent)'; }));
  dz.addEventListener('drop', e=>{
    e.preventDefault();
    if(e.dataTransfer.files.length){ input.files = e.dataTransfer.files; input.dispatchEvent(new Event('change')); }
  });

  /* --- galerie de photos (éditions précédentes), plusieurs fichiers --- */
  const galleryFiles = [];
  const galleryInput = document.getElementById('c-gallery');
  const galleryThumbs = document.getElementById('galleryThumbs');
  function renderGalleryThumbs(){
    galleryThumbs.innerHTML = galleryFiles.map((src,i)=>`
      <div class="gallery-thumb"><img src="${src}" alt="Photo ${i+1}"><button type="button" class="rm" data-i="${i}">&times;</button></div>`).join('');
    galleryThumbs.querySelectorAll('.rm').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        galleryFiles.splice(parseInt(btn.dataset.i,10),1);
        renderGalleryThumbs();
      });
    });
  }
  galleryInput.addEventListener('change', async ()=>{
    for(const file of Array.from(galleryInput.files)){
      try{ galleryFiles.push(await compressImage(file, 900, 0.72)); renderGalleryThumbs(); }
      catch(err){ console.warn('[EBOK] Compression photo échouée', err); }
    }
  });
  const galleryDz = document.getElementById('galleryDropzone');
  galleryDz.addEventListener('dragover', e=> e.preventDefault());
  galleryDz.addEventListener('drop', e=>{
    e.preventDefault();
    if(e.dataTransfer.files.length){ galleryInput.files = e.dataTransfer.files; galleryInput.dispatchEvent(new Event('change')); }
  });

  const form = document.getElementById('createForm');
  form.addEventListener('submit', async (e)=>{
    e.preventDefault();

    // Publication réservée aux diffuseurs connectés (quand l'auth est active).
    if(window.EBOK_AUTH && !currentUser){ openAuth('login'); return; }

    const val = id => (document.getElementById(id)?.value || '').trim();

    const dateStart = val('c-date-debut');
    const dateEnd   = val('c-date-fin') || dateStart;
    const city      = val('c-ville');
    const type      = val('c-type') || 'Divers';

    // Localisation : si l'utilisateur a validé une ville dans la liste de
    // suggestions (et n'a pas retapé par-dessus), on utilise ses coordonnées
    // et sa région EXACTES. Sinon on géocode l'adresse/ville saisie.
    const paysChoisi = val('c-pays') || DEFAULT_COUNTRY;
    let region = paysChoisi === DEFAULT_COUNTRY ? val('c-region') : '';
    let coords;
    if(createPickedLocation && city.toLowerCase().startsWith(createPickedLocation.city.toLowerCase())){
      coords = createPickedLocation;
      if(!region && paysChoisi === DEFAULT_COUNTRY) region = createPickedLocation.region || '';
    }else{
      coords = await resolveCoords(val('c-adresse'), city, region, paysChoisi);
      if(!region && paysChoisi === DEFAULT_COUNTRY) region = coords.region || '';
    }
    const pays = val('c-pays') || DEFAULT_COUNTRY;
    const {x, y}    = coords;
    const posterSrc = (preview && !preview.classList.contains('hidden')) ? preview.src : null;

    // L'admin (ou le mode démo local) publie directement ; un diffuseur passe
    // en validation. On CRÉE toujours l'événement en "pending" côté serveur :
    // tout compte connecté a le droit de créer SON propre événement en attente,
    // ce qui évite un refus des règles. L'admin le publie ensuite via une mise
    // à jour "propriétaire" (autorisée sur ses propres événements) — pas besoin
    // que les règles reconnaissent déjà l'admin par email.
    const wantApproved = currentIsAdmin || !window.EBOK_AUTH;
    const status = 'pending';

    const newEvent = {
      id: 'evt-' + Date.now(),
      title: val('c-nom') || 'Événement sans nom',
      type,
      city, region, pays,
      lieu: val('c-adresse') || city,
      x, y,
      lat: coords.lat != null ? coords.lat : null,
      lng: coords.lng != null ? coords.lng : null,
      dateStart, dateEnd,
      sexe: val('c-sexe') || 'Mixte',
      age: readAgeChoices('c-age'),
      tarif: val('c-tarif'),
      lienInscription: lienPropre(val('c-inscription')),
      lienBilletterie: lienPropre(val('c-billetterie')),
      siteOfficiel: lienPropre(val('c-site-officiel')),
      voyage: readVoyage('c', type),
      poster: await hostPoster(posterSrc),
      description: val('c-desc'),
      infos: {
        adresse: val('c-adresse'),
        horaires: val('c-horaires'),
        buvette: val('c-buvette'),
        reservation: val('c-reservation')
      },
      gallery: await hostGallery(galleryFiles),
      placesTotal: val('c-places') ? parseInt(val('c-places'), 10) : null,
      dispo: val('c-dispo') || '',
      // La mise « à la une » est un choix éditorial de l'admin, jamais une option vendue.
      featured: false,
      visibility: 'standard',
      status,
      userId: currentUser ? currentUser.uid : null,
      // Uniquement ce qui est dans le formulaire : un champ laissé vide reste
      // vide. Le pré-remplissage par la fiche organisateur se fait à l'écran
      // (case « Pré-remplir »), jamais en douce à l'envoi.
      org: {
        name: val('c-orgname'),
        insta: val('c-insta').replace(/^@/, ''),
        site: val('c-site'),
        tel: val('c-tel'),
        email: val('c-email')
      }
    };

    // Persistance : si la base est branchée, on enregistre.
    // Sinon l'événement reste en mémoire (visible jusqu'au rechargement).
    let persisted = false;
    let published = false;   // vrai si l'événement est visible publiquement tout de suite
    if(window.EBOK_DATA && typeof window.EBOK_DATA.createEvent === 'function'){
      try{
        newEvent.id = await window.EBOK_DATA.createEvent(newEvent) || newEvent.id;
        persisted = true;
        // Admin (ou démo) : on publie tout de suite via une mise à jour de SON
        // propre événement (autorisée par les règles, sans dépendre de isAdmin).
        // Si l'update est refusé, l'événement reste sagement en attente.
        if(wantApproved && typeof window.EBOK_DATA.approveEvent === 'function'){
          try{ await window.EBOK_DATA.approveEvent(newEvent.id); newEvent.status = 'approved'; published = true; }
          catch(e){ console.warn('[EBOK] Publication directe refusée — événement laissé en attente.', e); }
        }
      }catch(err){
        console.warn('[EBOK] Enregistrement en base échoué.', err);
        const code = String((err && err.code) || '').toLowerCase();
        const msg  = String((err && err.message) || '');
        const tooBig = /longer than|exceeds the maximum|invalid-argument|maximum allowed size/i.test(code + ' ' + msg);
        let banner;
        if(code === 'trop'){ showCreateBanner(messageQuota(), true); verifierQuotaCreation(); return; }
        if(tooBig || code === 'trop_lourd'){
          banner = "Enregistrement impossible : l'affiche ou les photos sont trop lourdes. Réessaie avec une image plus légère.";
        }else if(code.includes('permission-denied') || code.includes('unauthenticated')){
          // Le serveur refuse : le compte n'a pas le droit d'écrire cet événement.
          banner = "Publication refusée par la base de données. Vérifie que tu es bien connecté à ton compte, puis réessaie. Si tu publies en tant qu'admin, il se peut que ton email ne soit pas encore reconnu comme administrateur.";
        }else if(code.includes('unavailable') || code.includes('network') || /network|offline/i.test(msg)){
          banner = "Connexion à la base impossible. Vérifie ta connexion internet et réessaie.";
        }else{
          banner = "Enregistrement impossible. Réessaie dans un instant." + (code ? " (code : " + code + ")" : "");
        }
        showCreateBanner(banner);
        return;
      }
    }else if(wantApproved){
      // Mode démo (sans base) : rien à enregistrer, on affiche directement.
      newEvent.status = 'approved';
      published = true;
    }

    // Le contact saisi est retenu pour les prochains événements (avant de
    // vider le formulaire, qui l'effacerait).
    await memoriserContact();

    // Réinitialise le formulaire pour une éventuelle nouvelle publication.
    form.reset();
    createPickedLocation = null;
    const villeHint = document.getElementById('c-ville-hint');
    if(villeHint){ villeHint.textContent = 'Choisis ta ville dans la liste pour la placer sur la carte.'; villeHint.style.color = ''; }
    galleryFiles.length = 0;
    renderGalleryThumbs();
    if(preview){ preview.src = ''; preview.classList.add('hidden'); }
    if(label) label.style.display = '';

    // Un événement publié apparaît tout de suite ; un événement en attente
    // n'est pas montré publiquement avant validation.
    if(published){
      window.EBOK.addEvent(newEvent);
      showConfirm('approved', newEvent.id);
    }else{
      showConfirm('pending', newEvent.id);
    }
  });
}

/* Limite de 5 créations par jour (copies comprises) : au-delà, on invite à
   écrire à l'équipe. L'adresse est reconstituée ici, jamais écrite en clair
   dans la page (robots collecteurs d'e-mails). */
const CREATIONS_PAR_JOUR = 5;
function messageQuota(){
  const a = ['contact', 'ebok.fr'].join('@');
  return `Tu as déjà créé ${CREATIONS_PAR_JOUR} événements aujourd'hui, la limite quotidienne. Tu en as d'autres à ajouter ? Écris à l'équipe EBOK à <a href="mailto:${a}">${a}</a> : on les ajoute avec toi. Sinon, tu pourras en créer de nouveau demain.`;
}
async function verifierQuotaCreation(){
  const note = document.getElementById('createQuota');
  if(!note) return;
  note.classList.add('hidden');
  if(!currentUser || currentIsAdmin || !window.EBOK_DATA || !window.EBOK_DATA.getEventsByUser) return;
  try{
    const liste = await window.EBOK_DATA.getEventsByUser(currentUser.uid);
    const depuis = Date.now() - 24 * 3600 * 1000;
    const n = (liste || []).filter(e=> (e.createdAt || 0) > depuis && e.userId === currentUser.uid).length;
    if(n >= CREATIONS_PAR_JOUR){ note.innerHTML = messageQuota(); note.classList.remove('hidden'); }
  }catch(e){ /* le serveur refusera de toute façon au-delà de la limite */ }
}

function showCreateBanner(msg, html){
  const banner = document.getElementById('createSuccess');
  if(html) banner.innerHTML = msg; else banner.textContent = msg;
  banner.classList.remove('hidden');
  banner.scrollIntoView({behavior:'smooth', block:'center'});
}

/* Affiche la page de confirmation après une publication réussie.
   - 'pending'  : événement d'un diffuseur → étudié puis accepté sous 24h.
   - 'approved' : publié en ligne tout de suite (admin ou mode démo). */
function showConfirm(mode, eventId){
  const title = document.getElementById('confirmTitle');
  const text  = document.getElementById('confirmText');
  const sub   = document.getElementById('confirmSub');
  if(mode === 'approved'){
    if(title) title.textContent = 'Ton événement est publié';
    if(text)  text.innerHTML = 'Il est déjà visible sur la carte et dans la recherche.';
    if(sub)   sub.textContent = 'Merci de faire vivre le basket francophone.';
  }else{
    if(title) title.textContent = 'Ton événement a bien été créé';
    if(text)  text.innerHTML = 'Il va être étudié par notre équipe, puis accepté avant publication <b>sous 24h</b>. Tu le retrouveras ensuite sur la carte et dans la recherche, ainsi que dans « Mes événements ».';
    if(sub)   sub.textContent = 'Merci de faire vivre le basket francophone.';
  }
  if(typeof poserQuestionOutils === 'function') poserQuestionOutils(eventId);
  showPage('confirm');
}

/* Devine des coordonnées SVG à partir de la ville/région saisie, en
   s'appuyant sur les villes connues. À remplacer par une vraie
   géolocalisation (lat/lon + géocodage) à la phase géolocalisation. */
/* Réduit et compresse une image (affiche / photo) avant stockage.
   Une image brute en base64 pèse très lourd en base : la compression
   vite cette limite, d'où l'échec d'enregistrement. On redimensionne à
   `maxDim` px max et on ré-encode en JPEG. */
function compressImage(file, maxDim = 1200, quality = 0.8){
  return new Promise((resolve, reject)=>{
    const reader = new FileReader();
    reader.onload = e=>{
      const img = new Image();
      img.onload = ()=>{
        let { width, height } = img;
        if(width > maxDim || height > maxDim){
          if(width >= height){ height = Math.round(height * maxDim / width); width = maxDim; }
          else { width = Math.round(width * maxDim / height); height = maxDim; }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width; canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Héberge l'affiche comme FICHIER (Vercel Blob) et renvoie son URL, au lieu de
 * stocker un data-URI dans la base. Deux raisons : la base restait alourdie par
 * l'image entière, et un data-URI ne peut pas servir d'image d'aperçu au
 * partage (og:image exige une vraie URL).
 *
 * Repli assumé sur le data-URI si l'hébergement échoue (stockage non branché,
 * réseau, fichier refusé) : mieux vaut publier avec une affiche lourde que
 * perdre la publication de l'utilisateur.
 */
async function hostImage(src, name = 'affiche.jpg'){
  if(!src || !/^data:/i.test(src)) return src || null;   // déjà une URL, ou rien
  if(!(window.EBOK_DATA && typeof window.EBOK_DATA.uploadImage === 'function')) return reduireDataUrl(src);
  // Deux essais (session qui se rafraîchit, réseau mobile capricieux).
  for(let essai = 0; essai < 2; essai++){
    try{ return await window.EBOK_DATA.uploadImage(src, name); }
    catch(err){
      console.warn(`[EBOK] Hébergement de l'image impossible (essai ${essai + 1}).`, err);
      if(essai === 0) await new Promise(r=> setTimeout(r, 1500));
    }
  }
  // Repli : l'image reste dans la fiche, mais réduite pour ne pas la rendre
  // trop lourde à enregistrer (« trop_lourd »).
  return reduireDataUrl(src);
}

/* Réduit une image intégrée (data-URI) à ~900 px et qualité 0,7 : une
   centaine de Ko au lieu de plusieurs centaines. */
function reduireDataUrl(src, maxDim = 900, qualite = 0.7){
  if(!/^data:image\//i.test(src) || src.length < 160000) return Promise.resolve(src);
  return new Promise(resolve=>{
    const img = new Image();
    img.onload = ()=>{
      let { width, height } = img;
      const k = Math.min(1, maxDim / Math.max(width, height));
      const c = document.createElement('canvas');
      c.width = Math.round(width * k); c.height = Math.round(height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL('image/jpeg', qualite));
    };
    img.onerror = ()=> resolve(src);
    img.src = src;
  });
}

/** Héberge l'affiche d'un événement. */
function hostPoster(src){ return hostImage(src, 'affiche.jpg'); }

/** Héberge les photos d'éditions précédentes, en ignorant celles qui échouent. */
async function hostGallery(list){
  if(!Array.isArray(list) || !list.length) return [];
  const out = [];
  for(let i = 0; i < list.length; i++){
    out.push(await hostImage(list[i], `galerie-${i + 1}.jpg`));
  }
  return out.filter(Boolean);
}

function guessCoords(city, region){
  const hay = ((city||'') + ' ' + (region||'')).toLowerCase();
  // 1) ville connue précisément
  for(const [name, xy] of Object.entries(CITY_COORDS)){
    if(hay.includes(name.toLowerCase())) return {x: xy[0], y: xy[1]};
  }
  // 2) sinon un point dans la région cliquée, sinon centre de la France.
  return {x: Math.round(FRANCE_CENTER.x + (Math.random()*50 - 25)),
          y: Math.round(FRANCE_CENTER.y + (Math.random()*50 - 25))};
}

/* Géocode une adresse/ville via l'API Adresse (Base Adresse Nationale,
   gratuite, sans clé, France). Renvoie {x, y, lat, lng} projetés sur la
   carte, ou null si rien trouvé / hors ligne. */
async function geocodeCoords(address, city, region){
  const q = [address, city].filter(Boolean).join(', ').trim();
  if(!q) return null;
  try{
    const url = `https://api-adresse.data.gouv.fr/search/?q=${encodeURIComponent(q)}&limit=5`;
    const res = await fetch(url);
    if(!res.ok) return null;
    const data = await res.json();
    // Le résultat doit être dans la ville demandée : sinon « Anderlecht »
    // devient une rue homonyme à La Réunion et l'épingle part au bout du monde.
    const v = normalizeCity(city);
    const f = (data.features || []).find(x=> x.geometry && Array.isArray(x.geometry.coordinates) &&
      (!v || normalizeCity((x.properties || {}).city) === v || normalizeCity((x.properties || {}).name) === v));
    if(!f) return null;
    const [lng, lat] = f.geometry.coordinates;
    const [x, y] = projGeo(lat, lng);
    return { x: Math.round(x), y: Math.round(y), lat, lng, region: regionDuContexte(f.properties) };
  }catch(e){ return null; }
}
/* « 34, Hérault, Occitanie » → « Occitanie » (si c'est bien une région du site). */
function regionDuContexte(p){
  const ctx = String((p && p.context) || '').split(',').map(s=> s.trim());
  const r = ctx[ctx.length - 1];
  return (typeof FRANCE_REGIONS !== 'undefined' && FRANCE_REGIONS.some(x=> x.name === r)) || ['Guadeloupe', 'Martinique', 'Guyane', 'La Réunion', 'Mayotte'].includes(r) ? r : '';
}

/* Région d'une ville française : base locale d'abord, puis la Base Adresse
   Nationale (communes du même nom uniquement). '' si inconnue. */
async function regionPourVille(city){
  if(!String(city || '').trim()) return '';
  await ensureCitiesLoaded();
  const local = cityCoordsLocal(city);
  if(local && local.region) return local.region;
  try{
    const liste = await searchCitiesBAN(city);
    const c = liste.find(x=> normalizeCity(x.city) === normalizeCity(city));
    return c && (typeof FRANCE_REGIONS === 'undefined' || FRANCE_REGIONS.some(r=> r.name === c.region) || ['Guadeloupe', 'Martinique', 'Guyane', 'La Réunion', 'Mayotte'].includes(c.region)) ? c.region : '';
  }catch(e){ return ''; }
}

/* Ville saisie à la main (sans passer par la liste de suggestions) : la
   région se remplit d'elle-même, en France uniquement. */
function brancherRegionAuto(villeId, regionId, paysId){
  const ville = document.getElementById(villeId), region = document.getElementById(regionId);
  if(!ville || !region) return;
  let seq = 0;
  ville.addEventListener('change', async ()=>{
    const pays = paysId && document.getElementById(paysId) ? document.getElementById(paysId).value : '';
    if(pays && pays !== DEFAULT_COUNTRY) return;
    const mon = ++seq;
    const r = await regionPourVille(ville.value);
    if(mon !== seq || !r) return;
    setRegionValue(regionId, r);
  });
}

/* Cherche une ville dans la base LOCALE par nom exact (insensible aux
   accents/tirets). Renvoie { x, y, lat, lng, region } ou null. */
function cityCoordsLocal(cityName){
  const list = window.CITIES_FR;
  if(!Array.isArray(list) || !cityName) return null;
  const REG = window.CITIES_FR_REGIONS || {};
  const target = normalizeCity(cityName);
  if(!target) return null;
  const row = list.find(r => normalizeCity(r[0]) === target);
  if(!row) return null;
  const [name, postcode, lat, lng, rc] = row;
  const [x, y] = projGeo(lat, lng);
  return { x: Math.round(x), y: Math.round(y), lat, lng, region: REG[rc] || '' };
}

/* Résout les coordonnées : géocodage précis (adresse) d'abord, puis base
   locale des villes, puis repli approximatif sur guessCoords. */
async function resolveCoords(address, city, region, pays){
  // Hors de France, ces sources ne connaissent pas le lieu et le
  // replaceraient en métropole : pas de coordonnées, le pays suffit.
  if(pays && pays !== DEFAULT_COUNTRY) return guessCoords(city, region);
  await ensureCitiesLoaded();
  const local = cityCoordsLocal(city);
  const geo = await geocodeCoords(address, city, region);
  if(geo){ if(!geo.region && local) geo.region = local.region; return geo; }
  if(local) return local;
  const r = await regionPourVille(city);
  return { ...guessCoords(city, region), region: r };
}

/* =========================================================
   AUTOCOMPLÉTION DE VILLE
   ---------------------------------------------------------
   L'utilisateur tape le début d'une ville → liste de suggestions →
   il clique pour valider. On récupère alors les coordonnées EXACTES
   (donc un placement fiable sur la carte) et la RÉGION officielle
   (donc l'événement apparaît bien sur la carte régionale).

   Deux sources, dans l'ordre :
   1) une base LOCALE des villes de France (≈ 5 500 communes ≥ 2 000 hab.,
      pré-enregistrée dans js/cities-fr.js) → réponse instantanée, hors-ligne ;
   2) la Base Adresse Nationale (en ligne, gratuite) → prend le relais pour
      les plus petits villages absents de la base locale.
   ========================================================= */

// Dernière ville validée sur le formulaire de publication (coords + région).
let createPickedLocation = null;

/* Charge (une seule fois, à la demande) la base locale des villes.
   Chargement paresseux : n'alourdit pas la page d'accueil sur mobile. */
let _citiesPromise = null;
function ensureCitiesLoaded(){
  if(window.CITIES_FR) return Promise.resolve();
  if(_citiesPromise) return _citiesPromise;
  _citiesPromise = new Promise(resolve=>{
    const s = document.createElement('script');
    s.src = '/js/cities-fr.js';
    s.onload = ()=> resolve();
    s.onerror = ()=> resolve();   // pas grave : on basculera sur la recherche en ligne
    document.head.appendChild(s);
  });
  return _citiesPromise;
}

/* Normalise pour comparer : minuscules, sans accents, tirets/apostrophes → espaces. */
function normalizeCity(s){
  return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[-'’]/g, ' ').replace(/\s+/g, ' ').trim();
}

/* Recherche dans la base LOCALE (villes principales). */
function searchCitiesLocal(qStr){
  const list = window.CITIES_FR;
  if(!Array.isArray(list)) return [];
  const REG = window.CITIES_FR_REGIONS || {};
  const nq = normalizeCity(qStr);
  if(!nq) return [];
  const starts = [], contains = [];
  for(const row of list){
    const nn = normalizeCity(row[0]);
    if(nn.startsWith(nq)) starts.push(row);
    else if(contains.length < 12 && nn.includes(nq)) contains.push(row);
  }
  return starts.concat(contains).slice(0, 6).map(([name, postcode, lat, lng, rc])=>
    ({ city: name, region: REG[rc] || '', dept: '', postcode, lat, lng }));
}

/* Recherche en ligne (Base Adresse Nationale) — repli pour les communes
   absentes de la base locale. */
async function searchCitiesBAN(qStr){
  const url = `https://api-adresse.data.gouv.fr/search/?q=${encodeURIComponent(qStr)}&type=municipality&autocomplete=1&limit=6`;
  const res = await fetch(url);
  if(!res.ok) return [];
  const data = await res.json();
  return (data.features || []).map(f=>{
    const p = f.properties || {};
    const [lng, lat] = (f.geometry && f.geometry.coordinates) || [];
    // context = "66, Pyrénées-Orientales, Occitanie" → on prend la région (dernier élément).
    const parts = String(p.context || '').split(',').map(s=> s.trim());
    const region = parts.length ? parts[parts.length - 1] : '';
    const dept = parts.length > 1 ? parts[1] : '';
    return { city: p.city || p.name || p.label, region, dept, postcode: p.postcode || '', lat, lng };
  }).filter(c=> c.city && typeof c.lat === 'number');
}

/* Recherche des communes : base locale d'abord, puis en ligne si rien. */
async function searchCities(qStr){
  const q = qStr.trim();
  if(q.length < 2) return [];
  await ensureCitiesLoaded();
  const local = searchCitiesLocal(q);
  if(local.length) return local;
  try{ return await searchCitiesBAN(q); }
  catch(e){ return []; }
}

/* Branche l'autocomplétion sur un champ texte. `onPick` reçoit
   { city, region, lat, lng, x, y } quand une ville est validée. */
function attachCityAutocomplete(inputId, listId, onPick){
  const input = document.getElementById(inputId);
  const list = document.getElementById(listId);
  if(!input || !list) return;
  let items = [];
  let active = -1;
  let timer = null;
  let seq = 0;

  const close = ()=>{ list.classList.add('hidden'); list.innerHTML = ''; active = -1; };

  const render = ()=>{
    if(!items.length){ list.innerHTML = `<div class="ac-empty">Aucune ville trouvée.</div>`; list.classList.remove('hidden'); return; }
    list.innerHTML = items.map((c, i)=>
      `<div class="ac-item ${i===active?'active':''}" data-i="${i}" role="option">
        <span class="ac-city">${esc(c.city)}</span>
        <span class="ac-ctx">${esc([c.postcode, c.dept, c.region].filter(Boolean).join(' · '))}</span>
      </div>`).join('');
    list.classList.remove('hidden');
    list.querySelectorAll('.ac-item').forEach(el=>{
      el.addEventListener('mousedown', e=>{ e.preventDefault(); choose(parseInt(el.dataset.i, 10)); });
    });
  };

  const choose = (i)=>{
    const c = items[i];
    if(!c) return;
    const [x, y] = projGeo(c.lat, c.lng);
    input.value = c.city;
    close();
    onPick({ city: c.city, region: c.region, lat: c.lat, lng: c.lng, x: Math.round(x), y: Math.round(y) });
  };

  input.addEventListener('input', ()=>{
    // Toute frappe invalide la ville précédemment validée sur ce champ.
    if(inputId === 'c-ville') createPickedLocation = null;
    if(inputId === 'e-city') editPickedLocation = null;
    clearTimeout(timer);
    const q = input.value;
    if(q.trim().length < 2){ close(); return; }
    const mySeq = ++seq;
    timer = setTimeout(async ()=>{
      try{
        const res = await searchCities(q);
        if(mySeq !== seq) return;               // réponse périmée : on ignore
        items = res; active = -1; render();
      }catch(e){ close(); }
    }, 220);
  });

  input.addEventListener('keydown', e=>{
    if(list.classList.contains('hidden')) return;
    if(e.key === 'ArrowDown'){ e.preventDefault(); active = Math.min(active + 1, items.length - 1); render(); }
    else if(e.key === 'ArrowUp'){ e.preventDefault(); active = Math.max(active - 1, 0); render(); }
    else if(e.key === 'Enter' && active >= 0){ e.preventDefault(); choose(active); }
    else if(e.key === 'Escape'){ close(); }
  });

  input.addEventListener('blur', ()=> setTimeout(close, 150));
}

/* =========================================================
   EVENT DETAIL PAGE
   ========================================================= */

/* Mini-carte de France (sous l'affiche) situant l'événement par un point.
   Réutilise les tracés des régions ; cadre limité à la métropole. */
function miniMapHtml(ev){
  // Coordonnées forcées en nombres : elles vont dans des attributs SVG.
  const x = Number(ev.x), y = Number(ev.y);
  if(ev.x == null || ev.y == null || !Number.isFinite(x) || !Number.isFinite(y) || typeof FRANCE_REGIONS === 'undefined') return '';
  const shapes = FRANCE_REGIONS.map(r=> `<path d="${r.d}"/>`).join('');
  const c = TYPE_COLORS[ev.type] || '#607D8B';
  return `<div class="event-mini-map">
    <div class="mini-map-title">${ico('pin')}${esc(ev.city || ev.region || 'France')}</div>
    <svg class="mini-france" viewBox="192 122 396 512" role="img" aria-label="Localisation de l'événement sur la carte de France">
      <g class="mini-regions">${shapes}</g>
      <circle class="mini-pin-halo" cx="${x}" cy="${y}" r="15" fill="${c}"></circle>
      <circle class="mini-pin" cx="${x}" cy="${y}" r="7" fill="${c}"></circle>
      <circle cx="${x}" cy="${y}" r="2.6" fill="#fff"></circle>
    </svg>
    <div class="mini-map-foot">${esc(ev.region || '')}</div>
  </div>`;
}

/* Icônes au trait (jeu Feather, licence MIT), dessinées en ligne : pas de
   police d'icônes ni de fichier en plus. Décoratives : le libellé du bouton
   ou son aria-label porte le sens. */
const ICONES = {
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
  external: '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  message: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
  pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  zoom: '<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>',
  mail: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  mobile: '<rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>',
  instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  coffee: '<path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/>',
  tag: '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>',
  card: '<rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/>',
  send: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
  home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  clipboard: '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/><path d="m9 14 2 2 4-4"/>',
  ticket: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>',
  chevron: '<polyline points="6 9 12 15 18 9"/>',
  chevronLeft: '<path d="m15 18-6-6 6-6"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  copy: '<rect x="8" y="8" width="14" height="14" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  map: '<path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/>',
};
function ico(nom){
  return `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONES[nom] || ''}</svg>`;
}

/* Lien saisi par un organisateur (inscription, site officiel). On accepte
   « monclub.fr/inscription » sans le https://, et on refuse tout ce qui
   n'est pas une adresse web : jamais de javascript: ni de texte libre dans
   un href. */
function lienPropre(u){
  const s = String(u == null ? '' : u).trim();
  if(!s || /\s/.test(s)) return '';
  if(/^https?:\/\/[^/]+\.[^/]+/i.test(s)) return s;
  if(/^[a-z0-9-]+(\.[a-z0-9-]+)+([/?#].*)?$/i.test(s)) return 'https://' + s;
  return '';
}

/* ---------- Signalement d'un événement ----------
   Interne : le signalement est enregistré par /api/signalement et lu par
   l'admin dans son espace (js/admin-signalements.js). Aucun e-mail. */
const MOTIFS_SIGNALEMENT = [
  ['infos', 'Informations erronées', 'Date, lieu, tarif, lien…'],
  ['annule', 'Événement annulé ou déjà passé', ''],
  ['doublon', "Doublon d'un autre événement", ''],
  ['abus', 'Contenu inapproprié ou trompeur', ''],
  ['autre', 'Autre', 'Explique en quelques mots'],
];
function libelleMotif(code){
  const m = MOTIFS_SIGNALEMENT.find(x=> x[0] === code);
  return m ? m[1] : String(code || '');
}
let signalementOpener = null;
let signalementEventId = null;

function erreurSignalement(msg){
  const el = document.getElementById('reportError');
  if(!el) return;
  el.textContent = msg || '';
  el.classList.toggle('hidden', !msg);
}
/* « Autre » exige quelques mots ; les autres motifs se passent de précisions. */
function majPrecisionsSignalement(){
  const choisi = document.querySelector('#reportForm input[name="motif"]:checked');
  const opt = document.getElementById('reportOpt');
  if(opt) opt.textContent = choisi && choisi.value === 'autre' ? '(obligatoire)' : '(facultatif)';
}
function openReportModal(ev, opener){
  const modal = document.getElementById('reportModal');
  if(!modal) return;
  signalementEventId = ev.id;
  signalementOpener = opener || null;
  const form = document.getElementById('reportForm');
  form.reset();
  form.classList.remove('hidden');
  document.getElementById('reportDone').classList.add('hidden');
  document.getElementById('reportEvent').textContent = ev.title || '';
  erreurSignalement('');
  majPrecisionsSignalement();
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  const premier = form.querySelector('input[name="motif"]');
  if(premier) premier.focus();
}
function closeReportModal(){
  const modal = document.getElementById('reportModal');
  if(!modal || !modal.classList.contains('open')) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  if(signalementOpener && document.contains(signalementOpener)) signalementOpener.focus();
  signalementOpener = null;
  signalementEventId = null;
}
function initReport(){
  const modal = document.getElementById('reportModal');
  if(!modal) return;
  const form = document.getElementById('reportForm');
  document.getElementById('reportMotifs').innerHTML = MOTIFS_SIGNALEMENT.map(([code, titre, aide])=>
    `<label class="report-motif"><input type="radio" name="motif" value="${esc(code)}"><span><b>${esc(titre)}</b>${aide ? `<small>${esc(aide)}</small>` : ''}</span></label>`).join('');

  form.addEventListener('change', e=>{
    if(e.target && e.target.name === 'motif'){ majPrecisionsSignalement(); erreurSignalement(''); }
  });
  for(const id of ['reportClose', 'reportCancel', 'reportDoneClose']){
    document.getElementById(id).addEventListener('click', closeReportModal);
  }
  bindBackdropClose(modal, closeReportModal);
  modal.addEventListener('keydown', e=>{
    if(e.key === 'Escape'){ closeReportModal(); return; }
    if(e.key !== 'Tab') return;
    // Le focus reste dans la fenêtre tant qu'elle est ouverte.
    const f = Array.from(modal.querySelectorAll('input, textarea, button')).filter(x=> !x.disabled && x.offsetParent !== null);
    if(!f.length) return;
    const premier = f[0], dernier = f[f.length - 1];
    if(e.shiftKey && document.activeElement === premier){ e.preventDefault(); dernier.focus(); }
    else if(!e.shiftKey && document.activeElement === dernier){ e.preventDefault(); premier.focus(); }
  });

  form.addEventListener('submit', async e=>{
    e.preventDefault();
    const choisi = form.querySelector('input[name="motif"]:checked');
    const message = document.getElementById('reportMessage').value.trim();
    if(!choisi){ erreurSignalement('Choisis ce qui ne va pas.'); return; }
    if(choisi.value === 'autre' && message.length < 5){ erreurSignalement('Ajoute quelques mots pour expliquer le problème.'); return; }
    erreurSignalement('');
    const envoi = document.getElementById('reportSend');
    envoi.disabled = true;
    envoi.textContent = 'Envoi…';
    try{
      if(!window.EBOK_DATA || typeof window.EBOK_DATA.signalerEvenement !== 'function'){
        const err = new Error('indispo'); err.code = 'indispo'; throw err;
      }
      await window.EBOK_DATA.signalerEvenement(signalementEventId, choisi.value, message);
      form.classList.add('hidden');
      document.getElementById('reportDone').classList.remove('hidden');
      document.getElementById('reportDoneClose').focus();
    }catch(err){
      const code = err && err.code;
      erreurSignalement(
        code === 'trop' ? "Tu as déjà envoyé plusieurs signalements aujourd'hui. Réessaie demain."
        : code === 'precisez' ? 'Ajoute quelques mots pour expliquer le problème.'
        : code === 'introuvable' ? "Cet événement n'est plus en ligne."
        : code === 'indispo' ? "Le signalement n'est pas disponible dans la version de démonstration."
        : 'Envoi impossible pour le moment. Réessaie dans un instant.');
    }finally{
      envoi.disabled = false;
      envoi.textContent = 'Envoyer le signalement';
    }
  });
}

/* Menu Partager de la fiche : fermé par un clic ailleurs ou Échap. */
let menusFicheBranches = false;
function fermerMenusFiche(){
  for(const [menu, bouton] of [['popShare', 'btnShare'], ['popAgenda', 'btnAgenda'], ['popContact', 'btnContactMenu']]){
    const m = document.getElementById(menu); if(m) m.classList.remove('open');
    const b = document.getElementById(bouton); if(b) b.setAttribute('aria-expanded', 'false');
  }
}

/* « Ajouter à mon agenda » : lien Google Agenda et fichier .ics (Apple,
   Outlook, Android). Événement sur journée entière : la fin d'un .ics est
   exclusive, donc le lendemain du dernier jour. */
function agendaEvenement(ev){
  const jour = d=> String(d || '').replace(/-/g, '');
  const lendemain = d=>{ const x = new Date((d || '') + 'T12:00'); x.setDate(x.getDate() + 1); return x.toISOString().slice(0, 10).replace(/-/g, ''); };
  const debut = jour(ev.dateStart), fin = lendemain(ev.dateEnd || ev.dateStart);
  const lieu = [ev.lieu, ev.city, isAbroad(ev) ? eventCountry(ev) : ''].filter(Boolean).filter((v, i, a)=> a.indexOf(v) === i).join(', ');
  const lien = `${location.origin}/evenement/${ev.id}`;
  const details = `${ev.type || 'Événement basket'} — toutes les infos sur EBOK : ${lien}`;
  const google = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(ev.title || 'Événement')}&dates=${debut}/${fin}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(lieu)}`;
  const icsTexte = v=> String(v || '').replace(/\\/g, '\\\\').replace(/[,;]/g, m=> '\\' + m).replace(/\r?\n/g, '\\n');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EBOK//Agenda du basket//FR', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    `UID:${ev.id}@ebok.fr`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
    `DTSTART;VALUE=DATE:${debut}`, `DTEND;VALUE=DATE:${fin}`, `SUMMARY:${icsTexte(ev.title)}`,
    `LOCATION:${icsTexte(lieu)}`, `DESCRIPTION:${icsTexte(details)}`, `URL:${lien}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  return { google, ics };
}

/* Contenu du bouton « Enregistrer » de la fiche (étoile + libellé + total). */
function favLgHtml(on, total){
  return `${ico('star')}<span>${on ? 'Enregistré' : 'Enregistrer'}</span>${favBadge(total)}`;
}

/* Qui peut modifier une fiche : l'admin, et l'organisateur à qui elle est
   rattachée (affiliation faite par l'admin, ou événement qu'il a publié). */
function peutModifier(ev){
  if(currentIsAdmin) return true;
  // Co-organisateur : marqué par le tableau de bord (le serveur revérifie).
  if(ev && ev.__coorg) return true;
  return !!(currentUser && ev && ev.userId && ev.userId === currentUser.uid);
}

async function openEvent(id, opts){
  const fromUrl = Boolean(opts && opts.fromUrl);
  let ev = events.find(e=>e.id===id);
  // Événement absent de la liste publique (ex. en attente de validation) :
  // on le récupère directement depuis la base si possible.
  if(!ev && window.EBOK_DATA && typeof window.EBOK_DATA.getEvent === 'function'){
    try{ ev = await window.EBOK_DATA.getEvent(id); }catch(e){ /* ignore */ }
  }
  if(!ev) return false;
  currentGallery = ev.gallery || [];
  const el = document.getElementById('eventDetail');
  const posterHtml = safeImg(ev.poster)
    ? `<button type="button" class="poster-zoom" id="posterZoom" title="Agrandir l'affiche" aria-label="Agrandir l'affiche">
         <img src="${esc(safeImg(ev.poster))}" alt="Affiche ${esc(ev.title)}">
         <span class="poster-zoom-ic">${ico('zoom')}</span>
       </button>`
    : `<div style="aspect-ratio:3/4;background:linear-gradient(160deg, ${typeColor(ev.type)}44, var(--asphalt-3));display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:var(--font-display);color:${typeColor(ev.type)};font-size:22px;text-align:center;padding:20px;">${esc(String(ev.type || '').toUpperCase())}<br><span style="font-size:13px;color:var(--chalk-dim);font-family:var(--font-body);margin-top:8px;">Affiche à venir</span></div>`;

  const org = ev.org || {};
  const infos = ev.infos || {};
  const voyage = ev.voyage || {};
  const termine = isPast(ev);
  const favOn = favorites.has(ev.id);
  const orgSite = safeUrl(org.site);
  const shareUrl = location.origin + urlEvenement(ev);
  const shareText = encodeURIComponent(`${ev.title} — ${fmtDateRange(ev.dateStart,ev.dateEnd)} à ${ev.city}. Plus d'infos :`);

  /* ---- Bloc 2 : l'organisateur (s'inscrire, billetterie, contacter) ----
     Un lien absent ne fait pas disparaître le bouton : il reste en place,
     grisé, et une phrase dit pourquoi. Sur un événement terminé, il n'y a
     plus rien à réserver. */
  const lienInscription = termine ? '' : lienPropre(ev.lienInscription);
  // Inscriptions gérées sur EBOK (outils d'organisateur) : elles remplacent le lien externe.
  const inscEbok = !termine && ev.inscription && ev.inscription.active;
  const lienBilletterie = termine ? '' : lienPropre(ev.lienBilletterie);
  const lienSite = lienPropre(ev.siteOfficiel) || (/^https?:/i.test(orgSite) ? orgSite : '');
  const aDesCoordonnees = Boolean(org.tel || org.email || org.insta);
  const bouton = (libelle, lien, icone, raison, clic)=> lien
    ? `<a class="ev-act" href="${esc(lien)}" target="_blank" rel="noopener noreferrer" data-clic="${clic}">${ico(icone)}<span>${libelle}</span></a>`
    : `<button type="button" class="ev-act is-off" aria-disabled="true" aria-describedby="evAide" title="${esc(raison)}">${ico(icone)}<span>${libelle}</span></button>`;
  const manques = [];
  if(!lienInscription && !inscEbok) manques.push("d'inscription");
  if(!lienBilletterie) manques.push('de billetterie');
  const aide = [];
  if(termine) aide.push('Cet événement est terminé.');
  else if(manques.length) aide.push(`L'organisateur n'a pas encore ajouté de lien ${manques.join(' ni ')}.`);
  if(!aDesCoordonnees) aide.push('Aucune coordonnée renseignée.');
  const contactBtn = aDesCoordonnees
    ? `<button type="button" class="ev-act ev-act-line" id="btnContact" aria-expanded="false" aria-controls="evCoord">${ico('message')}<span>Contacter</span>${ico('chevron')}</button>`
    : `<button type="button" class="ev-act ev-act-line is-off" aria-disabled="true" aria-describedby="evAide" title="Aucune coordonnée renseignée">${ico('message')}<span>Contacter</span></button>`;
  // Les coordonnées ne sont écrites dans la page qu'au clic sur « Contacter ».
  const coordonneesHtml = ()=>{
    const l = [];
    if(org.tel){
      const t = String(org.tel).replace(/\s/g,'');
      l.push(`<a class="ev-coord-row" href="tel:${encodeURIComponent(t)}" data-clic="telephone">${ico('phone')}<span>${esc(org.tel)}</span><em>Appeler</em></a>`);
    }
    if(org.email) l.push(`<a class="ev-coord-row" href="mailto:${encodeURIComponent(org.email)}" data-clic="email">${ico('mail')}<span>${esc(org.email)}</span><em>Écrire</em></a>`);
    if(org.insta) l.push(`<a class="ev-coord-row" href="https://instagram.com/${encodeURIComponent(org.insta)}" target="_blank" rel="noopener noreferrer" data-clic="instagram">${ico('instagram')}<span>@${esc(org.insta)}</span><em>Ouvrir</em></a>`);
    return `<div class="ev-coord-list">${l.join('')}</div>`;
  };

  /* ---- Bloc 3 : les infos pratiques, en feuille de match ---- */
  const placesValue = [
    ev.placesTotal ? `${ev.placesTotal} places` : null,
    ev.dispo && DISPO_META[ev.dispo] ? DISPO_META[ev.dispo].label : null
  ].filter(Boolean).join(', ');
  const lieuSous = [ev.region, isAbroad(ev) ? eventCountry(ev) : ''].filter(Boolean).join(', ');
  const lignes = [
    ['Dates', fmtDateRange(ev.dateStart, ev.dateEnd)],
    ['Horaires', infos.horaires],
    ['Lieu', infos.adresse || ev.lieu || ev.city, lieuSous],
    ['Public', [ev.sexe, ageList(ev.age).join(', ')].filter(Boolean).join(', ')],
    ['Tarif', ev.tarif],
    ['Places', placesValue],
    ['Buvette', infos.buvette],
    ['Réservation', infos.reservation],
    ['Destination', voyage.destination],
    ['Départ', (voyage.dateDepart || voyage.lieuxDepart) ? fmtVoyageLeg(voyage.dateDepart, voyage.lieuxDepart) : ''],
    ['Retour', (voyage.dateRetour || voyage.lieuRetour) ? fmtVoyageLeg(voyage.dateRetour, voyage.lieuRetour) : ''],
    ['Logement', voyage.logement],
  ].filter(r=> r[1]);
  const feuilleHtml = lignes.map(([k, v, sous])=>
    `<div class="ev-row"><dt>${esc(k)}</dt><dd>${esc(v)}${sous ? `<small>${esc(sous)}</small>` : ''}</dd></div>`).join('');

  const gallery = ev.gallery || [];
  const galleryHtml = gallery.length
    ? `<div class="photo-wall">${gallery.map((g,i)=>`
        <div class="photo-card" data-photo="${i}"><div class="ph" style="background:${safeColor(g.color)}">${esc(g.caption)}</div><div class="cap">${esc(g.caption)}</div></div>`).join('')}</div>`
    : `<div class="gallery-empty">Aucune photo d'édition précédente pour le moment.</div>`;

  const essaiFiche = ficheEssai();
  el.classList.toggle('fm-on', !!essaiFiche);
  el.innerHTML = essaiFiche ? ficheMobileHtml({ version: essaiFiche, ev, posterHtml, org, infos, voyage, termine, favOn, lienInscription, inscEbok, lienBilletterie, lienSite, shareText, shareUrl, lieuSous, placesValue, galleryHtml, gallery }) : `
    <div class="event-side">
      <div class="ev-poster-card">
        <div class="event-poster">
          ${posterHtml}
          <button type="button" class="fav-btn fav-star ${favOn ? 'active' : ''}" data-fav="${esc(ev.id)}"
            aria-pressed="${favOn}" aria-label="Mettre de côté" title="Mettre de côté">${ico('star')}</button>
        </div>

        <!-- Bloc 1 : ce qu'on fait de l'événement sur EBOK -->
        <div class="ev-bar" role="group" aria-label="Actions sur l'événement">
          <button type="button" class="ev-bar-btn" id="btnShare" aria-haspopup="true" aria-expanded="false">${ico('share')}<span>Partager</span></button>
          ${termine ? '' : `<button type="button" class="ev-bar-btn" id="btnAgenda" aria-haspopup="true" aria-expanded="false">${ico('calendar')}<span>Agenda</span></button>`}
        </div>

        <div class="popover" id="popShare">
          <a class="popover-item" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=${shareText}%20${encodeURIComponent(shareUrl)}"><span class="ic">${ico('message')}</span>WhatsApp</a>
          <a class="popover-item" href="sms:?&body=${shareText}%20${encodeURIComponent(shareUrl)}"><span class="ic">${ico('mobile')}</span>SMS</a>
          <a class="popover-item" href="mailto:?subject=${encodeURIComponent(ev.title)}&body=${shareText}%20${encodeURIComponent(shareUrl)}"><span class="ic">${ico('mail')}</span>E-mail</a>
          <button type="button" class="popover-item" id="btnCopyLink"><span class="ic">${ico('link')}</span>Copier le lien</button>
          <div class="share-copied" id="shareCopied" role="status">Lien copié ✓</div>
        </div>
        ${termine ? '' : `<div class="popover" id="popAgenda">
          <a class="popover-item" target="_blank" rel="noopener noreferrer" href="${esc(agendaEvenement(ev).google)}"><span class="ic">${ico('calendar')}</span>Google Agenda</a>
          <button type="button" class="popover-item" id="btnIcs"><span class="ic">${ico('download')}</span>Apple, Outlook, autre (.ics)</button>
        </div>`}
      </div>
      ${miniMapHtml(ev)}
    </div>

    <div class="event-main">
      <div class="badges">
        <div class="badges-left">
          <span class="badge solid" style="background:${typeColor(ev.type)}">${esc(ev.type)}</span>
          ${termine ? `<span class="badge">Terminé</span>` : ''}
          ${!termine && ev.dispo && DISPO_META[ev.dispo] ? `<span class="badge badge-dispo ${DISPO_META[ev.dispo].cls}">${DISPO_META[ev.dispo].label}</span>` : ''}
        </div>
        <div class="viewer-counter">
          <span class="vc-icon">${ico('eye')}</span>
          <span class="vc-num" id="vcNum">···</span>
          <span class="vc-label">curieux</span>
        </div>
      </div>
      <h2>${esc(ev.title)}</h2>
      <p class="ev-when">
        <strong>${fmtDateRange(ev.dateStart, ev.dateEnd)}</strong>
        <span>${esc([ev.city, ev.region].filter(Boolean).join(', '))}</span>
        ${peutModifier(ev) ? `<button class="edit-inline" data-edit="${esc(ev.id)}" title="Modifier cet événement">${ico('edit')}Modifier</button><button class="edit-inline" data-dupliquer="${esc(ev.id)}" title="Créer une copie pour une autre date ou un autre lieu">${ico('copy')}Dupliquer</button>` : ``}
        ${currentIsAdmin ? `<button class="edit-inline edit-danger" data-supprimer="${esc(ev.id)}" title="Supprimer définitivement cet événement">${ico('trash')}Supprimer</button>` : ``}
        ${currentIsAdmin ? `<button class="edit-inline" data-insta="${esc(ev.id)}" title="Générer la carte Instagram de cet événement">${ico('instagram')}Carte Insta</button>` : ``}
      </p>

      ${ev.visibilite === 'prive' ? `<p class="ev-prive">${ico('lock')}<span><b>Événement privé.</b> Il n'apparaît ni sur la carte ni dans la recherche : seules les personnes qui ont ce lien le voient.</span></p>` : ''}

      <!-- Bloc 2 : ce qu'on fait avec l'organisateur -->
      <section class="ev-ticket" aria-label="Organisateur">
        <div class="ev-ticket-top">
          <p class="ev-ticket-kicker">${org.name ? 'Organisé par' : 'Organisateur'}</p>
          ${org.name ? `<h3 class="ev-ticket-name">${esc(org.name)}</h3>` : ''}
          ${lienSite ? `<a class="ev-ticket-site" href="${esc(lienSite)}" target="_blank" rel="noopener noreferrer" data-clic="site">${ico('globe')}<span>Site officiel</span>${ico('external')}</a>` : ''}
        </div>
        <div class="ev-ticket-bottom">
          <div class="ev-acts">
            ${inscEbok
              ? `<button type="button" class="ev-act" id="btnInscEbok" data-insc="${esc(ev.id)}">${ico('clipboard')}<span>S'inscrire</span></button>`
              : bouton("S'inscrire", lienInscription, 'clipboard', termine ? 'Événement terminé' : "Pas de lien d'inscription pour le moment", 'inscription')}
            ${bouton('Billetterie', lienBilletterie, 'ticket', termine ? 'Événement terminé' : 'Pas de billetterie pour le moment', 'billetterie')}
          </div>
          ${contactBtn}
          <div class="ev-coord" id="evCoord"><div class="ev-coord-in" id="evCoordIn"></div></div>
          ${aide.length ? `<p class="ev-aide" id="evAide">${esc(aide.join(' '))}</p>` : ''}
        </div>
      </section>

      ${ev.description ? `<p class="event-desc">${esc(ev.description)}</p>` : ''}

      <!-- Bloc 3 : les infos pratiques -->
      <section class="ev-sheet" aria-labelledby="evSheetTitle">
        <h3 class="ev-h" id="evSheetTitle">Infos pratiques</h3>
        <dl class="ev-rows">${feuilleHtml}</dl>
      </section>

      ${gallery.length ? `<div class="gallery-block">
        <h3 class="ev-h">Photos d'éditions précédentes</h3>
        ${galleryHtml}
      </div>` : ''}

      <div class="curieux-counter">
        <span class="cc-eye">${ico('eye')}</span>
        <div>
          <div class="cc-label">Nombre de curieux</div>
          <div class="cc-sub">personnes ont consulté cet événement</div>
        </div>
        <span class="cc-num" id="vcNumBottom">···</span>
      </div>
      <p class="ev-report"><button type="button" class="ev-report-btn" id="btnReport" aria-haspopup="dialog">${ico('flag')}<span>Signaler une erreur ou un abus sur cette fiche</span></button></p>
    </div>`;

  // Menus Partager / Signaler : un seul à la fois.
  const basculerMenu = (menuId, boutonId)=>{
    const menu = document.getElementById(menuId);
    const ouvrir = !menu.classList.contains('open');
    fermerMenusFiche();
    if(ouvrir){
      menu.classList.add('open');
      document.getElementById(boutonId).setAttribute('aria-expanded', 'true');
    }
  };
  document.getElementById('btnShare').addEventListener('click', (e)=>{
    e.stopPropagation();
    // Sur téléphone : la feuille de partage du système (toutes les applis de
    // la personne). Ailleurs, notre petit menu.
    const tactile = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    if(tactile && navigator.share){
      fermerMenusFiche();
      navigator.share({ title: ev.title, text: decodeURIComponent(shareText), url: shareUrl }).catch(()=>{});
      return;
    }
    basculerMenu('popShare', 'btnShare');
  });
  const btnAgenda = document.getElementById('btnAgenda');
  if(btnAgenda){
    btnAgenda.addEventListener('click', e=>{ e.stopPropagation(); basculerMenu('popAgenda', 'btnAgenda'); });
    document.getElementById('btnIcs').addEventListener('click', e=>{
      e.stopPropagation();
      const blob = new Blob([agendaEvenement(ev).ics], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = `${(ev.title || 'evenement').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w -]+/g, '').trim().replace(/\s+/g, '-').slice(0, 60) || 'evenement'}.ics`;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=> URL.revokeObjectURL(url), 10000);
      fermerMenusFiche();
    });
  }
  document.getElementById('btnReport').addEventListener('click', (e)=>{
    e.stopPropagation();
    fermerMenusFiche();
    openReportModal(ev, e.currentTarget);
  });
  document.getElementById('btnCopyLink').addEventListener('click', (e)=>{
    e.stopPropagation();
    const copie = ()=>{
      document.getElementById('shareCopied').style.display = 'block';
      setTimeout(()=>{ const m = document.getElementById('shareCopied'); if(m) m.style.display = 'none'; fermerMenusFiche(); }, 1500);
    };
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(shareUrl).then(copie, ()=> window.prompt('Copie ce lien :', shareUrl));
    else window.prompt('Copie ce lien :', shareUrl);
  });
  // Clics vers l'organisateur : comptés pour les statistiques (le lien s'ouvre
  // normalement, l'envoi part en arrière-plan).
  el.querySelectorAll('[data-clic]').forEach(a=>{
    a.addEventListener('click', ()=> compterClic(ev.id, a.dataset.clic));
  });
  // Inscription sur EBOK : bouton, puis état de ma demande (js/organisateur.js).
  if(typeof brancherInscriptionFiche === 'function') brancherInscriptionFiche(ev);
  const btnContact = document.getElementById('btnContact');
  if(btnContact){
    btnContact.addEventListener('click', ()=>{
      const zone = document.getElementById('evCoord');
      const dedans = document.getElementById('evCoordIn');
      const ouvrir = !zone.classList.contains('is-open');
      if(ouvrir && !dedans.firstChild){
        dedans.innerHTML = coordonneesHtml();
        // Chaque canal utilisé est compté (statistiques de l'organisateur).
        dedans.querySelectorAll('[data-clic]').forEach(a=> a.addEventListener('click', ()=> compterClic(ev.id, a.dataset.clic)));
      }
      if(ouvrir) compterClic(ev.id, 'contact');
      zone.classList.toggle('is-open', ouvrir);
      btnContact.setAttribute('aria-expanded', String(ouvrir));
      btnContact.querySelector('span').textContent = ouvrir ? 'Masquer' : 'Contacter';
    });
  }
  el.querySelectorAll('.photo-card').forEach(card=>{
    card.addEventListener('click', ()=>{
      const item = currentGallery[parseInt(card.dataset.photo,10)];
      if(!item) return;
      openLightbox(item);
    });
  });
  // Clic sur l'affiche → agrandissement plein écran (lightbox).
  const posterZoom = document.getElementById('posterZoom');
  if(posterZoom && ev.poster){
    posterZoom.addEventListener('click', ()=> openLightbox({ img: ev.poster, caption: ev.title }));
  }
  if(essaiFiche) brancherFicheMobile(ev, el);
  if(!menusFicheBranches){
    menusFicheBranches = true;
    document.addEventListener('click', fermerMenusFiche);
    document.addEventListener('keydown', e=>{ if(e.key === 'Escape') fermerMenusFiche(); });
  }

  showPage('event');
  if(!fromUrl) setUrl(urlEvenement(ev));
  loadAndAnimateViews(ev.id);
  return true;
}

/* ---- Fiche événement sur téléphone ----
   Affiche entière, Partager · Enregistrer · Signaler, onglets (Infos,
   Description, Contact, Photos) et barre d'actions fixe en bas. Sur
   ordinateur, la fiche en deux colonnes ne change pas. */
function ficheEssai(){
  // 'a' : téléphone (affiche, onglets, barre fixe) ; 'web' : ordinateur
  // (bandeau flouté, onglets, carte d'inscription avec la carte de France).
  return window.matchMedia && window.matchMedia('(max-width: 760px)').matches ? 'a' : 'web';
}

function ficheMobileHtml(c){
  const { ev, posterHtml, org, infos, voyage, termine, favOn, lienInscription, inscEbok, lienBilletterie, lienSite, shareText, shareUrl, lieuSous, placesValue, galleryHtml, gallery } = c;
  const point = '<i class="fm-pt" aria-hidden="true"></i>';
  const dates = fmtDateRange(ev.dateStart, ev.dateEnd);
  const adresse = infos.adresse || ev.lieu || ev.city || '';
  const itineraire = adresse ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([adresse, ev.city].filter(Boolean).join(', ')) : '';
  const publicTxt = [ageList(ev.age).join(', '), ev.sexe].filter(Boolean).join(' · ');

  /* Bouton principal (barre du bas), en rouge, par ordre de priorité :
     inscription (EBOK ou lien), billetterie, contacter l'organisateur,
     site officiel. */
  const aContacts = Boolean(org.email || org.tel || org.insta);
  let principal, modePrincipal = '';
  if(inscEbok){ principal = `<button type="button" class="fm-go" id="btnInscEbok" data-insc="${esc(ev.id)}"><span>S'inscrire</span></button>`; modePrincipal = 'insc'; }
  else if(lienInscription){ principal = `<a class="fm-go" href="${esc(lienInscription)}" target="_blank" rel="noopener noreferrer" data-clic="inscription"><span>S'inscrire</span></a>`; modePrincipal = 'insc'; }
  else if(lienBilletterie){ principal = `<a class="fm-go" href="${esc(lienBilletterie)}" target="_blank" rel="noopener noreferrer" data-clic="billetterie"><span>Billetterie</span></a>`; modePrincipal = 'insc'; }
  else if(aContacts) principal = `<button type="button" class="fm-go" data-fm-contact><span>Contacter</span></button>`;
  else if(lienSite) principal = `<a class="fm-go" href="${esc(lienSite)}" target="_blank" rel="noopener noreferrer" data-clic="site"><span>Site officiel</span></a>`;
  else principal = `<span class="fm-go is-off" aria-disabled="true"><span>${termine ? 'Événement terminé' : 'Infos à venir'}</span></span>`;

  const ligne = (icone, titre, sous, lien)=> titre ? `<div class="fm-lig"><span class="fm-ic">${ico(icone)}</span><div><b>${esc(titre)}</b>${sous || lien ? `<span>${sous ? esc(sous) : ''}${sous && lien ? ' · ' : ''}${lien || ''}</span>` : ''}</div></div>` : '';
  const infosHtml = [
    ligne('calendar', dates, infos.horaires || '', termine ? '' : `<button type="button" class="fm-lien" id="btnAgenda" aria-haspopup="true" aria-expanded="false">Ajouter à mon agenda</button>`),
    ligne('pin', ev.lieu && ev.lieu !== adresse ? ev.lieu : adresse, [ev.lieu && ev.lieu !== adresse ? adresse : '', lieuSous].filter(Boolean).join(', '), itineraire ? `<a class="fm-lien" href="${esc(itineraire)}" target="_blank" rel="noopener noreferrer">Itinéraire</a>` : ''),
    ligne('ticket', ev.tarif, infos.reservation || ''),
    ligne('users', publicTxt, placesValue),
    ligne('coffee', infos.buvette ? 'Buvette' : '', infos.buvette || ''),
    ligne('map', voyage.destination ? 'Destination : ' + voyage.destination : '', [
      (voyage.dateDepart || voyage.lieuxDepart) ? 'Départ ' + fmtVoyageLeg(voyage.dateDepart, voyage.lieuxDepart) : '',
      (voyage.dateRetour || voyage.lieuRetour) ? 'Retour ' + fmtVoyageLeg(voyage.dateRetour, voyage.lieuRetour) : '',
      voyage.logement || ''
    ].filter(Boolean).join(' · ')),
  ].join('');

  const contacts = [];
  if(org.name) contacts.push(`<div class="fm-lig"><span class="fm-ic fm-ic-org">${esc(String(org.name).replace(/[^A-Za-zÀ-ÿ0-9 ]/g,'').split(/\s+/).filter(Boolean).slice(0,2).map(m=>m[0]).join('').toUpperCase() || '·')}</span><div><b>${esc(org.name)}</b><span>Organisateur</span></div></div>`);
  if(lienSite) contacts.push(`<a class="fm-lig" href="${esc(lienSite)}" target="_blank" rel="noopener noreferrer" data-clic="site"><span class="fm-ic">${ico('globe')}</span><div><b>Site officiel</b><span class="fm-lien">${esc(lienSite.replace(/^https?:\/\/(www\.)?/i,'').replace(/\/$/,''))}</span></div></a>`);
  if(org.insta) contacts.push(`<a class="fm-lig" href="https://instagram.com/${encodeURIComponent(org.insta)}" target="_blank" rel="noopener noreferrer" data-clic="instagram"><span class="fm-ic">${ico('instagram')}</span><div><b>Instagram</b><span class="fm-lien">@${esc(org.insta)}</span></div></a>`);
  if(org.email) contacts.push(`<a class="fm-lig" href="mailto:${encodeURIComponent(org.email)}" data-clic="email"><span class="fm-ic">${ico('mail')}</span><div><b>E-mail</b><span class="fm-lien">${esc(org.email)}</span></div></a>`);
  if(org.tel) contacts.push(`<a class="fm-lig" href="tel:${encodeURIComponent(String(org.tel).replace(/\s/g,''))}" data-clic="telephone"><span class="fm-ic">${ico('phone')}</span><div><b>Téléphone</b><span class="fm-lien">${esc(org.tel)}</span></div></a>`);
  if(lienInscription) contacts.push(`<a class="fm-lig" href="${esc(lienInscription)}" target="_blank" rel="noopener noreferrer" data-clic="inscription"><span class="fm-ic">${ico('clipboard')}</span><div><b>Inscription</b><span class="fm-lien">Formulaire en ligne</span></div></a>`);
  if(lienBilletterie) contacts.push(`<a class="fm-lig" href="${esc(lienBilletterie)}" target="_blank" rel="noopener noreferrer" data-clic="billetterie"><span class="fm-ic">${ico('ticket')}</span><div><b>Billetterie</b><span class="fm-lien">Acheter une place</span></div></a>`);
  const contactHtml = contacts.length > (org.name ? 1 : 0) ? contacts.join('') : contacts.join('') + `<p class="fm-vide">Aucune coordonnée renseignée pour le moment.</p>`;

  const onglets = [['infos', 'Infos'], ev.description ? ['desc', 'Description'] : null, ['contact', 'Contact'], gallery.length ? ['photos', 'Photos'] : null].filter(Boolean);
  const tabsHtml = `<div class="fm-tabs" role="tablist" aria-label="Sections de la fiche">${onglets.map(([k, l], i)=>
    `<button type="button" role="tab" class="fm-tab${i ? '' : ' on'}" data-fm-tab="${k}" aria-selected="${i ? 'false' : 'true'}" aria-controls="fmP-${k}">${point}${l}</button>`).join('')}</div>`;
  const panneaux = `
    <div class="fm-panel" id="fmP-infos" role="tabpanel">${infosHtml}
      <div class="curieux-counter fm-curieux hidden"><span class="cc-eye">${ico('eye')}</span><div><div class="cc-label">Nombre de curieux</div><div class="cc-sub">personnes ont consulté cet événement</div></div><span class="cc-num" id="vcNumBottom">···</span></div>
    </div>
    ${ev.description ? `<div class="fm-panel" id="fmP-desc" role="tabpanel" hidden><h3 class="fm-h">${point}Présentation</h3><p class="fm-desc">${esc(ev.description)}</p></div>` : ''}
    <div class="fm-panel" id="fmP-contact" role="tabpanel" hidden>${contactHtml}</div>
    ${gallery.length ? `<div class="fm-panel" id="fmP-photos" role="tabpanel" hidden><h3 class="fm-h">${point}Éditions précédentes</h3>${galleryHtml}</div>` : ''}`;

  const actions = `
    <div class="fm-acts" role="group" aria-label="Actions sur l'événement">
      ${c.version === 'web' ? `
      <button type="button" class="fm-act fav-btn ${favOn ? 'active' : ''}" data-fav="${esc(ev.id)}" aria-pressed="${favOn}">${ico('star')}<span>Enregistrer</span></button>
      <button type="button" class="fm-act" id="btnShare" aria-haspopup="true" aria-expanded="false">${ico('share')}<span>Partager</span></button>
      ${termine ? '' : `<button type="button" class="fm-act" data-fm-agenda aria-haspopup="true">${ico('calendar')}<span>Agenda</span></button>`}` : `
      <button type="button" class="fm-act" id="btnShare" aria-haspopup="true" aria-expanded="false">${ico('share')}<span>Partager</span></button>
      <button type="button" class="fm-act fav-btn ${favOn ? 'active' : ''}" data-fav="${esc(ev.id)}" aria-pressed="${favOn}">${ico('star')}<span>Enregistrer</span></button>`}
      <button type="button" class="fm-act" id="btnReport" aria-haspopup="dialog">${ico('flag')}<span>Signaler</span></button>
    </div>
    <div class="popover fm-pop" id="popShare">
      <a class="popover-item" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=${shareText}%20${encodeURIComponent(shareUrl)}"><span class="ic">${ico('message')}</span>WhatsApp</a>
      <a class="popover-item" href="sms:?&body=${shareText}%20${encodeURIComponent(shareUrl)}"><span class="ic">${ico('mobile')}</span>SMS</a>
      <a class="popover-item" href="mailto:?subject=${encodeURIComponent(ev.title)}&body=${shareText}%20${encodeURIComponent(shareUrl)}"><span class="ic">${ico('mail')}</span>E-mail</a>
      <button type="button" class="popover-item" id="btnCopyLink"><span class="ic">${ico('link')}</span>Copier le lien</button>
      <div class="share-copied" id="shareCopied" role="status">Lien copié ✓</div>
    </div>
    ${termine ? '' : `<div class="popover fm-pop" id="popAgenda">
      <a class="popover-item" target="_blank" rel="noopener noreferrer" href="${esc(agendaEvenement(ev).google)}"><span class="ic">${ico('calendar')}</span>Google Agenda</a>
      <button type="button" class="popover-item" id="btnIcs"><span class="ic">${ico('download')}</span>Apple, Outlook, autre (.ics)</button>
    </div>`}`;

  const badges = `<span class="badge solid" style="background:${typeColor(ev.type)}">${esc(ev.type)}</span>${termine ? `<span class="badge">Terminé</span>` : ''}${!termine && ev.dispo && DISPO_META[ev.dispo] ? `<span class="badge badge-dispo ${DISPO_META[ev.dispo].cls}">${DISPO_META[ev.dispo].label}</span>` : ''}`;
  const outilsAdmin = (peutModifier(ev) || currentIsAdmin) ? `<p class="fm-admin">
    ${peutModifier(ev) ? `<button class="edit-inline" data-edit="${esc(ev.id)}">${ico('edit')}Modifier</button><button class="edit-inline" data-dupliquer="${esc(ev.id)}">${ico('copy')}Dupliquer</button>` : ''}
    ${currentIsAdmin ? `<button class="edit-inline edit-danger" data-supprimer="${esc(ev.id)}">${ico('trash')}Supprimer</button><button class="edit-inline" data-insta="${esc(ev.id)}">${ico('instagram')}Carte Insta</button>` : ''}</p>` : '';
  const prive = ev.visibilite === 'prive' ? `<p class="ev-prive">${ico('lock')}<span><b>Événement privé.</b> Seules les personnes qui ont ce lien le voient.</span></p>` : '';

  /* Barre du bas (téléphone) : 3 boutons, dans l'ordre Contact, Inscription,
     Site web. Seuls ceux qui ont une info s'affichent ; l'inscription est
     en rouge. Enregistrer, Partager et Signaler sont sous l'affiche. */
  let inscBtn = '';
  if(inscEbok) inscBtn = `<button type="button" class="fm-go" id="btnInscEbok" data-insc="${esc(ev.id)}">${ico('clipboard')}<span>Inscription</span></button>`;
  else if(lienInscription) inscBtn = `<a class="fm-go" href="${esc(lienInscription)}" target="_blank" rel="noopener noreferrer" data-clic="inscription">${ico('clipboard')}<span>Inscription</span></a>`;
  else if(lienBilletterie) inscBtn = `<a class="fm-go" href="${esc(lienBilletterie)}" target="_blank" rel="noopener noreferrer" data-clic="billetterie">${ico('ticket')}<span>Billetterie</span></a>`;
  // Contact et Site : petits boutons à picto ; Inscription : grand bouton
  // rouge. Sans info, le bouton reste visible mais grisé.
  const mini = (actif, icone, libelle, html)=> actif ? html : `<span class="fm-mini is-off" aria-disabled="true" title="${esc(libelle)} : non renseigné">${ico(icone)}<span>${esc(libelle)}</span></span>`;
  const telNet = org.tel ? String(org.tel).replace(/\s/g, '') : '';
  const menuContact = aContacts ? `<div class="popover fm-pop fm-pop-contact" id="popContact" role="menu">
      ${org.tel ? `<a class="popover-item" href="tel:${encodeURIComponent(telNet)}" data-clic="telephone"><span class="ic">${ico('phone')}</span><span class="fm-pop-t"><b>Appeler</b><em>${esc(org.tel)}</em></span></a>` : ''}
      ${org.email ? `<a class="popover-item" href="mailto:${encodeURIComponent(org.email)}" data-clic="email"><span class="ic">${ico('mail')}</span><span class="fm-pop-t"><b>Écrire un e-mail</b><em>${esc(org.email)}</em></span></a>` : ''}
      ${org.insta ? `<a class="popover-item" href="https://instagram.com/${encodeURIComponent(org.insta)}" target="_blank" rel="noopener noreferrer" data-clic="instagram"><span class="ic">${ico('instagram')}</span><span class="fm-pop-t"><b>Instagram</b><em>@${esc(org.insta)}</em></span></a>` : ''}
    </div>` : '';
  const boutonsBas = [
    mini(aContacts, 'message', 'Contact', `<button type="button" class="fm-mini" id="btnContactMenu" aria-haspopup="menu" aria-expanded="false">${ico('message')}<span>Contact</span></button>`),
    inscBtn || `<span class="fm-go is-off" aria-disabled="true"><span>${termine ? 'Terminé' : 'Inscription'}</span></span>`,
    mini(!!lienSite, 'globe', 'Site', lienSite ? `<a class="fm-mini" href="${esc(lienSite)}" target="_blank" rel="noopener noreferrer" data-clic="site">${ico('globe')}<span>Site</span></a>` : ''),
  ];
  const barre = `
    <div class="fm-bar fm-bar-3" role="group" aria-label="Contact et inscription">
      ${boutonsBas.join('')}
    </div>${menuContact}`;

  if(c.version === 'web') return ficheWebHtml({ ev, posterHtml, actions, badges, outilsAdmin, prive, tabsHtml, panneaux, principal, modePrincipal, aContacts, favOn, dates, publicTxt, itineraire, lienSite });
  return `<div class="fm fm-a">
    <div class="fm-affiche">${posterHtml}</div>
    ${actions}
    <div class="fm-tete"><div class="fm-badges">${badges}</div><h2 class="fm-titre">${esc(ev.title)}</h2></div>
    ${prive}${outilsAdmin}
    ${tabsHtml}${panneaux}
    ${barre}
  </div>`;
}

/* ---- Fiche événement sur ordinateur (maquette 2 + carte, version A) ----
   Bandeau : l'affiche nette sur son fond flouté, le titre et les actions.
   Dessous : les onglets à gauche, et à droite une carte qui suit le
   défilement : la carte de France (dézoomée, repère à la forme du logo),
   le tarif, la date, le lieu et le bouton principal. */
function carteLieuHtml(ev){
  const x = Number(ev.x), y = Number(ev.y);
  if(ev.x == null || ev.y == null || !Number.isFinite(x) || !Number.isFinite(y) || typeof FRANCE_REGIONS === 'undefined') return '';
  // Cadre large centré sur le repère (environ les trois quarts de la France)
  // pour situer l'événement d'un coup d'œil. Carte du site : environ
  // x 20 → 620, y 20 → 600 ; hors de ce cadre (outre-mer) : toute la carte.
  const dansMetropole = x >= 20 && x <= 620 && y >= 20 && y <= 600;
  const w = 470, h = 370;
  const vx = dansMetropole ? Math.min(Math.max(x - w / 2, 10), 630 - w) : 10;
  const vy = dansMetropole ? Math.min(Math.max(y - h / 2, 10), 610 - h) : 10;
  const vb = dansMetropole ? `${vx} ${vy} ${w} ${h}` : '10 10 620 600';
  const s = dansMetropole ? 16 : 20, r1 = s * 0.42, r2 = s * 0.08, a = x - s / 2, b = y - s / 2;
  const tuile = `M${a + r1},${b} H${a + s - r2} Q${a + s},${b} ${a + s},${b + r2} V${b + s - r1} Q${a + s},${b + s} ${a + s - r1},${b + s} H${a + r2} Q${a},${b + s} ${a},${b + s - r2} V${b + r1} Q${a},${b} ${a + r1},${b} Z`;
  return `<svg class="fw-map" viewBox="${vb}" role="img" aria-label="${esc((ev.city || 'Lieu') + ' sur la carte de France')}">
    <g class="fw-map-reg">${FRANCE_REGIONS.map(r=> `<path d="${r.d}"/>`).join('')}</g>
    <circle cx="${x}" cy="${y}" r="${s * 1.35}" class="fw-map-halo"/>
    <path d="${tuile}" class="fw-map-pin" stroke-width="${s * 0.13}"/>
    ${ev.city ? `<text x="${x + s * 0.95}" y="${y + s * 0.34}" class="fw-map-ville" font-size="${s * 0.95}">${esc(ev.city)}</text>` : ''}
  </svg>`;
}
function ficheWebHtml(c){
  const { ev, posterHtml, actions, badges, outilsAdmin, prive, tabsHtml, panneaux, principal, modePrincipal, aContacts, dates, publicTxt, itineraire, lienSite } = c;
  const img = safeImg(ev.poster);
  const carte = carteLieuHtml(ev);
  const ligne = [dates, ev.city, publicTxt].filter(Boolean).join(' · ');
  const lieu = [ev.lieu && ev.lieu.length < 60 ? ev.lieu : '', ev.city].filter(Boolean)[0] || '';
  // Jusqu'à 3 boutons, dans l'ordre : S'inscrire, Contacter, Site officiel.
  // Le premier disponible est en rouge, les suivants en blanc.
  const boutons = [];
  if(modePrincipal === 'insc') boutons.push(principal);
  if(aContacts) boutons.push(`<button type="button" class="${boutons.length ? 'fw-sec' : 'fm-go'}" data-fm-contact>${ico('message')}<span>Contacter</span></button>`);
  if(lienSite) boutons.push(`<a class="${boutons.length ? 'fw-sec' : 'fm-go'}" href="${esc(lienSite)}" target="_blank" rel="noopener noreferrer" data-clic="site">${ico('globe')}<span>Site officiel</span></a>`);
  if(!boutons.length) boutons.push(principal);
  return `<div class="fm fw">
    <div class="fw-hero">
      <div class="fw-fond" aria-hidden="true">${img ? `<img class="fw-flou" src="${esc(img)}" alt="">` : ''}</div>
      <div class="fw-hero-in">
        <div class="fw-affiche">${posterHtml}</div>
        <div class="fw-tete">
          <div class="fm-badges">${badges}</div>
          <h2 class="fm-titre">${esc(ev.title)}</h2>
          ${ligne ? `<p class="fw-ligne">${esc(ligne)}</p>` : ''}
          ${actions}
          ${outilsAdmin}
        </div>
      </div>
    </div>
    ${prive}
    <div class="fw-corps">
      <div class="fw-main">${tabsHtml}${panneaux}</div>
      <aside class="fw-side" aria-label="Inscription">
        ${carte ? `<a class="fw-map-lien" href="${esc(itineraire || '#')}" target="_blank" rel="noopener noreferrer" title="Voir l'itinéraire">${carte}</a>` : ''}
        <div class="fw-side-in">
          ${ev.tarif ? `<p class="fw-prix">${esc(ev.tarif)}</p>` : ''}
          <p class="fw-mini">${ico('calendar')}<span>${esc(dates)}</span></p>
          ${lieu ? `<p class="fw-mini">${ico('pin')}<span>${esc(lieu)}${itineraire ? ` · <a href="${esc(itineraire)}" target="_blank" rel="noopener noreferrer">Itinéraire</a>` : ''}</span></p>` : ''}
          <div class="fw-boutons">${boutons.join('')}</div>
          <p class="fw-note">${ico('alert')}<span>EBOK ne gère aucun paiement : pour t’inscrire et régler, suis les instructions de l’organisateur.</span></p>
        </div>
      </aside>
    </div>
  </div>`;
}

function brancherFicheMobile(ev, el){
  const ouvrirOnglet = (k)=>{
    el.querySelectorAll('.fm-tab').forEach(t=>{ const on = t.dataset.fmTab === k; t.classList.toggle('on', on); t.setAttribute('aria-selected', String(on)); });
    el.querySelectorAll('.fm-panel').forEach(p=>{ p.hidden = p.id !== 'fmP-' + k; });
  };
  const versOnglets = ()=>{
    const t = el.querySelector('.fm-tabs');
    if(t) window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' });
  };
  el.querySelectorAll('.fm-tab').forEach(t=> t.addEventListener('click', ()=> ouvrirOnglet(t.dataset.fmTab)));
  el.querySelectorAll('[data-fm-contact]').forEach(c=> c.addEventListener('click', ()=>{ compterClic(ev.id, 'contact'); ouvrirOnglet('contact'); versOnglets(); }));
  const r = el.querySelector('[data-fm-report]');
  if(r) r.addEventListener('click', (e)=>{ e.stopPropagation(); document.getElementById('btnReport').click(); });
  // Téléphone : « Contact » ouvre le menu Appeler / E-mail / Instagram.
  const bc = el.querySelector('#btnContactMenu');
  if(bc) bc.addEventListener('click', (e)=>{
    e.stopPropagation();
    const m = document.getElementById('popContact'), ouvrir = !m.classList.contains('open');
    fermerMenusFiche();
    if(ouvrir){ m.classList.add('open'); bc.setAttribute('aria-expanded', 'true'); compterClic(ev.id, 'contact'); }
  });
  el.querySelectorAll('#popContact [data-clic]').forEach(a=> a.addEventListener('click', ()=> fermerMenusFiche()));   // le clic est déjà compté (data-clic)
  // Ordinateur : « Agenda » dans le bandeau ouvre le même menu (Google Agenda, .ics).
  const ag = el.querySelector('[data-fm-agenda]');
  if(ag) ag.addEventListener('click', (e)=>{ e.stopPropagation(); const b = document.getElementById('btnAgenda'); if(b) b.click(); });
  const s = el.querySelector('[data-fm-share]');
  if(s) s.addEventListener('click', (e)=>{ e.stopPropagation(); document.getElementById('btnShare').click(); });
}

/* ---- compteur de « curieux » ----
   Le chiffre vient UNIQUEMENT du serveur (/api/views), qui ne compte un même
   visiteur qu'une fois par jour et par événement. Autrefois, si la couche
   données n'était pas encore chargée (fiche ouverte directement depuis un
   lien) ou si l'appel échouait, la fiche affichait une valeur inventée
   (120 + 1, ou une valeur de démonstration) : d'où des chiffres incohérents
   d'une visite à l'autre. Désormais, sans réponse du serveur, le compteur est
   simplement masqué. Les valeurs de démonstration ne servent plus qu'au mode
   démo local, sans base (aucun module de données sur la page). */
async function attendreDonnees(ms){
  const t0 = Date.now();
  while(!window.EBOK_DATA && Date.now() - t0 < ms){
    await new Promise(r => setTimeout(r, 100));
  }
  return window.EBOK_DATA || null;
}

async function loadAndAnimateViews(id){
  let count = null;
  // La couche données est un module chargé après app.js : on l'attend un peu.
  const data = await attendreDonnees(8000);
  if(data && typeof data.incrementViews === 'function'){
    try{
      const c = await data.incrementViews(id);
      if(typeof c === 'number' && !isNaN(c)) count = c;
    }catch(e){ console.warn('[EBOK] Compteur de curieux indisponible', e); }
  }
  // Pas de chiffre fiable : on masque le compteur plutôt que d'en inventer un.
  document.querySelectorAll('.viewer-counter, .curieux-counter').forEach(el=>{
    el.classList.toggle('hidden', count === null);
  });
  if(count === null) return;
  animateCount(document.getElementById('vcNum'), count);
  animateCount(document.getElementById('vcNumBottom'), count);
}
function animateCount(el, target){
  if(!el) return;
  const start = Math.max(0, target - Math.min(40, Math.round(target / 2)));
  const duration = 500;
  const t0 = performance.now();
  function step(t){
    const p = Math.min(1, (t - t0) / duration);
    const val = Math.round(start + (target - start) * p);
    el.textContent = val.toLocaleString('fr-FR');
    if(p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

/* =========================================================
   UTIL
   ========================================================= */
/* Ferme une modale au clic sur le fond — mais PAS quand ce clic est la fin
   d'une sélection de texte commencée à l'intérieur (sinon la fenêtre se
   ferme quand on surligne du texte dans un champ). On n'agit que si le
   mousedown ET le clic ont eu lieu sur le fond lui-même. */
function bindBackdropClose(modal, closeFn){
  let downOnBackdrop = false;
  modal.addEventListener('mousedown', e=>{ downOnBackdrop = (e.target === modal); });
  modal.addEventListener('click', e=>{ if(e.target === modal && downOnBackdrop) closeFn(); downOnBackdrop = false; });
}

const MONTHS = ["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
/* N'accepte qu'une date ISO « AAAA-MM-JJ ». Toute autre valeur renvoie null,
   sinon l'affichage produit « NaN undefined ». */
function parseDay(d){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(String(d == null ? '' : d))) return null;
  const dt = new Date(d + "T00:00:00");
  return isNaN(dt.getTime()) ? null : dt;
}
function fmtDate(d){
  const dt = parseDay(d);
  return dt ? `${dt.getDate()} ${MONTHS[dt.getMonth()]}` : '';
}
function fmtDay(dt){ return `${dt.getDate()} ${MONTHS[dt.getMonth()]} ${dt.getFullYear()}`; }
/* Étape d'un voyage : « 12 juin — Paris, Lyon ». Chaque moitié est optionnelle. */
function fmtVoyageLeg(date, lieu){
  const parts = [];
  if(date && /^\d{4}-\d{2}-\d{2}$/.test(date)) parts.push(fmtDate(date));
  if(lieu) parts.push(lieu);
  return parts.join(' — ');
}
/* Plage lisible. L'année était codée en dur à 2026 : tout événement d'une
   autre année s'affichait avec la mauvaise. Elle est reprise des dates, et
   n'est répétée que si elle change d'un bout à l'autre de la plage. */
function fmtDateRange(s,e){
  const sd = parseDay(s), ed = parseDay(e);
  if(!sd && !ed) return '';
  if(!sd || !ed) return fmtDay(sd || ed);
  if(sd.getTime() === ed.getTime()) return fmtDay(sd);
  if(sd.getFullYear() !== ed.getFullYear()) return `${fmtDay(sd)} — ${fmtDay(ed)}`;
  if(sd.getMonth() === ed.getMonth()) return `${sd.getDate()} — ${fmtDay(ed)}`;
  return `${sd.getDate()} ${MONTHS[sd.getMonth()]} — ${fmtDay(ed)}`;
}

function openLightbox(item){
  const content = document.getElementById('lightboxContent');
  // `item` vient de la fiche d'un événement, donc d'un membre : tout est
  // échappé, et l'image ne peut être qu'une vraie adresse d'image.
  const img = safeImg(item.img);
  if(img){
    content.innerHTML = `<img src="${esc(img)}" alt="${esc(item.caption || 'Photo')}">`;
  }else{
    content.innerHTML = `<div class="lightbox-placeholder" style="background:${safeColor(item.color || '#28282D')}">${esc(item.caption || '')}</div>`;
  }
  document.getElementById('lightbox').classList.add('open');
}
function closeLightbox(){ document.getElementById('lightbox').classList.remove('open'); }
document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
document.getElementById('lightbox').addEventListener('click', (e)=>{
  if(e.target.id==='lightbox') closeLightbox();
});
document.addEventListener('keydown', (e)=>{
  if(e.key==='Escape' && document.getElementById('lightbox').classList.contains('open')) closeLightbox();
});
document.getElementById('adminRulesDismiss')?.addEventListener('click', ()=>{
  document.getElementById('adminRulesAlert')?.classList.add('hidden');
});

/* ---- Admin : hébergement des affiches encore stockées en base ----
   Le serveur travaille par petits lots (une fonction serverless a un temps
   d'exécution limité, et une image en base64 pèse lourd) : on relance tant
   qu'il reste des fiches, en affichant la progression. */
function initPostersMaintenance(){
  const runBtn = document.getElementById('postersRun');
  const dryBtn = document.getElementById('postersDry');
  const status = document.getElementById('postersStatus');
  if(!runBtn || !dryBtn || !status) return;

  const setBusy = on =>{ runBtn.disabled = on; dryBtn.disabled = on; };
  const say = (msg, cls='') =>{ status.className = 'maint-status' + (cls ? ' ' + cls : ''); status.textContent = msg; };

  async function call(dry){
    const fn = window.EBOK_DATA && window.EBOK_DATA.hostStoredPosters;
    if(!fn){ say('Base non branchée : action indisponible.', 'ko'); return null; }
    return fn({ dry });
  }

  dryBtn.addEventListener('click', async ()=>{
    setBusy(true); say('⏳ Analyse en cours…');
    try{
      const r = await call(true);
      if(!r) return;
      say(r.restant
        ? `${r.restant} fiche${r.restant > 1 ? 's' : ''} à héberger. Clique sur « Héberger les affiches » pour lancer.`
        : 'Rien à faire : toutes les affiches sont déjà hébergées.');
    }catch(err){
      say(messageForPosters(err), 'ko');
    }finally{ setBusy(false); }
  });

  runBtn.addEventListener('click', async ()=>{
    setBusy(true);
    let total = 0, ko = 0, libere = 0;
    try{
      // Boucle bornée : sans garde-fou, une fiche qui échoue en boucle
      // relancerait indéfiniment la migration.
      for(let tour = 0; tour < 100; tour++){
        const r = await call(false);
        if(!r) return;
        total  += r.traitees || 0;
        ko     += (r.echecs || []).length;
        libere += r.allegementKo || 0;
        say(`⏳ ${total} affiche${total > 1 ? 's' : ''} hébergée${total > 1 ? 's' : ''}… ${r.restant} restante${r.restant > 1 ? 's' : ''}`);
        if(!r.relancer) break;
      }
      const allege = libere > 1024 ? `${(libere/1024).toFixed(1)} Mo` : `${libere} Ko`;
      say(`Terminé — ${total} affiche${total > 1 ? 's' : ''} hébergée${total > 1 ? 's' : ''}, ${allege} retirés de la base.`
        + (ko ? ` ${ko} échec${ko > 1 ? 's' : ''} (voir la console).` : ''), 'ok');
      await refreshPublicEvents();
      renderAll();
    }catch(err){
      say(messageForPosters(err), 'ko');
    }finally{ setBusy(false); }
  });
}

/* La cause la plus probable est l'absence de stockage connecté : le dire
   plutôt que d'afficher un code d'erreur. */
function messageForPosters(err){
  const code = String((err && (err.code || err.message)) || '');
  if(/stockage_mal_configure/.test(code)){
    return "La valeur de BLOB_READ_WRITE_TOKEN n'a pas la forme attendue : elle doit commencer par « vercel_blob_rw_ », sans guillemets ni nom de variable. Corrige-la dans Vercel, puis redéploie.";
  }
  if(/stockage_indisponible|503/.test(code)){
    return "Aucun stockage de fichiers connecté : ajoute un Blob store dans Vercel → Storage, puis redéploie.";
  }
  if(/admin|403/.test(code)) return "Action réservée à l'administrateur.";
  console.warn('[EBOK] hébergement des affiches :', err);
  return "L'hébergement a échoué. Réessaie dans un instant.";
}

/* =========================================================
   NAVIGATION
   ========================================================= */
/* =========================================================
   ADRESSES (History API)
   ---------------------------------------------------------
   Chaque page a son adresse, et chaque fiche un lien court :
     /                    accueil          /recherche       recherche avancée
     /publier             publier          /mes-evenements[/favoris|alertes|inscriptions|organise]
     /profil              mon profil       /admin           administration
     /<lien>              une fiche        (ex. ebok.fr/liguecourtcuts)
     /evenement/<id>      ancienne adresse d'une fiche, toujours valable
   On reste sur une seule page : rien ne se recharge à la navigation, mais
   l'adresse suit, le retour arrière marche, et un lien s'ouvre dans un nouvel
   onglet (clic molette, Ctrl/Cmd + clic).
   Côté hébergement, ces adresses sont réécrites dans vercel.json.
   ========================================================= */
const EVENT_PATH = /^\/evenement\/([^/]+)\/?$/;
const PAGE_URLS = { home:'/', search:'/recherche', create:'/publier', mes:'/mes-evenements', profile:'/profil', admin:'/admin' };
const ONGLETS_URL = ['favoris', 'alertes', 'inscriptions', 'organise'];

/** Adresse d'une fiche : son lien court s'il existe. */
function urlEvenement(evOuId){
  const ev = evOuId && typeof evOuId === 'object' ? evOuId : events.find(e=> e.id === evOuId);
  if(ev && ev.slug) return '/' + encodeURIComponent(ev.slug);
  return '/evenement/' + encodeURIComponent(ev ? ev.id : evOuId);
}
/** Adresse d'une page de l'app (null : la page n'a pas d'adresse propre). */
function urlPage(nom){
  if(nom === 'favoris' || nom === 'alertes') return '/mes-evenements/' + nom;
  if(nom === 'mes'){
    const o = window.mesOnglet;
    return '/mes-evenements' + (o && o !== 'favoris' && ONGLETS_URL.includes(o) ? '/' + o : '');
  }
  return PAGE_URLS[nom] || null;
}

/** Ce que demande l'adresse courante. */
function routeDeUrl(){
  const p = location.pathname.replace(/\/+$/, '') || '/';
  const m = EVENT_PATH.exec(p);
  if(m) return { event: decodeURIComponent(m[1]) };
  if(p === '/') return { page: 'home' };
  const mes = /^\/mes-evenements(?:\/([a-z]+))?$/.exec(p);
  if(mes) return { page: 'mes', onglet: ONGLETS_URL.includes(mes[1]) ? mes[1] : null };
  for(const [nom, url] of Object.entries(PAGE_URLS)) if(url === p) return { page: nom };
  const lien = /^\/([A-Za-z0-9-]{3,40})$/.exec(p);
  if(lien) return { slug: lien[1].toLowerCase() };
  return { page: 'home', introuvable: true };
}
function eventIdFromUrl(){ return routeDeUrl().event || null; }
const surUneFiche = ()=>{ const r = routeDeUrl(); return Boolean(r.event || r.slug); };

/** Change l'URL sans recharger, en évitant les entrées d'historique en double. */
function setUrl(path){
  if(location.pathname === path) return;
  history.pushState({}, '', path);
}

// Vrai le temps d'aligner l'affichage sur l'URL (retour arrière, chargement) :
// c'est le navigateur qui a déjà l'URL, il ne faut pas y retoucher.
let syncingFromUrl = false;

// Adresse demandée au chargement, tant qu'elle n'a pas pu être servie. Les
// événements arrivent en deux temps (données locales, puis la base via
// clerk-init.js) : on retente donc à l'arrivée des données.
let routeEnAttente = routeDeUrl();
let baseChargee = false;

function pageIntrouvable(){
  syncingFromUrl = true; showPage('home'); syncingFromUrl = false;
  history.replaceState({}, '', '/');
  afficherBandeau("Cette page n'existe pas (ou plus). Voici l'agenda du basket : cherche ton événement sur la carte ou dans la recherche.", 'Rechercher', ()=> showPage('search'));
}

/** Ouvre une fiche par son lien court : liste chargée, sinon la base. */
async function ouvrirParLien(slug, attendreBase){
  let ev = events.find(e=> String(e.slug || '').toLowerCase() === slug);
  if(!ev && window.EBOK_DATA && window.EBOK_DATA.getEventBySlug) ev = await window.EBOK_DATA.getEventBySlug(slug);
  if(ev){ if(!events.some(e=> e.id === ev.id)) events.push(ev); return openEvent(ev.id, {fromUrl:true}); }
  if(!attendreBase) pageIntrouvable();
  return false;
}

async function tryOpenFromUrl(){
  const r = routeEnAttente;
  if(!r) return;
  if(r.event){ if(await openEvent(r.event, {fromUrl:true})) routeEnAttente = null; return; }
  if(r.slug){
    // Tant que la base n'a pas répondu, un lien inconnu n'est pas encore un 404.
    const attendre = !baseChargee;
    if(await ouvrirParLien(r.slug, attendre) || !attendre) routeEnAttente = null;
    return;
  }
}

/** Page demandée par l'adresse au chargement (hors fiche). */
function ouvrirPageDeUrl(){
  const r = routeEnAttente;
  if(!r || !r.page) return;
  // Profil et administration attendent de savoir qui est connecté.
  if(r.page === 'profile' || r.page === 'admin') return;
  routeEnAttente = null;
  if(r.introuvable){ pageIntrouvable(); return; }
  if(r.page === 'home') return;
  if(r.onglet) window.mesOnglet = r.onglet;
  syncingFromUrl = true; showPage(r.page); syncingFromUrl = false;
}
/** Appelé à la première réponse du service de comptes. */
function ouvrirPageApresConnexion(){
  const r = routeEnAttente;
  if(!r || (r.page !== 'profile' && r.page !== 'admin')) return;
  routeEnAttente = null;
  if(r.page === 'admin' && !currentIsAdmin){ pageIntrouvable(); return; }
  syncingFromUrl = true; showPage(r.page); syncingFromUrl = false;
}

// Retour / avance du navigateur.
window.addEventListener('popstate', ()=>{
  const r = routeDeUrl();
  if(r.event){ openEvent(r.event, {fromUrl:true}); return; }
  if(r.slug){ ouvrirParLien(r.slug, false); return; }
  if(r.onglet) window.mesOnglet = r.onglet;
  else if(r.page === 'mes') window.mesOnglet = 'favoris';
  syncingFromUrl = true;
  showPage(r.page || 'home');
  syncingFromUrl = false;
});

/* Nouvel onglet : Ctrl/Cmd/Maj + clic ou clic molette sur un lien de l'app.
   Les vrais liens (<a href>) sont laissés au navigateur ; pour les boutons
   (menus, cartes, lignes d'agenda), on ouvre l'adresse correspondante. */
function urlCible(el){
  if(el.dataset.nav) return urlPage(el.dataset.nav);
  const id = el.dataset.open || el.dataset.id || el.dataset.voir;
  return id ? urlEvenement(id) : null;
}
const CIBLES_ONGLET = '[data-nav], [data-open], .event-card[data-id], .rmini[data-id], .feat-card[data-id], [data-voir]';
function ouvrirDansUnOnglet(e){
  const lien = e.target.closest && e.target.closest('a[href]');
  if(lien){
    // Lien interne : un clic simple reste dans l'app (sans rechargement).
    if(lien.hasAttribute('data-spa') && e.type === 'click' && !(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)) e.preventDefault();
    else if(lien.hasAttribute('data-spa')) e.stopPropagation();
    return;
  }
  const nouvelOnglet = e.type === 'auxclick' ? e.button === 1 : (e.ctrlKey || e.metaKey || e.shiftKey);
  if(!nouvelOnglet) return;
  const el = e.target.closest && e.target.closest(CIBLES_ONGLET);
  const url = el && !el.closest('.wz-card') && urlCible(el);
  if(!url) return;
  e.preventDefault(); e.stopPropagation();
  window.open(url, '_blank', 'noopener');
}
document.addEventListener('click', ouvrirDansUnOnglet, true);
document.addEventListener('auxclick', ouvrirDansUnOnglet, true);
// Le clic molette ne doit pas lancer le défilement automatique sur ces cibles.
document.addEventListener('mousedown', e=>{
  if(e.button === 1 && e.target.closest && e.target.closest(CIBLES_ONGLET) && !e.target.closest('a[href]')) e.preventDefault();
});

function showPage(name){
  // Favoris et alertes sont des onglets de « Mes événements ».
  if(name === 'favoris' || name === 'alertes'){ window.mesOnglet = name; name = 'mes'; }
  // Espace réservé aux comptes connectés (si l'auth est active).
  if(name === 'profile' && !currentUser && window.EBOK_AUTH){ openAuth('login'); return; }
  // L'administration n'existe que pour l'admin (le serveur vérifie de toute façon).
  if(name === 'admin' && !currentIsAdmin){ showPage('home'); return; }
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.getElementById('page-'+name).classList.add('active');
  document.querySelectorAll('.navlink, .tabbar [data-nav]').forEach(n=>n.classList.toggle('active', n.dataset.nav===name));
  if(typeof fermerMenuCompte === 'function') fermerMenuCompte();
  // Les fenêtres d'inscription ne survivent pas à un changement de page.
  for(const id of ['inscModal', 'inscritModal']){ const m = document.getElementById(id); if(m && m.classList.contains('open')){ m.classList.remove('open'); m.setAttribute('aria-hidden', 'true'); } }
  // Publier exige un compte : on propose la connexion sans masquer le formulaire.
  if(name === 'create' && !currentUser && window.EBOK_AUTH){ openAuth('login'); }
  // Précharge la base des villes dès qu'on arrive sur la page de publication.
  if(name === 'create'){ ensureCitiesLoaded(); prefillOrgFromProfile(); verifierQuotaCreation(); }
  if(name === 'profile'){ renderProfile(); renderOnboardingNudge(); }
  if(name === 'admin') chargerScriptsAdmin().then(()=>{ if(typeof renderAdminPage === 'function' && document.getElementById('page-admin').classList.contains('active')) renderAdminPage(); });
  if(name === 'mes' && typeof renderMes === 'function') renderMes();
  // Quitter une fiche événement : on revient à l'URL racine.
  if(!syncingFromUrl && name !== 'event'){ const u = urlPage(name); if(u) setUrl(u); }
  syncMenuActif(name);
  window.scrollTo({top:0, behavior:'instant'});
}
/* Met en valeur la page courante dans le volet. */
function syncMenuActif(nom){
  for(const l of document.querySelectorAll('.side-menu-link[data-nav]')){
    l.classList.toggle('active', l.dataset.nav === nom);
  }
}
document.querySelectorAll('[data-nav]').forEach(el=>{
  el.addEventListener('click', ()=> showPage(el.dataset.nav));
});

/* =========================================================
   AUTHENTIFICATION & ESPACE DIFFUSEUR / ADMIN
   ========================================================= */
let currentUser = null;
let currentProfile = null;
let currentIsAdmin = false;
let favorites = new Set();

/* ---------- Favoris (mettre un événement de côté) ---------- */
async function loadFavorites(){
  if(currentUser && window.EBOK_DATA && window.EBOK_DATA.getFavorites){
    try{ favorites = new Set(await window.EBOK_DATA.getFavorites(currentUser.uid)); }
    catch(e){ favorites = new Set(); }
  }else if(!window.EBOK_AUTH){
    // Mode démo (sans base) : on garde les favoris en local.
    try{ favorites = new Set(JSON.parse(localStorage.getItem('ebok-favs') || '[]')); }
    catch(e){ favorites = new Set(); }
  }else{
    favorites = new Set();
  }
}

async function toggleFav(id){
  // Il faut un compte pour enregistrer (sauf en mode démo local).
  if(!currentUser && window.EBOK_AUTH){ openAuth('login'); return; }
  const add = !favorites.has(id);
  if(add) favorites.add(id); else favorites.delete(id);
  // Le total public bouge tout de suite : attendre la réponse du serveur
  // donnerait l'impression que le clic n'a pas été pris en compte.
  const ev = events.find(e=> e.id === id);
  if(ev) ev.favCount = Math.max(0, (Number(ev.favCount) || 0) + (add ? 1 : -1));
  updateFavButtons(id);
  if(currentUser && window.EBOK_DATA && window.EBOK_DATA.toggleFavorite){
    try{ await window.EBOK_DATA.toggleFavorite(currentUser.uid, id, add); }
    catch(e){ /* on garde l'état local même si l'écriture échoue */ }
  }else{
    localStorage.setItem('ebok-favs', JSON.stringify([...favorites]));
  }
  if(document.getElementById('page-favoris').classList.contains('active')) renderFavorites();
}

function updateFavButtons(id){
  const on = favorites.has(id);
  const ev = events.find(e=> e.id === id);
  const total = ev ? (Number(ev.favCount) || 0) : 0;
  document.querySelectorAll(`.fav-btn[data-fav="${id}"]`).forEach(b=>{
    b.classList.toggle('active', on);
    if(b.classList.contains('fav-btn-lg')){
      b.innerHTML = favLgHtml(on, total);
    }
    if(b.hasAttribute('aria-pressed')) b.setAttribute('aria-pressed', String(on));
  });
  for(const el of document.querySelectorAll(`[data-fav-count="${id}"]`)){
    el.textContent = total > 0 ? total : '';
    el.classList.toggle('hidden', total <= 0);
  }
}

/* Pastille du total, à côté du libellé du bouton. Masquée à zéro : « 0
   intéressé » dessert un événement qui vient d'être publié. */
function favBadge(total){
  return total > 0 ? ` <span class="fav-count-inline">${total}</span>` : '';
}

// Délégation en phase de capture : le clic sur ♥ n'ouvre pas l'événement.
document.addEventListener('click', (e)=>{
  const btn = e.target.closest && e.target.closest('.fav-btn');
  if(btn){ e.preventDefault(); e.stopPropagation(); toggleFav(btn.dataset.fav); }
}, true);

// Idem pour le raccourci d'édition admin (pastille sur la carte ou bouton en
// ligne sur la fiche) : il ouvre la modale, pas l'événement.
document.addEventListener('click', (e)=>{
  const btn = e.target.closest && e.target.closest('[data-edit]');
  if(btn){ e.preventDefault(); e.stopPropagation(); openEditModal(btn.dataset.edit); }
}, true);

// Supprimer depuis la fiche (admin seulement ; le serveur vérifie aussi).
document.addEventListener('click', async (e)=>{
  const btn = e.target.closest && e.target.closest('[data-supprimer]');
  if(!btn) return;
  e.preventDefault(); e.stopPropagation();
  const id = btn.dataset.supprimer;
  const ev = events.find(x=> x.id === id);
  if(!confirm(`Supprimer « ${ev ? ev.title : 'cet événement'} » ? Cette action est définitive.`)) return;
  try{
    await window.EBOK_DATA.deleteEvent(id);
    events = events.filter(x=> x.id !== id);
    renderAll();
    rafraichirVues();
    showPage('home');
  }catch(err){ showAdminRulesAlert(err); }
}, true);

// Dupliquer un événement (admin, diffuseur, co-organisateur).
document.addEventListener('click', (e)=>{
  const btn = e.target.closest && e.target.closest('[data-dupliquer]');
  if(btn){ e.preventDefault(); e.stopPropagation(); dupliquerEvenement(btn.dataset.dupliquer); }
}, true);

/* Crée une copie de l'événement (même affiche, mêmes infos, mêmes réglages
   d'inscription) puis ouvre sa fenêtre de modification : il ne reste qu'à
   changer ce qui diffère (dates, lieu, public…). La copie est « en attente »
   côté serveur : elle n'apparaît nulle part tant que l'admin ne l'a pas
   validée. */
async function dupliquerEvenement(id){
  const D = window.EBOK_DATA;
  if(!D || !D.dupliquerEvent){ alert('La duplication demande la connexion au service.'); return; }
  if(!currentUser){ openAuth('login'); return; }
  const source = adminList.find(e=> e.id === id) || mineList.find(e=> e.id === id) || events.find(e=> e.id === id);
  const nom = source && source.title ? `« ${source.title} »` : 'cet événement';
  if(!confirm(`Dupliquer ${nom} ?\n\nUne copie est créée avec la même affiche, les mêmes infos et les mêmes réglages d'inscription. Tu changes ensuite les dates, le lieu ou le public. La copie reste invisible tant que l'équipe EBOK ne l'a pas validée.`)) return;
  let copie;
  try{ copie = await D.dupliquerEvent(id); }
  catch(err){
    if(err && err.code === 'trop'){ alert(messageQuota().replace(/<[^>]+>/g, '')); return; }
    alert('Duplication impossible : ' + (err && err.message ? err.message : 'réessaie dans un instant.')); return;
  }
  if(!copie || !copie.id){ alert('Duplication impossible pour le moment.'); return; }
  // Un co-organisateur n'est pas propriétaire : le serveur l'a autorisé, on le note pour l'édition.
  if(!peutModifier(copie)) copie.__coorg = true;
  mineList.push(copie);
  if(currentIsAdmin) adminList.push(copie);
  openEditModal(copie.id);
  const sous = document.getElementById('editSub');
  if(sous) sous.textContent = currentIsAdmin
    ? "Copie créée, en attente. Change ce qui diffère (dates, lieu, public…), enregistre, puis valide-la."
    : "Copie créée. Change ce qui diffère (dates, lieu, public…) puis enregistre : l'équipe EBOK la validera.";
  // « J'organise » ouvert : la copie devient l'événement sélectionné.
  if(typeof orga !== 'undefined' && window.mesOnglet === 'organise') orga.sel = copie.id;
  rafraichirVues();
}

// Carte Instagram (admin) : bouton sur la fiche et dans la liste Administration.
document.addEventListener('click', (e)=>{
  const btn = e.target.closest && e.target.closest('[data-insta]');
  if(btn){ e.preventDefault(); e.stopPropagation(); ouvrirCarteInsta(btn.dataset.insta); }
}, true);

/* Ouvre le générateur de carte Instagram (js/carte-instagram.js). Réservé à
   l'admin ; rien n'est écrit en base, l'image est faite dans le navigateur. */
/* Scripts d'administration : téléchargés seulement pour l'admin (à l'ouverture
   de l'administration, ou en arrière-plan dès qu'un admin est connecté). Les
   visiteurs n'en téléchargent jamais un octet. Ordre conservé. */
const SCRIPTS_ADMIN = ['admin-page', 'admin-detection', 'admin-affiliation', 'admin-verif', 'admin-import', 'admin-stats', 'admin-signalements', 'carte-instagram'];
let scriptsAdmin = null;
function chargerScriptsAdmin(){
  if(!scriptsAdmin){
    scriptsAdmin = SCRIPTS_ADMIN.reduce((p, nom)=> p.then(()=> new Promise(ok=>{
      const sc = document.createElement('script');
      sc.src = `/js/${nom}.js`; sc.async = false;
      sc.onload = ok; sc.onerror = ()=>{ console.warn('[EBOK] Script non chargé :', nom); ok(); };
      document.body.appendChild(sc);
    })), Promise.resolve());
  }
  return scriptsAdmin;
}

async function ouvrirCarteInsta(id){
  if(currentIsAdmin) await chargerScriptsAdmin();
  if(!currentIsAdmin || !window.EbokCarteInsta) return;
  let ev = adminList.find(e=> e.id === id) || events.find(e=> e.id === id);
  if(!ev && window.EBOK_DATA && typeof window.EBOK_DATA.getEvent === 'function'){
    try{ ev = await window.EBOK_DATA.getEvent(id); }catch(err){ ev = null; }
  }
  if(ev) window.EbokCarteInsta.ouvrir(ev);
  else afficherBandeau("Événement introuvable.");
}

async function renderFavorites(){
  const grid = document.getElementById('favoritesGrid');
  if(!currentUser && window.EBOK_AUTH){
    grid.innerHTML = `<div class="empty-state"><h4>Retrouve tes événements en un clic</h4>
      <p>Connecte-toi, puis clique sur le cœur d'un événement pour le mettre de côté.</p>
      <button class="btn btn-primary" data-auth="login">Se connecter</button></div>`;
    return;
  }
  const ids = [...favorites];
  if(!ids.length){
    grid.innerHTML = `<div class="empty-state"><h4>Aucun favori</h4><p>Clique sur le cœur d'un événement pour le mettre de côté.</p></div>`;
    return;
  }
  // Événements connus localement + récupération des éventuels manquants.
  const list = [];
  for(const id of ids){
    let ev = events.find(e=>e.id===id);
    if(!ev && window.EBOK_DATA && window.EBOK_DATA.getEvent){
      try{ ev = await window.EBOK_DATA.getEvent(id); }catch(e){ ev = null; }
    }
    if(ev) list.push(ev);
  }
  if(!list.length){
    grid.innerHTML = `<div class="empty-state"><h4>Aucun favori</h4><p>Clique sur le cœur d'un événement pour le mettre de côté.</p></div>`;
    return;
  }
  // À venir d'abord (le plus proche en tête), terminés ensuite.
  const debut = e=> String(e.dateStart || '');
  list.sort((a,b)=> (isPast(a) - isPast(b)) || (isPast(a) ? debut(b).localeCompare(debut(a)) : debut(a).localeCompare(debut(b))));
  grid.innerHTML = list.map(eventCardHtml).join('');
  grid.querySelectorAll('.event-card').forEach(card=>{
    card.addEventListener('click', ()=> openEvent(card.dataset.id));
  });
}

// Boutons « Se connecter » des états vides (favoris, alertes).
document.addEventListener('click', e=>{
  const b = e.target.closest && e.target.closest('[data-auth]');
  if(b) openAuth(b.dataset.auth);
});

/* ---------- Connexion (déléguée à Clerk) ---------- */
/* Il n'y a pas de formulaire de connexion maison : e-mail, mot de passe,
   Google, vérification et réinitialisation sont entièrement gérés par le
   widget Clerk (voir js/clerk.js). */

/** Ouvre le widget Clerk. `tab` vaut 'login' ou 'signup'. */
function openAuth(tab){
  if(window.EBOK_AUTH && typeof window.EBOK_AUTH.openSignIn === 'function'){
    window.EBOK_AUTH.openSignIn(tab === 'signup' ? 'signup' : 'login');
    return;
  }
  // Clerk n'a pas pu se charger : on le dit, plutôt que de ne rien faire.
  showAuthUnavailable();
}

/* Bandeau affiché quand le service de comptes est injoignable (Clerk bloqué
   par un bloqueur de contenu, coupure réseau, site ouvert en file://). Sans
   lui, les boutons « Se connecter » resteraient sans effet et sans
   explication. */
function showAuthUnavailable(){
  let box = document.getElementById('authUnavailable');
  if(!box){
    box = document.createElement('div');
    box.id = 'authUnavailable';
    box.className = 'auth-unavailable';
    box.setAttribute('role', 'alert');
    box.innerHTML =
      '<span>Les comptes sont momentanément injoignables. '
      + 'Vérifie ta connexion ou désactive ton bloqueur de publicités, puis recharge la page.</span>'
      + '<button type="button" class="auth-unavailable-close" aria-label="Fermer">&times;</button>';
    box.querySelector('button').addEventListener('click', ()=> box.remove());
    document.body.appendChild(box);
  }
  clearTimeout(showAuthUnavailable._t);
  showAuthUnavailable._t = setTimeout(()=> box.remove(), 10000);
}

/* Grise les boutons de compte tant que Clerk n'a pas répondu. Appelé par
   clerk-init.js : `ready` faux = service injoignable. */
function setAuthAvailable(ready){
  for(const id of ['btnLogin', 'btnSignup']){
    const el = document.getElementById(id);
    if(!el) continue;
    el.disabled = !ready;
    el.title = ready ? '' : 'Service de comptes momentanément injoignable';
  }
}

/* ---------- Profil membre (questions inscription + édition) ---------- */
const ROLE_OPTIONS = ["Joueur", "Coach", "Organisateur", "Club", "Ligue", "Entreprise", "Média", "Autre"];
/* Rôles qui publient au nom d'une structure : on leur demande son identité à
   l'inscription, ce qui pré-remplit ensuite le formulaire de publication. */
const ROLES_STRUCTURE = ["Organisateur", "Club", "Ligue", "Entreprise", "Média"];
/* Réseaux proposés à tous les profils, tous facultatifs. Stockés sous
   `socials`, et non à la racine du profil, pour ne pas mélanger l'identité
   d'un membre avec ses comptes. */
const SOCIAL_KEYS = ["instagram", "tiktok", "snapchat", "facebook", "linkedin"];
/* Libellés affichés dans « À propos de moi ». */
const SOCIAL_LABELS = [
  ["instagram", "Instagram"], ["tiktok", "TikTok"], ["snapchat", "Snapchat"],
  ["facebook", "Facebook"], ["linkedin", "LinkedIn"],
];
const INTEREST_OPTIONS = ["Tournois", "Camps", "Stages", "Circuit 3x3", "Détections", "Clinic Coachs", "Show", "Voyage", "Match Pro", "Handibasket"];
const MAX_INTERESTS = 3;
/* Niveaux de pratique, du plus accessible au plus élevé. Posés aux joueurs à
   l'inscription (voir la modale de bienvenue). */
const NIVEAU_OPTIONS = ["Loisir", "Département", "Région", "National", "Pro"];
const profilePhoto = {};          // dataURL de la photo, par préfixe ("su-", "pe-")

// Applique l'aperçu de la photo de profil pour un préfixe donné.
function setProfilePhotoPreview(p){
  const prev = document.getElementById(p + 'photoPrev');
  if(!prev) return;
  const src = profilePhoto[p];
  if(src){ prev.style.backgroundImage = `url(${src})`; prev.classList.add('has-photo'); prev.innerHTML = ''; }
  else{ prev.style.backgroundImage = ''; prev.classList.remove('has-photo'); prev.innerHTML = '<span>+</span>'; }
}

/* Champs de profil réutilisés à l'inscription (prefix "su-") et dans la
   modale d'édition (prefix "pe-"). */
function profileFieldsHtml(p){
  const roleOpts = `<option value="">—</option>` + ROLE_OPTIONS.map(r=> `<option value="${r}">${r}</option>`).join('');
  const interests = INTEREST_OPTIONS.map(i=>
    `<label class="chip-check"><input type="checkbox" name="${p}interest" value="${esc(i)}"><span>${esc(i)}</span></label>`).join('');
  return `
    <div class="field">
      <label>Photo de profil</label>
      <div class="photo-upload">
        <div class="photo-avatar-prev" id="${p}photoPrev" aria-hidden="true"><span>+</span></div>
        <div>
          <input type="file" id="${p}photoFile" accept="image/*">
          <p class="field-hint">JPG ou PNG, format carré de préférence.</p>
        </div>
      </div>
    </div>
    <div class="field">
      <label for="${p}pseudo">Pseudo</label>
      <input type="text" id="${p}pseudo" placeholder="Ex. MarleyB34">
    </div>
    <div class="field">
      <label for="${p}role">Tu es…</label>
      <select id="${p}role" data-role-select="${p}">${roleOpts}</select>
    </div>
    <div class="field hidden" data-role-other="${p}">
      <label for="${p}roleOther">Précise</label>
      <input type="text" id="${p}roleOther" placeholder="Ex. Parent, photographe, média…">
    </div>
    <div class="form-row">
      <div class="field">
        <label for="${p}age">Âge</label>
        <input type="number" id="${p}age" min="5" max="99" placeholder="Ex. 24">
      </div>
      <div class="field">
        <label for="${p}sexe">Sexe</label>
        <select id="${p}sexe">
          <option value="">—</option>
          <option>Masculin</option>
          <option>Féminin</option>
          <option>Autre</option>
        </select>
      </div>
    </div>
    <div class="field hidden" data-role-practice="${p}">
      <label for="${p}practice">Niveau de pratique / club / catégorie</label>
      <input type="text" id="${p}practice" placeholder="Ex. Régional U17, ou nom de ton club">
    </div>
    <div class="field">
      <label for="${p}favClub">Club préféré</label>
      <input type="text" id="${p}favClub" placeholder="Ex. ASVEL, Paris Basketball…">
    </div>
    <div class="field">
      <label>Événements qui t'intéressent le plus <span class="field-hint">(${MAX_INTERESTS} choix max)</span></label>
      <div class="chip-checks" data-interests="${p}">${interests}</div>
    </div>
    <div class="field">
      <label>Tes réseaux <span class="field-hint">(facultatif)</span></label>
      <div class="socials-grid">
        ${SOCIAL_LABELS.map(([cle, label])=> `
          <div class="field social-field">
            <label for="${p}${cle}">${esc(label)}</label>
            <input type="text" id="${p}${cle}" placeholder="${cle === 'facebook' || cle === 'linkedin' ? 'Nom ou lien' : '@moncompte'}">
          </div>`).join('')}
      </div>
    </div>`;
}

/* Comportements dynamiques : champs conditionnels + limite d'intérêts. */
function wireProfileFields(p){
  const role = document.getElementById(p + 'role');
  const other = document.querySelector(`[data-role-other="${p}"]`);
  const practice = document.querySelector(`[data-role-practice="${p}"]`);
  if(role && other && practice){
    const sync = ()=>{
      const v = role.value;
      other.classList.toggle('hidden', v !== 'Autre');
      practice.classList.toggle('hidden', !(v === 'Joueur' || v === 'Coach'));
    };
    if(!role.dataset.wired){ role.addEventListener('change', sync); role.dataset.wired = '1'; }
    sync();
  }
  const boxes = [...document.querySelectorAll(`[data-interests="${p}"] input[type=checkbox]`)];
  const enforce = ()=>{
    const full = boxes.filter(x=> x.checked).length >= MAX_INTERESTS;
    boxes.forEach(x=>{ x.disabled = full && !x.checked; x.closest('.chip-check')?.classList.toggle('disabled', x.disabled); });
  };
  boxes.forEach(b=>{
    if(!b.dataset.wired){ b.addEventListener('change', enforce); b.dataset.wired = '1'; }
  });
  enforce();

  // Photo de profil : lecture du fichier en dataURL + aperçu.
  const photoInput = document.getElementById(p + 'photoFile');
  if(photoInput && !photoInput.dataset.wired){
    photoInput.addEventListener('change', ()=>{
      const file = photoInput.files[0];
      if(!file) return;
      const reader = new FileReader();
      reader.onload = e=>{ profilePhoto[p] = e.target.result; setProfilePhotoPreview(p); };
      reader.readAsDataURL(file);
    });
    photoInput.dataset.wired = '1';
  }
  setProfilePhotoPreview(p);
}

/* Lit les champs de profil en un objet prêt à stocker. */
function readProfileFields(p){
  const g = id => (document.getElementById(p + id)?.value || '').trim();
  const role = g('role');
  const isPlayerOrCoach = role === 'Joueur' || role === 'Coach';
  const ageNum = parseInt(g('age'), 10);
  const interests = [...document.querySelectorAll(`[data-interests="${p}"] input:checked`)].map(x=> x.value).slice(0, MAX_INTERESTS);
  return {
    pseudo: g('pseudo'),
    photo: profilePhoto[p] || '',
    role,
    roleOther: role === 'Autre' ? g('roleOther') : '',
    age: isNaN(ageNum) ? null : ageNum,
    sexe: g('sexe'),
    practice: isPlayerOrCoach ? g('practice') : '',
    favClub: g('favClub'),
    interests,
    socials: Object.fromEntries(SOCIAL_KEYS.map(c=> [c, g(c).replace(/^@/, '')])),
  };
}

/* Pré-remplit les champs de profil à partir d'un profil existant. */
function fillProfileFields(p, prof){
  prof = prof || {};
  const s = (id, v)=>{ const el = document.getElementById(p + id); if(el) el.value = (v == null ? '' : v); };
  s('pseudo', prof.pseudo || '');
  profilePhoto[p] = prof.photo || '';
  s('role', prof.role || '');
  s('roleOther', prof.roleOther || '');
  s('age', prof.age != null ? prof.age : '');
  s('sexe', prof.sexe || '');
  s('practice', prof.practice || '');
  s('favClub', prof.favClub || '');
  const socials = prof.socials || {};
  for(const cle of SOCIAL_KEYS) s(cle, socials[cle] || '');
  const set = new Set(prof.interests || []);
  document.querySelectorAll(`[data-interests="${p}"] input[type=checkbox]`).forEach(x=>{ x.checked = set.has(x.value); });
  wireProfileFields(p);
}

function displayName(){
  return (currentProfile && (currentProfile.pseudo || currentProfile.name || currentProfile.orgname))
    || (currentUser && (currentUser.displayName || currentUser.email))
    || 'Mon compte';
}
function updateAuthUI(){
  const loggedOut = !currentUser;
  document.getElementById('accountOut').classList.toggle('hidden', !loggedOut);
  document.getElementById('accountLogged').classList.toggle('hidden', loggedOut);
  document.getElementById('navProfile').classList.toggle('hidden', loggedOut);
  document.getElementById('navAdmin').classList.toggle('hidden', loggedOut || !currentIsAdmin);
  const icone = document.getElementById('acctIcon');
  if(currentUser){
    const nom = displayName();
    document.getElementById('accountName').innerHTML =
      `${esc(nom || 'Mon compte')}${currentIsAdmin ? ' <span class="account-badge-admin">Admin</span>' : ''}`;
    const mail = document.getElementById('acctMail');
    if(mail) mail.textContent = currentUser.email || '';
    const initiales = esc((nom || currentUser.email || '?').trim().slice(0, 2).toUpperCase());
    const avatar = document.getElementById('acctAvatar');
    if(avatar) avatar.textContent = initiales.replace(/&[^;]+;/g, '');
    if(icone) icone.innerHTML = `<span class="acct-initiales">${initiales}</span>`;
  }else if(icone){
    icone.innerHTML = ico('user');
  }
  // L'assistant IA d'import est ouvert à tout membre connecté ; c'est le
  // parcours de publication (js/create-wizard.js) qui l'affiche à la demande.
  // La route serveur revérifie la session et applique le quota quotidien.
}

function initAuth(){
  document.getElementById('btnLogin').addEventListener('click', ()=> openAuth('login'));
  document.getElementById('btnSignup').addEventListener('click', ()=> openAuth('signup'));

  const logout = async ()=>{
    if(window.EBOK_AUTH) await window.EBOK_AUTH.signOutUser();
    showPage('home');
  };
  document.getElementById('btnLogout').addEventListener('click', logout);
  document.getElementById('btnLogout2').addEventListener('click', logout);

  updateAuthUI();
}

/* =========================================================
   VOLET DE NAVIGATION (mobile)
   ---------------------------------------------------------
   La barre du haut empilait trois rangées sur mobile et la navigation défilait
   à l'horizontale. Elle se réduit à quatre boutons ; tout le reste vit ici.
   ========================================================= */
let menuOuvert = false;

function ouvrirMenu(){
  const volet = document.getElementById('sideMenu');
  const fond = document.getElementById('menuBackdrop');
  if(!volet) return;
  syncMenu();
  volet.hidden = false;
  fond.hidden = false;
  menuOuvert = true;
  document.getElementById('btnMenu')?.setAttribute('aria-expanded', 'true');
  // Empêche la page de défiler derrière le volet.
  document.body.style.overflow = 'hidden';
  document.getElementById('btnMenuClose')?.focus();
}

function fermerMenu(){
  const volet = document.getElementById('sideMenu');
  const fond = document.getElementById('menuBackdrop');
  if(!volet) return;
  volet.hidden = true;
  fond.hidden = true;
  menuOuvert = false;
  document.getElementById('btnMenu')?.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

/* Aligne le contenu du volet sur l'état de connexion et le thème. */
function syncMenu(){
  const connecte = !!currentUser;
  for(const el of document.querySelectorAll('.menu-auth')){
    el.classList.toggle('hidden', !connecte);
  }
  for(const el of document.querySelectorAll('.menu-admin')){
    el.classList.toggle('hidden', !(connecte && currentIsAdmin));
  }
}

/* ------------------------------------------------------------------ *
 * Pied de page
 * ------------------------------------------------------------------ */

/* Comptes officiels d'EBOK. Laisser vide masque la ligne, et la rubrique
   entière si aucun compte n'est renseigné : un pied de page qui annonce des
   réseaux sans lien donne l'impression d'un site inachevé.
   Pour en ajouter un : colle l'adresse complète du profil. */
const RESEAUX_EBOK = {
  instagram: 'https://www.instagram.com/ebok.fr/',
  linkedin: 'https://www.linkedin.com/in/ebok-l-agenda-du-basket-francais-2bbbab425/',
};

function initFooter(){
  const annee = document.getElementById('footerYear');
  if(annee) annee.textContent = String(new Date().getFullYear());

  initContactFooter();

  const bloc = document.getElementById('footerSocial');
  if(!bloc) return;
  let visibles = 0;
  for(const li of bloc.querySelectorAll('[data-reseau]')){
    const url = RESEAUX_EBOK[li.dataset.reseau];
    if(url){
      li.querySelector('a').href = url;
      visibles++;
    }else{
      li.remove();
    }
  }
  bloc.classList.toggle('hidden', visibles === 0);
}

/* L'adresse de contact n'est jamais écrite dans le HTML : les robots qui
   aspirent les pages pour récolter des e-mails ne la trouvent pas. Elle est
   reconstituée au premier clic, affichée, puis la messagerie s'ouvre. */
function initContactFooter(){
  const lien = document.getElementById('footerContact');
  if(!lien) return;
  lien.addEventListener('click', (e)=>{
    const adresse = `${lien.dataset.u}@${lien.dataset.d}`;
    if(lien.getAttribute('href') === `mailto:${adresse}`) return; // déjà révélée
    e.preventDefault();
    lien.href = `mailto:${adresse}`;
    const texte = lien.querySelector('.footer-contact-text');
    if(texte) texte.textContent = adresse;
    window.location.href = lien.href;
  });
}

function initMenu(){
  const bouton = document.getElementById('btnMenu');
  if(!bouton) return;
  bouton.addEventListener('click', ()=> menuOuvert ? fermerMenu() : ouvrirMenu());
  document.getElementById('btnMenuClose').addEventListener('click', fermerMenu);
  document.getElementById('menuBackdrop').addEventListener('click', fermerMenu);
  document.addEventListener('keydown', e=>{ if(e.key === 'Escape' && menuOuvert) fermerMenu(); });

  // Naviguer referme le volet : sinon il masque la page qu'on vient d'ouvrir.
  for(const lien of document.querySelectorAll('.side-menu-link[data-nav]')){
    lien.addEventListener('click', fermerMenu);
  }

  // Raccourcis vers une section de la page « Mon profil ».
  for(const lien of document.querySelectorAll('[data-menu-section]')){
    lien.addEventListener('click', ()=>{
      const cible = lien.dataset.menuSection;
      fermerMenu();
      showPage('profile');
      // Laisse le temps à la page de se dessiner avant de faire défiler.
      setTimeout(()=>{
        document.getElementById(cible)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    });
  }

}

/* =========================================================
   BIENVENUE — formulaire de profil à la première connexion
   ---------------------------------------------------------
   Le formulaire de profil complet existe, mais il est enfoui dans
   « Mon profil » → Modifier : personne ne l'ouvre spontanément, et les profils
   restent vides. On pose donc les quatre questions qui servent vraiment, une
   fois, au moment où l'utilisateur vient de s'inscrire.

   Passable : « Plus tard » ferme sans rien enregistrer. Un rappel reste alors
   sur la page « Mon profil » jusqu'à ce que ce soit fait. On ne redemande pas
   dans la même session, pour ne pas harceler.

   Dernière carte : proposition d'une alerte e-mail sur la région du membre
   (oui / non), puis un écran de bienvenue.

   La fenêtre se fermait ou repartait à zéro en cours de saisie. Trois gardes :
   - Clerk prévient à chaque rafraîchissement de session : une fenêtre déjà
     ouverte n'est plus réinitialisée ;
   - l'ouverture attend que la fenêtre de Clerk soit partie (redirection qui
     recharge la page juste après l'inscription), et un brouillon en
     sessionStorage permet de reprendre si la page se recharge quand même ;
   - sur téléphone, un double appui sur « Suivant » n'envoie plus le formulaire.
   ========================================================= */
let onboardingVille = null;      // ville choisie dans l'autocomplétion (lat/lng)
let onboardingRefuse = false;    // « Plus tard » cliqué dans cette session
let obRole = '';                 // rôle choisi (pilote l'étape « joueur »)
let obNiveau = '';               // niveau choisi
let obAlerte = '';               // « Oui » / « Non » à l'alerte sur la région
let obEtape = 0;                 // index dans la liste des étapes actives
let obFini = false;              // écran de bienvenue affiché
let obArriveeDerniere = 0;       // horodatage d'arrivée sur la dernière carte
let obOuvertureTimer = null;     // ouverture différée (voir maybeOpenOnboarding)
const OB_BROUILLON = 'ebok_onboarding_v1';

/* Étapes affichées, dans l'ordre. L'étape « joueur » n'existe que pour un
   joueur : la liste est donc recalculée à chaque changement de rôle, et la
   progression suit. */
function obEtapes(){
  let specifique = [];
  if(obRole === 'Joueur') specifique = ['joueur'];
  else if(ROLES_STRUCTURE.includes(obRole)) specifique = ['structure'];
  return ['pseudo', 'role', ...specifique, 'ville', 'interets', 'reseaux', 'alerte'];
}

/* ---- Brouillon ----
   Les réponses sont recopiées dans le sessionStorage à chaque saisie. Si la
   page se recharge (redirection de Clerk juste après l'inscription, retour
   sur l'onglet après être allé copier un lien Instagram…), on reprend là où
   on en était au lieu de tout redemander. */
const OB_CHAMPS = ['ob-pseudo', 'ob-age', 'ob-orgname', 'ob-orgsite', 'ob-ville', 'ob-alerte-region'];
function obSauverBrouillon(){
  if(!currentUser || obFini) return;
  const champs = {};
  for(const id of [...OB_CHAMPS, ...SOCIAL_KEYS.map(k=> 'ob-' + k)]){
    const el = document.getElementById(id);
    if(el) champs[id] = el.value;
  }
  const brouillon = {
    uid: currentUser.uid, at: Date.now(), etape: obEtapes()[obEtape],
    role: obRole, niveau: obNiveau, alerte: obAlerte, ville: onboardingVille, champs,
    interets: [...document.querySelectorAll('#ob-interests input:checked')].map(b=> b.value),
    orgtypes: [...document.querySelectorAll('#ob-orgtypes input:checked')].map(b=> b.value),
  };
  try{ sessionStorage.setItem(OB_BROUILLON, JSON.stringify(brouillon)); }catch(e){}
}
function obLireBrouillon(){
  try{
    const b = JSON.parse(sessionStorage.getItem(OB_BROUILLON) || 'null');
    if(!b || !currentUser || b.uid !== currentUser.uid) return null;
    if(Date.now() - (b.at || 0) > 2 * 3600 * 1000) return null;
    return b;
  }catch(e){ return null; }
}
function obEffacerBrouillon(){
  try{ sessionStorage.removeItem(OB_BROUILLON); }catch(e){}
}

/* Région proposée pour l'alerte : celle de la ville choisie dans la liste,
   sinon celle qu'on retrouve dans la base des villes, sinon celle du profil. */
function obRegionProbable(){
  const saisie = document.getElementById('ob-ville').value.trim();
  if(onboardingVille && onboardingVille.region && onboardingVille.city === saisie) return onboardingVille.region;
  if(saisie){
    const v = searchCitiesLocal(saisie).find(x=> normalizeCity(x.city) === normalizeCity(saisie));
    if(v && v.region) return v.region;
  }
  return (currentProfile && currentProfile.region) || '';
}

/* Prépare la carte « alerte » : liste des régions, région présélectionnée. */
function obPreparerAlerte(){
  const select = document.getElementById('ob-alerte-region');
  const regions = regionsDisponibles();
  const actuelle = select.value;
  const probable = obRegionProbable();
  select.innerHTML = `<option value="">Choisis une région</option>` +
    regions.map(r=> `<option value="${esc(r)}">${esc(r)}</option>`).join('');
  // Un choix déjà fait à la main l'emporte sur la déduction.
  select.value = regions.includes(actuelle) ? actuelle : (regions.includes(probable) ? probable : '');
  const sub = document.getElementById('ob-alerte-sub');
  const r = select.value;
  sub.textContent = r
    ? `Souhaites-tu créer une alerte pour les événements en ${r} ? Tu reçois un e-mail dès qu'un nouvel événement y est publié.`
    : `Souhaites-tu créer une alerte pour les événements de ta région ? Tu reçois un e-mail dès qu'un nouvel événement y est publié.`;
  document.getElementById('ob-alerte-region-wrap').classList.toggle('hidden', obAlerte !== 'Oui');
}

/* Vrai si le profil mérite encore d'être complété. `onboarded` est posé à
   l'enregistrement : il distingue « jamais répondu » de « répondu en laissant
   des champs vides », qu'on ne doit pas relancer indéfiniment. */
function profilIncomplet(){
  const p = currentProfile;
  if(!p) return true;
  if(p.onboarded) return false;
  // Profil déjà nourri autrement (ancien membre) : on ne le dérange pas.
  return !(p.pseudo && p.role);
}

/* Affiche l'étape demandée et met à jour progression et boutons. */
function obAller(i){
  const etapes = obEtapes();
  obEtape = Math.max(0, Math.min(i, etapes.length - 1));
  const courante = etapes[obEtape];
  obFini = false;
  document.getElementById('obFin').classList.add('hidden');
  document.getElementById('obActions').classList.remove('hidden');
  document.querySelector('#onboardingModal .ob-progress').classList.remove('hidden');
  if(courante === 'alerte') obPreparerAlerte();

  for(const el of document.querySelectorAll('#onboardingModal .ob-step')){
    el.hidden = el.dataset.step !== courante;
  }
  document.getElementById('onboardingError').classList.add('hidden');

  // Progression : « Question 2 sur 5 » + barre.
  const total = etapes.length;
  document.getElementById('obProgressTxt').textContent = `Question ${obEtape + 1} sur ${total}`;
  document.getElementById('obProgressFill').style.width = `${((obEtape + 1) / total) * 100}%`;

  // Retour masqué sur la première carte ; « C'est parti » sur la dernière.
  document.getElementById('obBack').classList.toggle('hidden', obEtape === 0);
  const derniere = obEtape === total - 1;
  // La dernière carte est facultative : le bouton doit le dire, pour qu'on ose
  // la traverser sans rien remplir.
  const done = document.getElementById('obDone');
  if(derniere){
    done.textContent = 'Terminer';
    // Sur téléphone, « Suivant » et « Terminer » occupent la même place : un
    // double appui sur « Suivant » validait tout le formulaire et fermait la
    // fenêtre. On ignore donc tout envoi dans l'instant qui suit l'arrivée.
    obArriveeDerniere = Date.now();
  }
  // Sur la carte « rôle », choisir une pastille fait avancer tout seul :
  // un bouton « Suivant » n'y ajoute rien et encombre l'écran au doigt.
  const avanceSeule = courante === 'role';
  document.getElementById('obNext').classList.toggle('hidden', derniere || avanceSeule);
  document.getElementById('obDone').classList.toggle('hidden', !derniere);

  // « Quels événements t'intéressent » n'a pas de sens pour un club : il en
  // organise, il ne les suit pas.
  // Une structure coche les types qu'elle organise (plusieurs, sans limite),
  // rangés dans `orgtypes` comme dans sa fiche organisateur.
  if(courante === 'interets'){
    const structure = ROLES_STRUCTURE.includes(obRole);
    const titre = document.querySelector('.ob-step[data-step="interets"] h3');
    if(titre) titre.textContent = structure ? "Quels événements organises-tu ?" : "Quels événements t'intéressent ?";
    document.getElementById('ob-interets-sub').textContent = structure ? 'Plusieurs choix possibles.' : 'Trois choix maximum.';
    document.getElementById('ob-interests').classList.toggle('hidden', structure);
    document.getElementById('ob-orgtypes').classList.toggle('hidden', !structure);
  }

  // Le curseur va dans le champ de la carte : une saisie de moins au doigt.
  const champ = document.querySelector(`.ob-step[data-step="${courante}"] input[type=text], .ob-step[data-step="${courante}"] input[type=number]`);
  if(champ) setTimeout(()=> champ.focus(), 50);
  obSauverBrouillon();
}

/* Contrôle de l'étape courante. Renvoie un message d'erreur, ou null si tout va
   bien. Seuls le pseudo et le rôle sont exigés : le reste enrichit le profil
   sans être indispensable. */
function obValide(){
  const etape = obEtapes()[obEtape];
  if(etape === 'pseudo' && !document.getElementById('ob-pseudo').value.trim()){
    return "Indique le nom qu'on affichera.";
  }
  if(etape === 'role' && !obRole) return "Choisis ce qui te correspond le mieux.";
  if(etape === 'alerte' && obAlerte === 'Oui' && !document.getElementById('ob-alerte-region').value){
    return "Choisis la région à suivre, ou réponds « Non ».";
  }
  return null;
}

function obSuivant(){
  const erreur = obValide();
  if(erreur){
    const box = document.getElementById('onboardingError');
    box.textContent = erreur;
    box.classList.remove('hidden');
    return;
  }
  obAller(obEtape + 1);
}

function closeOnboarding(){
  const modal = document.getElementById('onboardingModal');
  if(!modal) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}

function openOnboarding(){
  const modal = document.getElementById('onboardingModal');
  if(!modal || !currentUser) return;
  // Déjà ouverte : Clerk prévient de nouveau à chaque rafraîchissement de
  // session ou retour sur l'onglet. Rouvrir remettait tout à la question 1.
  if(modal.classList.contains('open')) return;
  const p = currentProfile || {};

  // Pré-remplissage : le nom vient de Google, autant ne pas le redemander.
  const pseudo = document.getElementById('ob-pseudo');
  if(pseudo && !pseudo.value) pseudo.value = p.pseudo || p.name || currentUser.displayName || '';
  const ville = document.getElementById('ob-ville');
  if(ville && !ville.value) ville.value = p.ville || '';
  const age = document.getElementById('ob-age');
  if(age && !age.value && p.age != null) age.value = p.age;
  for(const [id, cle] of [['ob-orgname','orgname'], ['ob-orgsite','orgsite']]){
    const el = document.getElementById(id);
    if(el && !el.value && p[cle]) el.value = p[cle];
  }
  const socials = p.socials || {};
  for(const cle of SOCIAL_KEYS){
    const el = document.getElementById('ob-' + cle);
    if(el && !el.value && socials[cle]) el.value = socials[cle];
  }
  if(p.role){ obRole = p.role; obMarquePastille('ob-role', p.role); }
  if(p.niveau){ obNiveau = p.niveau; obMarquePastille('ob-niveau', p.niveau); }
  if(Array.isArray(p.interests)){
    for(const box of document.querySelectorAll('#ob-interests input[type=checkbox]')){
      box.checked = p.interests.includes(box.value);
    }
  }
  if(Array.isArray(p.orgtypes)){
    for(const box of document.querySelectorAll('#ob-orgtypes input[type=checkbox]')){
      box.checked = p.orgtypes.includes(box.value);
    }
  }

  // Brouillon d'une ouverture précédente : il l'emporte sur le profil.
  let depart = 0;
  const b = obLireBrouillon();
  if(b){
    for(const [id, v] of Object.entries(b.champs || {})){
      const el = document.getElementById(id);
      if(el && id !== 'ob-alerte-region') el.value = v;
    }
    if(b.role){ obRole = b.role; obMarquePastille('ob-role', b.role); }
    if(b.niveau){ obNiveau = b.niveau; obMarquePastille('ob-niveau', b.niveau); }
    if(b.alerte){ obAlerte = b.alerte; obMarquePastille('ob-alerte', b.alerte); }
    if(b.ville) onboardingVille = b.ville;
    if(Array.isArray(b.interets)){
      for(const box of document.querySelectorAll('#ob-interests input[type=checkbox]')){
        box.checked = b.interets.includes(box.value);
      }
    }
    if(Array.isArray(b.orgtypes)){
      for(const box of document.querySelectorAll('#ob-orgtypes input[type=checkbox]')){
        box.checked = b.orgtypes.includes(box.value);
      }
    }
    const i = obEtapes().indexOf(b.etape);
    if(i > 0) depart = i;
    if(b.champs && b.champs['ob-alerte-region']){
      obPreparerAlerte();
      document.getElementById('ob-alerte-region').value = b.champs['ob-alerte-region'];
    }
  }

  obAller(depart);
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
}

/* Marque la pastille choisie dans un groupe de choix unique. */
function obMarquePastille(groupeId, valeur){
  for(const b of document.querySelectorAll(`#${groupeId} .chip-pick`)){
    b.classList.toggle('selected', b.dataset.value === valeur);
    b.setAttribute('aria-pressed', b.dataset.value === valeur ? 'true' : 'false');
  }
}

/* Construit un groupe de pastilles à choix unique. */
function obGroupePastilles(groupeId, options, onPick){
  const groupe = document.getElementById(groupeId);
  groupe.innerHTML = options.map(o=>
    `<button type="button" class="chip-pick" data-value="${esc(o)}" aria-pressed="false">${esc(o)}</button>`
  ).join('');
  groupe.addEventListener('click', e=>{
    const btn = e.target.closest('.chip-pick');
    if(!btn) return;
    obMarquePastille(groupeId, btn.dataset.value);
    onPick(btn.dataset.value);
  });
}

/* Affiche ou masque le rappel de la page « Mon profil ». */
function renderOnboardingNudge(){
  const nudge = document.getElementById('onboardingNudge');
  if(nudge) nudge.classList.toggle('hidden', !profilIncomplet());
}

/* Ouvre le formulaire si c'est une première connexion. Appelé à chaque
   changement d'état d'authentification. */
function maybeOpenOnboarding(){
  if(!currentUser || onboardingRefuse) return;
  if(!profilIncomplet()) return;
  // Juste après l'inscription, la fenêtre de Clerk est encore là et Clerk
  // recharge la page pour sa redirection : ouverte trop tôt, la nôtre
  // disparaissait en cours de saisie. On attend que Clerk ait fini.
  clearTimeout(obOuvertureTimer);
  let essais = 0;
  const tenter = ()=>{
    if(!currentUser || onboardingRefuse || !profilIncomplet()) return;
    const clerkOuvert = document.querySelector('.cl-modalBackdrop');
    if(clerkOuvert && essais++ < 240){ obOuvertureTimer = setTimeout(tenter, 500); return; }
    openOnboarding();
  };
  obOuvertureTimer = setTimeout(tenter, 900);
}

/* Écran de bienvenue, affiché une fois le profil enregistré. */
function obBienvenue(data, alerte){
  obFini = true;
  for(const el of document.querySelectorAll('#onboardingModal .ob-step')){
    el.hidden = el.dataset.step !== 'bienvenue';
  }
  document.getElementById('onboardingError').classList.add('hidden');
  document.querySelector('#onboardingModal .ob-progress').classList.add('hidden');
  document.getElementById('obActions').classList.add('hidden');
  document.getElementById('obFin').classList.remove('hidden');

  const prenom = data.pseudo || '';
  document.getElementById('ob-bienvenue-titre').textContent =
    prenom ? `Bienvenue sur EBOK, ${prenom} !` : 'Bienvenue sur EBOK !';
  let texte;
  if(ROLES_STRUCTURE.includes(data.role)){
    texte = "Ton profil est prêt. Publie tes événements gratuitement : ils apparaîtront dans l'agenda et sur la carte, avec le nom et les contacts de ta structure.";
  }else if(data.role === 'Joueur'){
    texte = "Ton profil est prêt. Tournois, camps, détections, matchs : retrouve tout le basket français au même endroit et garde tes événements en favoris.";
  }else{
    texte = "Ton profil est prêt. Retrouve tout le basket français au même endroit : tournois, camps, stages, matchs, formations. Ajoute des événements en favoris pour ne rien rater.";
  }
  document.getElementById('ob-bienvenue-texte').textContent = texte;

  const note = document.getElementById('ob-bienvenue-alerte');
  note.classList.toggle('hidden', !alerte);
  note.classList.toggle('is-ko', !!(alerte && !alerte.ok));
  if(alerte){
    note.textContent = alerte.ok
      ? (alerte.deja
          ? `🔔 Tu as déjà une alerte pour ${alerte.region} : elle reste active.`
          : `🔔 Ton alerte ${alerte.region} est active : tu recevras un e-mail à chaque nouvel événement publié.`)
      : `L'alerte n'a pas pu être créée. Tu peux la créer à tout moment depuis « Mes alertes ».`;
  }
  setTimeout(()=> document.getElementById('obFinAgenda').focus(), 50);
}

function initOnboarding(){
  const modal = document.getElementById('onboardingModal');
  if(!modal) return;

  // Pastilles plutôt qu'un menu déroulant : bien plus confortable au pouce.
  // Choisir fait avancer tout seul — un geste de moins par question.
  // Un double appui sur une pastille sautait la carte suivante : un seul
  // passage à la fois, et seulement si on est toujours sur la carte « rôle ».
  let roleTimer = null;
  obGroupePastilles('ob-role', ROLE_OPTIONS, v=>{
    obRole = v;
    clearTimeout(roleTimer);
    roleTimer = setTimeout(()=>{ if(obEtapes()[obEtape] === 'role') obSuivant(); }, 180);   // laisse voir la sélection
  });
  obGroupePastilles('ob-niveau', NIVEAU_OPTIONS, v=>{ obNiveau = v; obSauverBrouillon(); });
  obGroupePastilles('ob-alerte', ['Oui', 'Non'], v=>{
    obAlerte = v;
    document.getElementById('onboardingError').classList.add('hidden');
    obPreparerAlerte();
    obSauverBrouillon();
  });
  document.getElementById('ob-alerte-region').addEventListener('change', ()=>{ obPreparerAlerte(); obSauverBrouillon(); });
  // Chaque saisie est recopiée dans le brouillon.
  document.getElementById('onboardingForm').addEventListener('input', ()=> obSauverBrouillon());
  document.getElementById('onboardingForm').addEventListener('change', ()=> obSauverBrouillon());

  document.getElementById('ob-interests').innerHTML = INTEREST_OPTIONS.map(i=>
    `<label class="chip-check"><input type="checkbox" value="${esc(i)}"><span>${esc(i)}</span></label>`
  ).join('');
  document.getElementById('ob-orgtypes').innerHTML = Object.keys(TYPE_COLORS).map(t=>
    `<label class="chip-check"><input type="checkbox" value="${esc(t)}"><span>${esc(t)}</span></label>`
  ).join('');

  // Limite à MAX_INTERESTS. On réutilise la règle du formulaire de profil
  // plutôt que de la réécrire : elle grise aussi visuellement les chips
  // devenues indisponibles (classe `disabled` sur le label).
  wireProfileFields('ob-');

  // Autocomplétion de ville : même composant que le formulaire de publication,
  // donc mêmes données et mêmes coordonnées.
  ensureCitiesLoaded();
  attachCityAutocomplete('ob-ville', 'ob-ville-ac', pick=>{
    onboardingVille = pick;
    const hint = document.getElementById('ob-ville-hint');
    if(hint){
      hint.textContent = pick.city + (pick.region ? ' · ' + pick.region : '');
      hint.style.color = 'var(--green)';
    }
  });

  document.getElementById('obNext').addEventListener('click', obSuivant);
  document.getElementById('obBack').addEventListener('click', ()=> obAller(obEtape - 1));

  // Entrée valide l'étape au lieu d'envoyer le formulaire incomplet.
  modal.addEventListener('keydown', e=>{
    if(e.key !== 'Enter' || obFini) return;
    if(e.target && e.target.tagName === 'BUTTON') return;   // le bouton fait son travail
    const etapes = obEtapes();
    if(obEtape < etapes.length - 1){ e.preventDefault(); obSuivant(); }
  });

  // « Plus tard » : on garde le brouillon pour la prochaine ouverture depuis
  // « Mon profil ». Une fois le profil enregistré, la croix ferme simplement.
  const plusTard = ()=>{
    if(!obFini){ onboardingRefuse = true; obSauverBrouillon(); }
    closeOnboarding(); renderOnboardingNudge();
  };
  document.getElementById('obFinAgenda').addEventListener('click', ()=>{ closeOnboarding(); showPage('home'); });
  document.getElementById('obFinProfil').addEventListener('click', ()=>{ closeOnboarding(); showPage('profile'); });
  document.getElementById('onboardingSkip').addEventListener('click', plusTard);
  document.getElementById('onboardingLater').addEventListener('click', plusTard);

  const rouvrir = document.getElementById('btnOpenOnboarding');
  if(rouvrir) rouvrir.addEventListener('click', ()=>{ onboardingRefuse = false; openOnboarding(); });

  let envoiEnCours = false;
  document.getElementById('onboardingForm').addEventListener('submit', async e=>{
    e.preventDefault();
    const erreur = document.getElementById('onboardingError');
    // Envoi seulement depuis la dernière carte, pas dans l'instant qui suit
    // l'arrivée (double appui), et jamais deux fois.
    if(obFini || envoiEnCours) return;
    if(obEtape !== obEtapes().length - 1){ obSuivant(); return; }
    if(Date.now() - obArriveeDerniere < 600) return;
    const invalide = obValide();
    if(invalide){ erreur.textContent = invalide; erreur.classList.remove('hidden'); return; }

    const data = {
      pseudo: document.getElementById('ob-pseudo').value.trim(),
      role: obRole,
      ville: document.getElementById('ob-ville').value.trim(),
      interests: [...document.querySelectorAll('#ob-interests input:checked')].map(b=> b.value),
      onboarded: true,
    };
    // Le pseudo sert de nom d'affichage, comme dans la modale d'édition.
    if(data.pseudo) data.name = data.pseudo;
    // Âge et niveau n'ont de sens que pour un joueur : on ne les enregistre
    // que dans ce cas, et on efface d'anciennes valeurs si le rôle a changé.
    if(data.role === 'Joueur'){
      const age = parseInt(document.getElementById('ob-age').value, 10);
      data.age = Number.isFinite(age) ? age : null;
      data.niveau = obNiveau;
    }else{
      data.age = null;
      data.niveau = '';
    }
    // Identité de la structure : elle nourrit le profil diffuseur et pré-remplit
    // le formulaire de publication. Sans elle, les événements se publient sous
    // le nom générique « Organisateur ».
    // On ne l'efface PAS quand le rôle change : contrairement à l'âge, un
    // joueur peut tout à fait organiser par ailleurs.
    // Réseaux sociaux, communs à tous les profils. L'arobase est ajoutée à
    // l'affichage : on ne la stocke pas.
    data.socials = {};
    for(const cle of SOCIAL_KEYS){
      data.socials[cle] = document.getElementById('ob-' + cle).value.trim().replace(/^@/, '');
    }

    // Une seule fiche à la fois dans « Mon profil » (js/fiche-orga.js) :
    // le rôle choisi ici décide laquelle on propose.
    data.espace = data.role === 'Joueur' ? 'joueur'
      : (ROLES_STRUCTURE.includes(data.role) || data.role === 'Coach') ? 'organisateur' : 'autre';

    if(ROLES_STRUCTURE.includes(data.role)){
      data.orgtypes = [...document.querySelectorAll('#ob-orgtypes input:checked')].map(b=> b.value);
      // Les centres d'intérêt (limités à 3) ne concernent pas une structure.
      data.interests = [];
      data.orgname = document.getElementById('ob-orgname').value.trim();
      data.orgsite = document.getElementById('ob-orgsite').value.trim();
      // La ville déjà demandée sert aussi de ville de la structure : autant ne
      // pas poser deux fois la même question.
      if(data.ville) data.orgcity = data.ville;
      // Pour une structure, ces deux réseaux servent aussi de contact sur les
      // fiches événement : on les recopie là où le formulaire de publication
      // les attend, plutôt que de les redemander.
      data.orginsta = data.socials.instagram;
      data.orglinkedin = data.socials.linkedin;
    }
    // Coordonnées de la ville : elles préparent le filtre « autour de moi ».
    if(onboardingVille && onboardingVille.city === data.ville){
      data.villeLat = onboardingVille.lat;
      data.villeLng = onboardingVille.lng;
      data.region = onboardingVille.region || '';
    }

    const bouton = document.getElementById('obDone');
    envoiEnCours = true; bouton.disabled = true; bouton.textContent = 'Enregistrement…';
    if(window.EBOK_DATA && window.EBOK_DATA.updateUserProfile){
      try{
        await window.EBOK_DATA.updateUserProfile(currentUser.uid, data);
      }catch(err){
        erreur.textContent = "Enregistrement impossible. Réessaie dans un instant.";
        erreur.classList.remove('hidden');
        envoiEnCours = false; bouton.disabled = false; bouton.textContent = 'Terminer';
        return;
      }
    }

    currentProfile = Object.assign({}, currentProfile, data);
    obEffacerBrouillon();

    // Alerte sur la région, si demandée. Un échec ne bloque pas l'inscription :
    // le profil est déjà enregistré, on le signale sur l'écran de bienvenue.
    let alerte = null;
    const region = document.getElementById('ob-alerte-region').value;
    if(obAlerte === 'Oui' && region){
      const criteres = { regions: [region], types: [], ages: [], du: '', au: '' };
      alerte = { region, ok: true, deja: mesAlertes.some(a=> memesCriteres(a.criteres || {}, criteres)) };
      if(!alerte.deja){
        try{
          const creee = await window.EBOK_DATA.createAlert({ nom: `Événements en ${region}`, criteres });
          if(creee) mesAlertes.unshift(creee);
          renderAlertes();
        }catch(err){ alerte.ok = false; }
      }
    }

    envoiEnCours = false; bouton.disabled = false; bouton.textContent = 'Terminer';
    obBienvenue(data, alerte);
    updateAuthUI();
    renderOnboardingNudge();
    if(document.getElementById('page-profile').classList.contains('active')) renderProfile();
  });
}

/* =========================================================
   MES ALERTES
   ---------------------------------------------------------
   Le membre décrit ce qui l'intéresse ; le serveur lui écrit quand un
   événement VALIDÉ correspond. Un critère laissé vide ne filtre pas : une
   alerte sans région couvre toute la France.
   ========================================================= */
let mesAlertes = [];
let mesReperes = [];               // événements repérés : {eventId, alertId, vu, at}
let alerteEnCours = null;          // id de l'alerte modifiée, null si création

/* Régions proposées : celles de la base de villes, pour que les valeurs
   coïncident exactement avec celles enregistrées sur les événements. */
function regionsDisponibles(){
  const r = window.CITIES_FR_REGIONS;
  if(r) return [...new Set(Object.values(r))].sort((a,b)=> a.localeCompare(b,'fr'));
  // Repli si la base de villes n'est pas encore chargée : les régions déjà
  // présentes sur les événements affichés.
  return [...new Set(events.map(e=> e.region).filter(Boolean))].sort();
}

async function chargerAlertes(){
  mesAlertes = []; mesReperes = [];
  if(currentUser && window.EBOK_DATA && window.EBOK_DATA.getAlertsEtReperes){
    try{
      const r = await window.EBOK_DATA.getAlertsEtReperes();
      mesAlertes = r.alerts; mesReperes = r.notifications;
    }catch(e){ /* alertes indisponibles : la page l'affichera vide */ }
  }
  majPastilleAlertes();
}

/* Pastille du menu : nombre d'événements repérés pas encore vus. Deux alertes
   peuvent repérer le même événement : il ne compte qu'une fois. */
function majPastilleAlertes(){
  const n = new Set(mesReperes.filter(r=> !r.vu).map(r=> r.eventId)).size;
  for(const el of document.querySelectorAll('[data-alert-badge]')){
    el.classList.toggle('hidden', n === 0);
    el.textContent = el.dataset.alertBadge === 'dot' ? '' : (n > 9 ? '9+' : String(n));
  }
}

/* Page « Mes alertes » : la liste, puis les événements repérés. Les ouvrir
   suffit à les considérer comme vus — la pastille s'éteint, les étiquettes
   « Nouveau » restent le temps de cette visite. */
async function ouvrirPageAlertes(){
  renderAlertes();
  await renderReperes();
  if(mesReperes.some(r=> !r.vu) && window.EBOK_DATA && window.EBOK_DATA.markAlertsSeen){
    try{
      await window.EBOK_DATA.markAlertsSeen();
      mesReperes.forEach(r=>{ r.vu = true; });
      majPastilleAlertes();
    }catch(e){ /* on retentera à la prochaine visite */ }
  }
}

async function renderReperes(){
  const section = document.getElementById('section-reperes');
  const grid = document.getElementById('reperesGrid');
  if(!section || !grid) return;
  // Un événement repéré par plusieurs alertes n'apparaît qu'une fois ; il est
  // « nouveau » si au moins l'une d'elles ne l'a pas encore montré.
  const parEvent = new Map();
  for(const r of mesReperes){
    const deja = parEvent.get(r.eventId);
    if(deja) deja.nouveau = deja.nouveau || !r.vu;
    else parEvent.set(r.eventId, { nouveau: !r.vu });
  }
  const cartes = [];
  for(const [id, info] of parEvent){
    let ev = events.find(e=> e.id === id);
    if(!ev && window.EBOK_DATA && window.EBOK_DATA.getEvent){
      try{ ev = await window.EBOK_DATA.getEvent(id); }catch(e){ ev = null; }
    }
    if(ev && !isPast(ev)) cartes.push({ ev, nouveau: info.nouveau });
  }
  section.classList.toggle('hidden', !currentUser || !mesAlertes.length);
  if(!cartes.length){
    grid.innerHTML = `<div class="empty-state"><h4>Rien pour l'instant</h4>
      <p>Dès qu'un événement correspondant à tes alertes est publié, il apparaît ici.</p></div>`;
    return;
  }
  grid.innerHTML = cartes.map(c=> eventCardHtml(c.ev)).join('');
  [...grid.querySelectorAll('.event-card')].forEach((card, i)=>{
    if(cartes[i].nouveau){
      card.classList.add('is-new');
      card.querySelector('.card-media')?.insertAdjacentHTML('beforeend', '<span class="new-flag">Nouveau</span>');
    }
    card.addEventListener('click', ()=> openEvent(card.dataset.id));
  });
}

function renderAlertes(){
  const box = document.getElementById('alertsList');
  if(!box) return;
  if(!currentUser){
    box.innerHTML = `<div class="empty-state"><h4>Ne rate plus aucun événement</h4>
      <p>Connecte-toi pour créer une alerte : une région, un type d'événement, et on te prévient.</p>
      <button class="btn btn-primary" data-auth="login">Se connecter</button></div>`;
    return;
  }
  if(!mesAlertes.length){
    box.innerHTML = `<div class="empty-state"><h4>Aucune alerte</h4>
      <p>Crée ta première alerte pour être prévenu des événements qui te correspondent.</p></div>`;
    return;
  }
  box.innerHTML = mesAlertes.map(a=> `
    <div class="alert-card ${a.actif ? '' : 'inactive'}">
      <div class="alert-main">
        <strong>${esc(a.nom)}</strong>
        <span class="alert-criteres">${esc(resumeCriteres(a.criteres))}</span>
      </div>
      <div class="alert-actions">
        <button class="btn btn-ghost" data-alert-toggle="${esc(a.id)}">${a.actif ? 'Suspendre' : 'Réactiver'}</button>
        <button class="btn btn-ghost" data-alert-edit="${esc(a.id)}">Modifier</button>
        <button class="btn btn-ghost alert-del" data-alert-del="${esc(a.id)}" aria-label="Supprimer">${ico('trash')}</button>
      </div>
    </div>`).join('');
}

/* AAAA-MM-JJ → JJ/MM/AAAA. Un format ISO se lit mal en français. */
function dateAlerteFr(v){
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v || ''));
  return m ? `${m[3]}/${m[2]}/${m[1]}` : String(v || '');
}

/* Même formulation que côté serveur (lib/alertes.js) : le membre doit lire la
   même chose dans l'interface et dans l'e-mail qu'il reçoit. */
function resumeCriteres(c){
  c = c || {};
  const bouts = [];
  bouts.push(c.ville && c.ville.nom ? `à ${c.ville.rayon || 30} km de ${c.ville.nom}` : c.regions && c.regions.length ? c.regions.join(', ') : 'toute la France');
  bouts.push(c.types && c.types.length ? c.types.join(', ') : 'tous les types');
  if(c.ages && c.ages.length) bouts.push(c.ages.join(', '));
  if(c.du && c.au) bouts.push(`du ${dateAlerteFr(c.du)} au ${dateAlerteFr(c.au)}`);
  else if(c.du) bouts.push(`à partir du ${dateAlerteFr(c.du)}`);
  else if(c.au) bouts.push(`jusqu'au ${dateAlerteFr(c.au)}`);
  return bouts.join(' · ');
}

let alerteVille = null;   // { nom, lat, lng } : centre du rayon de l'alerte en cours d'édition
function majRayonAlerte(){
  const r = document.getElementById('al-rayon');
  document.getElementById('al-rayon-wrap').classList.toggle('hidden', !alerteVille);
  document.getElementById('al-rayon-val').textContent = r.value + ' km';
  r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%');
  // Avec une ville, les régions ne comptent plus : on les grise.
  const drop = document.getElementById('al-regions-drop');
  if(drop){ drop.classList.toggle('is-off', !!alerteVille); if(alerteVille) drop.removeAttribute('open'); }
}

function closeAlertModal(){
  const m = document.getElementById('alertModal');
  m.classList.remove('open');
  m.setAttribute('aria-hidden', 'true');
}

/* Menus déroulants des critères d'alerte.
   Une liste de pastilles occupait presque tout l'écran sur mobile : on garde
   les mêmes cases à cocher (le formulaire lit toujours `#id input:checked`)
   mais repliées dans un <details>, dont le résumé rappelle la sélection. */
function resumeMenuAlerte(id, vide, pluriel){
  const panneau = document.getElementById(id);
  const cible = document.getElementById(id + '-resume');
  if(!panneau || !cible) return;
  const choisis = [...panneau.querySelectorAll('input:checked')].map(x=> x.value);
  // Au-delà de deux, énumérer devient illisible : on compte.
  cible.textContent = choisis.length === 0 ? vide
    : choisis.length <= 2 ? choisis.join(', ')
    : `${choisis.length} ${pluriel} sélectionnés`;
  document.getElementById(id + '-drop')?.classList.toggle('has-pick', choisis.length > 0);
}

function remplirMenuAlerte(id, valeurs, choisies, vide, pluriel){
  const panneau = document.getElementById(id);
  if(!panneau) return;
  panneau.innerHTML = valeurs.map(v=>
    `<label class="pick-item"><input type="checkbox" value="${esc(v)}"${(choisies||[]).includes(v) ? ' checked' : ''}><span>${esc(v)}</span></label>`
  ).join('');
  // Le menu est reconstruit à chaque ouverture : on rebranche ici plutôt que
  // de déléguer, et on referme le <details> resté ouvert de la fois d'avant.
  panneau.onchange = ()=> resumeMenuAlerte(id, vide, pluriel);
  document.getElementById(id + '-drop')?.removeAttribute('open');
  resumeMenuAlerte(id, vide, pluriel);
}

/* `depart` : critères proposés pour une nouvelle alerte (ceux de la recherche
   en cours), que le membre peut encore corriger avant d'enregistrer. */
function openAlertModal(id, depart){
  const m = document.getElementById('alertModal');
  if(!m || !currentUser) return;
  alerteEnCours = id || null;
  const a = id ? mesAlertes.find(x=> x.id === id) : null;
  const c = (a && a.criteres) || depart || {};

  document.getElementById('alertTitle').textContent = a ? "Modifier l'alerte" : 'Nouvelle alerte';
  document.getElementById('al-nom').value = a ? (a.nom || '') : '';
  document.getElementById('al-du').value = c.du || '';
  document.getElementById('al-au').value = c.au || '';

  remplirMenuAlerte('al-regions', regionsDisponibles(), c.regions, 'Toute la France', 'régions');
  alerteVille = c.ville && c.ville.nom ? { nom: c.ville.nom, lat: c.ville.lat, lng: c.ville.lng } : null;
  document.getElementById('al-ville').value = alerteVille ? alerteVille.nom : '';
  document.getElementById('al-rayon').value = (c.ville && c.ville.rayon) || 30;
  majRayonAlerte();
  remplirMenuAlerte('al-types', Object.keys(TYPE_COLORS), c.types, 'Tous les types', 'types');
  remplirMenuAlerte('al-ages', AGES_ALERTE, c.ages, 'Tous les âges', 'âges');

  document.getElementById('alertError').classList.add('hidden');
  m.classList.add('open');
  m.setAttribute('aria-hidden', 'false');
}

function initAlertes(){
  const m = document.getElementById('alertModal');
  if(!m) return;
  document.getElementById('btnNewAlert').addEventListener('click', ()=>{
    if(!currentUser && window.EBOK_AUTH){ openAuth('login'); return; }
    openAlertModal(null);
  });
  // Raccourcis « Créer une alerte » de l'accueil et de la recherche : ils
  // reprennent la région ou le type déjà choisis.
  for(const b of document.querySelectorAll('[data-new-alert]')){
    b.addEventListener('click', ()=>{
      if(!currentUser && window.EBOK_AUTH){ openAuth('login'); return; }
      const dispo = regionsDisponibles();
      const depart = { regions: [], types: [] };
      if(b.dataset.newAlert === 'home'){
        if(dispo.includes(selectedRegion)) depart.regions = [selectedRegion];
      }else{
        Object.assign(depart, criteresRecherche());
      }
      showPage('alertes');
      openAlertModal(null, depart);
    });
  }
  // Ville + rayon : la même autocomplétion que la recherche avancée.
  attachCityAutocomplete('al-ville', 'al-ville-ac', pick=>{ alerteVille = { nom: pick.city, lat: pick.lat, lng: pick.lng }; majRayonAlerte(); });
  const champVille = document.getElementById('al-ville');
  champVille.addEventListener('input', ()=>{ if(alerteVille && normalizeCity(champVille.value) !== normalizeCity(alerteVille.nom)){ alerteVille = null; majRayonAlerte(); } });
  champVille.addEventListener('change', async ()=>{
    if(alerteVille || normalizeCity(champVille.value).length < 2) return;
    await ensureCitiesLoaded();
    const v = searchCitiesLocal(champVille.value).find(x=> normalizeCity(x.city) === normalizeCity(champVille.value));
    if(v){ alerteVille = { nom: v.city, lat: v.lat, lng: v.lng }; majRayonAlerte(); }
  });
  document.getElementById('al-rayon').addEventListener('input', majRayonAlerte);
  document.getElementById('alertClose').addEventListener('click', closeAlertModal);
  document.getElementById('alertCancel').addEventListener('click', closeAlertModal);
  bindBackdropClose(m, closeAlertModal);

  // Actions des cartes, par délégation : la liste est redessinée à chaque
  // changement, rebrancher les écouteurs à chaque fois serait fragile.
  document.getElementById('alertsList').addEventListener('click', async e=>{
    const btn = e.target.closest('[data-alert-edit],[data-alert-del],[data-alert-toggle]');
    if(!btn) return;
    if(btn.dataset.alertEdit) return openAlertModal(btn.dataset.alertEdit);
    if(btn.dataset.alertToggle){
      const a = mesAlertes.find(x=> x.id === btn.dataset.alertToggle);
      if(a && window.EBOK_DATA.updateAlert){
        // On adopte l'alerte telle que le serveur la renvoie, plutôt que de
        // basculer l'état à l'aveugle : si l'écriture n'a pas abouti, l'affichage
        // ne doit pas prétendre le contraire.
        const maj = await window.EBOK_DATA.updateAlert(a.id, { actif: !a.actif });
        Object.assign(a, maj || { actif: !a.actif });
        renderAlertes();
      }
      return;
    }
    if(btn.dataset.alertDel){
      if(!confirm('Supprimer cette alerte ?')) return;
      if(window.EBOK_DATA.deleteAlert) await window.EBOK_DATA.deleteAlert(btn.dataset.alertDel);
      mesAlertes = mesAlertes.filter(x=> x.id !== btn.dataset.alertDel);
      mesReperes = mesReperes.filter(r=> r.alertId !== btn.dataset.alertDel);
      renderAlertes();
      renderReperes();
    }
  });

  document.getElementById('alertForm').addEventListener('submit', async e=>{
    e.preventDefault();
    const erreur = document.getElementById('alertError');
    const coches = id => [...document.querySelectorAll(`#${id} input:checked`)].map(x=> x.value);
    const du = document.getElementById('al-du').value;
    const au = document.getElementById('al-au').value;
    if(du && au && du > au){
      erreur.textContent = "La date de fin précède la date de début.";
      erreur.classList.remove('hidden');
      return;
    }
    const donnees = {
      nom: document.getElementById('al-nom').value.trim(),
      criteres: { regions: alerteVille ? [] : coches('al-regions'), types: coches('al-types'), ages: coches('al-ages'), du, au,
        ...(alerteVille ? { ville: { ...alerteVille, rayon: Number(document.getElementById('al-rayon').value) } } : {}) },
    };
    try{
      if(alerteEnCours){
        const maj = await window.EBOK_DATA.updateAlert(alerteEnCours, donnees);
        const i = mesAlertes.findIndex(x=> x.id === alerteEnCours);
        if(i >= 0 && maj) mesAlertes[i] = maj;
      }else{
        const creee = await window.EBOK_DATA.createAlert(donnees);
        if(creee) mesAlertes.unshift(creee);
      }
    }catch(err){
      erreur.textContent = err && err.code === 'trop_d_alertes'
        ? "Tu as atteint la limite de 10 alertes. Supprimes-en une pour en créer une nouvelle."
        : "Enregistrement impossible. Réessaie dans un instant.";
      erreur.classList.remove('hidden');
      return;
    }
    closeAlertModal();
    renderAlertes();
    renderReperes();
  });
}

/* ---- Page "Mon profil" (favoris + événements publiés + admin) ---- */
async function renderProfile(){
  if(!currentUser) return;
  // En-tête
  const name = displayName();
  document.getElementById('profileName').innerHTML =
    `${esc(name)}${currentIsAdmin ? '<span class="account-badge-admin">Admin</span>' : ''}`;
  document.getElementById('profileEmail').textContent = currentUser.email || '';
  const initials = (name || '?').trim().slice(0,2).toUpperCase();
  const avatarEl = document.getElementById('profileAvatar');
  if(currentProfile && safeImg(currentProfile.photo)){
    // Sans les guillemets ni encodeURI, une parenthèse dans l'URL referme le
    // url(...) et laisse écrire la suite de la déclaration CSS.
    avatarEl.style.backgroundImage = `url("${encodeURI(safeImg(currentProfile.photo))}")`;
    avatarEl.classList.add('has-photo');
    avatarEl.textContent = '';
  }else{
    avatarEl.style.backgroundImage = '';
    avatarEl.classList.remove('has-photo');
    avatarEl.textContent = initials;
  }

  renderProfileAbout();
  if(typeof renderFicheJoueur === 'function') renderFicheJoueur();
  if(typeof renderFicheOrga === 'function') renderFicheOrga();
  renderMyEvents();
  // L'administration a sa propre page : le profil n'en garde que le lien.
  document.getElementById('adminLink').classList.toggle('hidden', !currentIsAdmin);
}

/* Récapitulatif du profil membre ("À propos de moi"). */
function renderProfileAbout(){
  const box = document.getElementById('profileAbout');
  if(!box) return;
  const p = currentProfile || {};
  const roleLabel = p.role === 'Autre' ? (p.roleOther || 'Autre') : p.role;
  const rows = [
    p.pseudo ? ['Pseudo', p.pseudo] : null,
    roleLabel ? ['Profil', roleLabel] : null,
    (p.age != null && p.age !== '') ? ['Âge', p.age + ' ans'] : null,
    p.sexe ? ['Sexe', p.sexe] : null,
    p.niveau ? ['Niveau', p.niveau] : null,
    p.ville ? ['Ville', p.ville] : null,
    p.practice ? ['Niveau / club', p.practice] : null,
    p.favClub ? ['Club préféré', p.favClub] : null,
    (Array.isArray(p.interests) && p.interests.length) ? ['Événements préférés', p.interests.join(', ')] : null,
    ...SOCIAL_LABELS.map(([cle, label])=>{
      const v = p.socials && p.socials[cle];
      return v ? [label, v] : null;
    }),
  ].filter(Boolean);
  if(!rows.length){
    box.innerHTML = `<p class="about-empty">Complète ton profil pour qu'EBOK te propose les événements qui te ressemblent.</p>`;
    return;
  }
  box.innerHTML = rows.map(([k, v])=>
    `<div class="about-item"><span class="about-k">${esc(k)}</span><span class="about-v">${esc(v)}</span></div>`).join('');
}

/* ---- Modale d'édition du profil membre ---- */
function closeProfileEdit(){
  const modal = document.getElementById('profileEditModal');
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}
function openProfileEdit(){
  if(!currentUser) return;
  const p = currentProfile || {};
  fillProfileFields('pe-', p);
  document.getElementById('profileEditError').classList.add('hidden');
  const modal = document.getElementById('profileEditModal');
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
}
function initProfileEdit(){
  const modal = document.getElementById('profileEditModal');
  if(!modal) return;
  document.getElementById('pe-profile').innerHTML = profileFieldsHtml('pe-');
  wireProfileFields('pe-');
  document.getElementById('profileEditClose').addEventListener('click', closeProfileEdit);
  document.getElementById('profileEditCancel').addEventListener('click', closeProfileEdit);
  bindBackdropClose(modal, closeProfileEdit);
  const btn = document.getElementById('btnEditProfile');
  if(btn) btn.addEventListener('click', openProfileEdit);

  document.getElementById('profileEditForm').addEventListener('submit', async e=>{
    e.preventDefault();
    // Le pseudo sert désormais de nom d'affichage (plus de champ « Nom » séparé).
    const data = readProfileFields('pe-');
    if(data.pseudo) data.name = data.pseudo;
    if(currentUser && window.EBOK_DATA && window.EBOK_DATA.updateUserProfile){
      try{ await window.EBOK_DATA.updateUserProfile(currentUser.uid, data); }
      catch(err){
        const box = document.getElementById('profileEditError');
        box.textContent = "Enregistrement impossible. Réessaie."; box.classList.remove('hidden');
        return;
      }
    }
    currentProfile = Object.assign({}, currentProfile, data);
    closeProfileEdit();
    updateAuthUI();
    renderProfile();
  });
}

/* Événements publiés par l'utilisateur. */
let mineList = [];                // événements du membre (pour la fenêtre d'édition)
async function renderMyEvents(){
  const grid = document.getElementById('mineGrid');
  await fillEventsGrid(grid,
    async ()=>{ mineList = await window.EBOK_DATA.getEventsByUser(currentUser.uid); return mineList; },
    "Aucun événement publié pour l'instant. Clique sur « Publier un événement » pour commencer.");
}

/* ---- Administration : tableau de gestion des événements ---- */
let adminList = [];               // dernière liste chargée (pour l'édition)

// Échappe le texte inséré dans le HTML du tableau (titres, villes…).
function esc(s){
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/* Échapper ne suffit pas dans un href : "javascript:..." reste exécutable une
   fois entre guillemets. On n'autorise donc que les protocoles attendus, plus
   les liens internes. Toute autre valeur devient un lien mort. */
function safeUrl(u){
  const s = String(u == null ? '' : u).trim();
  if(!s) return '';
  if(/^(https?:|mailto:|tel:)/i.test(s)) return s;
  if(/^[/#?]/.test(s)) return s;          // relatif au site
  return '';
}

/* Même principe pour une image. Les affiches d'avant la migration vers Blob
   sont encore stockées en data-URI : on les garde, mais bornées aux images. */
function safeImg(u){
  const s = String(u == null ? '' : u).trim();
  if(!s) return '';
  if(/^data:image\/(png|jpe?g|gif|webp|avif);base64,[a-z0-9+/=\s]*$/i.test(s)) return s;
  if(/^https?:\/\//i.test(s)) return s;
  if(/^\//.test(s)) return s;
  return '';
}

/* Une couleur de type inconnu (le serveur n'impose pas la liste) finirait
   telle quelle dans un attribut style. */
function typeColor(type){
  return (typeof TYPE_COLORS !== 'undefined' && TYPE_COLORS[type]) || 'var(--chalk-dim)';
}

/* Couleur libre (galerie) : seule une valeur hexadécimale est reprise dans un
   attribut style, le reste retombe sur le fond par défaut. */
function safeColor(c){
  const s = String(c == null ? '' : c).trim();
  return /^#[0-9a-f]{3,8}$/i.test(s) ? s : 'var(--asphalt-3)';
}

/* Tous les événements (section admin) — rendu sous forme de tableau. */
async function renderAdminEvents(){
  const attente = document.getElementById('adminPending');
  const wrap = document.getElementById('adminGrid');
  if(!wrap && !attente) return;
  const message = html=>{ if(wrap) wrap.innerHTML = html; if(attente) attente.innerHTML = html; };
  if(!window.EBOK_DATA){
    message(`<div class="empty-state"><p>Disponible une fois la base connectée.</p></div>`);
    return;
  }
  message(`<div class="empty-state"><p>Chargement…</p></div>`);
  let list;
  try{ list = await window.EBOK_DATA.getAllEventsForAdmin(); }
  catch(err){ message(`<div class="empty-state"><h4>Erreur</h4><p>Impossible de charger les événements.</p></div>`); return; }
  await Promise.all([loadAdminUsers(), chargerOrganisateursConnus()]);   // noms des organisateurs, adresses déjà rattachées
  list.sort((a,b)=> (b.createdAt || 0) - (a.createdAt || 0));
  adminList = list;
  afficherAdminEvenements();
  if(typeof compterEvenementsAdmin === 'function' && typeof majTableauAdmin === 'function') majTableauAdmin(compterEvenementsAdmin(list));
}

/* Un événement demande l'attention de l'admin : en attente de validation, ou
   modifié par son organisateur depuis la dernière relecture. */
function adminATraiter(ev){ return ev.status !== 'approved' || !!ev.aRelire; }

/* « À prévenir » : fiche avec un e-mail de contact, sans organisateur (aucun
   compte, ou le compte de l'admin), jamais prévenue ni récupérée. Le serveur
   revérifie tout à l'envoi (désinscrits, quota du jour…). */
function aPrevenir(ev){
  const mail = String((ev.org && ev.org.email) || '').trim();
  const sansOrga = !ev.userId || (currentUser && ev.userId === currentUser.uid);
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail) && sansOrga && !ev.prevenu && !ev.recupere && !organisateurConnu(mail);
}
/* Adresses déjà rattachées à un compte d'organisateur (chargées par le
   serveur à l'ouverture de l'administration) : plus jamais de premier message. */
let emailsConnus = new Set();
function organisateurConnu(mail){ return emailsConnus.has(String(mail || '').trim().toLowerCase()); }
async function chargerOrganisateursConnus(){
  if(!window.EBOK_DATA || !window.EBOK_DATA.organisateursConnus) return;
  try{ emailsConnus = new Set(((await window.EBOK_DATA.organisateursConnus()).emails || []).map(e=> String(e).toLowerCase())); }
  catch(e){ /* on garde la dernière liste connue */ }
}
let adminModePrevenir = false;

let adminFiltre = '';
function adminFiltrer(texte){
  adminFiltre = String(texte || '').trim().toLowerCase();
  afficherAdminEvenements();
}
function afficherAdminEvenements(){
  const attente = document.getElementById('adminPending');
  if(attente){
    const aTraiter = adminList.filter(adminATraiter);
    attente.innerHTML = aTraiter.length
      ? adminTableHtml(aTraiter)
      : `<div class="empty-state"><p>Rien à vérifier pour le moment.</p></div>`;
    lierListeAdmin(attente);
  }
  const wrap = document.getElementById('adminGrid');
  if(wrap){
    const q = adminFiltre;
    let liste = q
      ? adminList.filter(ev=> [ev.title, ev.city, ev.type, ev.org && ev.org.name].join(' ').toLowerCase().includes(q))
      : adminList;
    const nPrevenir = adminList.filter(aPrevenir).length;
    const n = document.getElementById('adminAPrevenirN');
    if(n) n.textContent = `(${nPrevenir})`;
    if(adminModePrevenir) liste = liste.filter(aPrevenir);
    const compte = document.getElementById('adminCount');
    if(compte) compte.textContent = `${liste.length} événement${liste.length > 1 ? 's' : ''}${q ? (liste.length > 1 ? ' trouvés' : ' trouvé') : ''}`;
    wrap.innerHTML = liste.length
      ? adminTableHtml(liste)
      : `<div class="empty-state"><p>${adminList.length ? 'Aucun événement ne correspond.' : 'Aucun événement dans la base.'}</p></div>`;
    lierListeAdmin(wrap);
  }
}
function lierListeAdmin(wrap){
  wrap.querySelectorAll('[data-open]').forEach(b=> b.addEventListener('click', ()=> openEvent(b.dataset.open)));
  wrap.querySelectorAll('[data-edit]').forEach(b=> b.addEventListener('click', ()=> openEditModal(b.dataset.edit)));
  wrap.querySelectorAll('[data-del]').forEach(b=> b.addEventListener('click', ()=> handleDelete(b.dataset.del)));
  wrap.querySelectorAll('[data-approve]').forEach(b=> b.addEventListener('click', ()=> handleApprove(b.dataset.approve)));
  wrap.querySelectorAll('[data-relu]').forEach(b=> b.addEventListener('click', ()=> handleRelu(b.dataset.relu)));
  wrap.querySelectorAll('[data-feature]').forEach(b=> b.addEventListener('click', ()=> handleToggleFeatured(b.dataset.feature)));
  wrap.querySelectorAll('[data-affil]').forEach(b=> b.addEventListener('click', ()=> { if(typeof ouvrirAffiliation === 'function') ouvrirAffiliation(b.dataset.affil, b); }));
}

/* ---- Membres inscrits (chargés une fois pour l'espace admin) ---- */
let adminUsers = [];
let adminUsersByUid = {};
async function loadAdminUsers(){
  if(!window.EBOK_DATA || !window.EBOK_DATA.getAllUsers) return adminUsers;
  try{
    adminUsers = await window.EBOK_DATA.getAllUsers();
    adminUsersByUid = {};
    adminUsers.forEach(u=> { adminUsersByUid[u.uid] = u; });
  }catch(e){ /* on garde la dernière liste connue */ }
  return adminUsers;
}
/* À qui appartient la fiche : un organisateur affilié, l'admin lui-même, ou
   personne (événement sans compte). */
function creatorLabel(ev){
  if(!ev.userId) return `<span class="muted">Sans compte</span>`;
  if(currentUser && ev.userId === currentUser.uid) return `<span class="muted">Géré par toi</span>`;
  const u = adminUsersByUid[ev.userId];
  const name = (u && (u.pseudo || u.name || u.email)) || (ev.org && ev.org.name) || 'Membre';
  return `Organisateur&nbsp;: <b>${esc(name)}</b>`;
}

function adminTableHtml(list){
  return `<div class="admin-list">${list.map(adminRowHtml).join('')}</div>`;
}

function adminRowHtml(ev){
  const pending = ev.status !== 'approved';
  const relire = !!ev.aRelire;
  const feat = !!ev.featured;
  const meta = [ev.type, ev.city, fmtDateRange(ev.dateStart, ev.dateEnd)].filter(Boolean).join(' · ');
  const metaFull = meta ? `${esc(meta)} · ${creatorLabel(ev)}` : creatorLabel(ev);
  const classes = (pending || relire) ? ' is-pending' : '';
  const coche = adminModePrevenir && aPrevenir(ev)
    ? `<input type="checkbox" class="prevenir-coche" data-prevenir="${esc(ev.id)}" aria-label="Sélectionner ${esc(ev.title)}">` : '';
  const jour = d=> new Date(d).toLocaleDateString('fr-FR', { day:'numeric', month:'short' });
  const suivi = ev.recupere && ev.recupere.le
    ? `<div class="admin-item-det is-ok">${ico('check')}Récupérée par son organisateur le ${esc(jour(ev.recupere.le))}</div>`
    : ev.prevenu && ev.prevenu.le
      ? `<div class="admin-item-det">${ico('mail')}Organisateur prévenu le ${esc(jour(ev.prevenu.le))}${ev.prevenu.n > 1 ? ` (${ev.prevenu.n} fois)` : ''}</div>`
      : '';
  return `<div class="admin-item${classes}${coche ? ' has-coche' : ''}">
    ${coche}
    <button class="star-toggle ${feat ? 'on' : ''}" data-feature="${esc(ev.id)}" aria-pressed="${feat}" title="${feat ? 'Retirer de la une' : 'Mettre à la une'}">${ico('star')}</button>
    <div class="admin-item-body">
      <div class="admin-item-title admin-title-link" data-open="${esc(ev.id)}">
        <span class="status-dot ${pending ? 'status-pending' : 'status-approved'}">${pending ? 'En attente' : 'En ligne'}</span>
        ${relire ? `<span class="status-dot status-review">À relire</span>` : ''}
        <b>${esc(ev.title)}</b>
      </div>
      <div class="admin-item-meta">${metaFull}</div>
      ${relire ? `<div class="admin-item-det">${ico('edit')}Modifié par l'organisateur : vérifie les changements.</div>` : ''}
      ${suivi}
      ${ev.detection && ev.detection.auto ? `<div class="admin-item-det">Détecté${ev.detection.sourceNom ? ' sur ' + esc(ev.detection.sourceNom) : ''} · <a href="${esc(safeUrl(ev.detection.lien || ev.detection.sourceUrl))}" target="_blank" rel="noopener">vérifier à la source ↗</a></div>` : ''}
      ${ev.visibilite === 'prive' ? `<div class="admin-item-det">${ico('lock')}Privé : accessible par lien seulement</div>` : ''}
      ${ev.interetOutils && ev.interetOutils.reponse ? `<div class="admin-item-det">Outils EBOK : ${esc({oui:'intéressé', plus_tard:'plus tard', non:'pas intéressé'}[ev.interetOutils.reponse] || ev.interetOutils.reponse)}</div>` : ''}
      ${ev.importe ? `<div class="admin-item-det">${ico('download')}Importé${ev.importe.url ? ` · <a href="${esc(safeUrl(ev.importe.url))}" target="_blank" rel="noopener">vérifier à la source ↗</a>` : ''}</div>` : ''}
      ${(window.EbokVerif && (pending || relire || (ev.importe && Array.isArray(ev.importe.doutes) && ev.importe.doutes.length))) ? window.EbokVerif.html('event', ev, ev.id) : ''}
    </div>
    <div class="admin-item-actions">
      <button class="btn btn-ghost btn-xs" data-open="${esc(ev.id)}">Voir</button>
      <button class="btn btn-ghost btn-xs" data-edit="${esc(ev.id)}">Modifier</button>
      <button class="btn btn-ghost btn-xs" data-dupliquer="${esc(ev.id)}" title="Créer une copie pour une autre date ou un autre lieu">Dupliquer</button>
      <button class="btn btn-ghost btn-xs" data-insta="${esc(ev.id)}" title="Générer la carte Instagram">Carte Insta</button>
      <button class="btn btn-ghost btn-xs" data-affil="${esc(ev.id)}">Organisateur</button>
      ${pending ? `<button class="btn btn-approve btn-xs" data-approve="${esc(ev.id)}">Valider</button>` : ''}
      ${relire ? `<button class="btn btn-approve btn-xs" data-relu="${esc(ev.id)}">Marquer comme relu</button>` : ''}
      <button class="btn btn-danger btn-xs" data-del="${esc(ev.id)}">Supprimer</button>
    </div>
  </div>`;
}

/* ---- Membres inscrits : tableau synthétique (espace admin) ---- */
async function renderAdminMembers(){
  const wrap = document.getElementById('adminMembers');
  if(!wrap) return;
  if(!window.EBOK_DATA || !window.EBOK_DATA.getAllUsers){
    wrap.innerHTML = `<div class="empty-state"><p>Disponible une fois la base connectée.</p></div>`;
    return;
  }
  wrap.innerHTML = `<div class="empty-state"><p>Chargement…</p></div>`;
  let users;
  try{ users = await loadAdminUsers(); }
  catch(err){ wrap.innerHTML = `<div class="empty-state"><p>Impossible de charger les membres.</p></div>`; return; }
  if(!users.length){ wrap.innerHTML = `<div class="empty-state"><p>Aucun membre inscrit pour l'instant.</p></div>`; return; }
  const list = users.slice().sort((a,b)=> (b.createdAt || 0) - (a.createdAt || 0));
  if(typeof majTableauAdmin === 'function') majTableauAdmin({ membres: list.length });
  wrap.innerHTML = `<p class="admin-count">${list.length} membre${list.length>1?'s':''}</p>` + membersTableHtml(list);
}

function membersTableHtml(list){
  return `<div class="admin-table-scroll">
    <table class="admin-table">
      <thead><tr>
        <th>Pseudo</th><th>Email</th><th>Profil</th><th>Âge</th>
        <th>Niveau / club</th><th>Club préféré</th><th>Inscrit le</th>
      </tr></thead>
      <tbody>${list.map(memberRowHtml).join('')}</tbody>
    </table>
  </div>`;
}

function memberRowHtml(u){
  const role = u.role === 'Autre' ? (u.roleOther || 'Autre') : (u.role || '');
  const date = u.createdAt ? new Date(u.createdAt).toLocaleDateString('fr-FR') : '—';
  const age = (u.age != null && u.age !== '') ? esc(u.age) + ' ans' : '—';
  return `<tr>
    <td class="col-title"><b>${esc(u.pseudo || u.name || '—')}</b></td>
    <td>${esc(u.email || '—')}</td>
    <td>${esc(role || '—')}</td>
    <td>${age}</td>
    <td>${esc(u.practice || '—')}</td>
    <td>${esc(u.favClub || '—')}</td>
    <td class="col-dates">${date}</td>
  </tr>`;
}

/* Recharge la liste publique (événements validés) après une modification
   admin, pour que la carte et le bandeau "à la une" restent à jour. */
async function refreshPublicEvents(){
  if(window.EBOK_DATA && window.EBOK_DATA.getAllEvents){
    try{ const list = await window.EBOK_DATA.getAllEvents(); if(Array.isArray(list)) events = list; }
    catch(e){ /* on garde la liste courante */ }
  }
}

/* ---- Assistant IA : import d'un événement (lien ou image) ---- */
/* Assistant IA d'import — visible uniquement pour l'admin (updateAuthUI), et
   revérifié côté serveur par api/import-event.js. Il reste en observation : on
   mesure sa fiabilité sur de vraies affiches avant de décider s'il est ouvert
   aux diffuseurs (voir DEVELOPMENT_PLAN.md). Elles ne s'exécutent pas tant qu'aucun élément #ia-* 
   n'existe dans la page. */
function initAiImport(){
  const btn = document.getElementById('ia-btn');
  const input = document.getElementById('ia-url');
  const file = document.getElementById('ia-file');
  const drop = document.getElementById('ia-drop');
  if(!btn || !input) return;
  btn.addEventListener('click', importFromUrl);
  input.addEventListener('keydown', e=>{ if(e.key === 'Enter'){ e.preventDefault(); importFromUrl(); } });
  if(file){
    file.addEventListener('change', ()=>{ if(file.files[0]) importFromImage(file.files[0]); file.value = ''; });
  }
  if(drop && file){
    drop.addEventListener('dragover', e=>{ e.preventDefault(); drop.classList.add('drag'); });
    drop.addEventListener('dragleave', ()=> drop.classList.remove('drag'));
    drop.addEventListener('drop', e=>{
      e.preventDefault(); drop.classList.remove('drag');
      if(e.dataTransfer.files[0]) importFromImage(e.dataTransfer.files[0]);
    });
  }
}

/* Envoie une requête d'import à la fonction serverless. */
async function runImport(payload, pending){
  const status = document.getElementById('ia-status');
  const btn = document.getElementById('ia-btn');
  // L'assistant demande un compte (jeton Clerk) ; le quota est géré par le serveur.
  if(!currentUser){ status.textContent = 'Connecte-toi pour utiliser l’assistant IA.'; return; }
  status.textContent = pending;
  btn.disabled = true;
  try{
    let idToken = '';
    if(currentUser && currentUser.getIdToken) idToken = await currentUser.getIdToken();
    const res = await fetch('/api/import-event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.assign({ idToken }, payload))
    });
    let data = null;
    try{ data = await res.json(); }catch(e){ /* réponse non JSON */ }
    // Pas de JSON = la réponse ne vient pas de /api/import-event mais de la
    // plateforme (fonction plantée, délai dépassé, corps de requête trop gros).
    // On remonte le statut HTTP, sinon l'erreur est indiagnosticable.
    if(!data){
      const hints = {
        413: 'affiche trop lourde pour le serveur.',
        429: 'trop de requêtes, réessaie dans un instant.',
        504: 'le serveur a mis trop de temps à répondre.'
      };
      throw new Error(`Import impossible (erreur serveur ${res.status}${hints[res.status] ? ' — ' + hints[res.status] : ''}).`);
    }
    if(!res.ok || !data.ok) throw new Error(data.error || `Import impossible (statut ${res.status}).`);
    prefillCreateFromImport(data.event || {}, data.poster);
    // Le modèle retenu est affiché : c'est l'information à me transmettre quand
    // l'extraction se trompe, et elle change d'un import à l'autre.
    const modele = (data.event && data.event.modele) ? ` (${data.event.modele})` : '';
    status.textContent = `Infos récupérées${modele} — vérifie et publie.`;
    // Parcours en étapes : direction le récapitulatif pour tout relire.
    if(typeof window.wizardApresImport === 'function') window.wizardApresImport();
  }catch(err){
    status.textContent = (err.message || 'Import impossible.');
  }finally{
    btn.disabled = false;
  }
}

function importFromUrl(){
  const url = (document.getElementById('ia-url').value || '').trim();
  if(!url){ document.getElementById('ia-status').textContent = 'Colle d’abord un lien.'; return; }
  runImport({ url }, '⏳ Analyse de la page en cours (10–20 s)…');
}

async function importFromImage(file){
  const status = document.getElementById('ia-status');
  if(!/^image\//.test(file.type)){ status.textContent = 'Choisis un fichier image.'; return; }
  if(file.size > 15 * 1024 * 1024){ status.textContent = 'Image trop lourde (max 15 Mo).'; return; }
  status.textContent = '⏳ Préparation de l’affiche…';
  let image;
  try{
    // 1600 px : Vercel refuse un corps de requête au-delà de ~4,5 Mo (une image
    // de 4 Mo en pèse ~5,3 en base64), mais il faut garder le petit texte de
    // l'affiche lisible pour l'IA — d'où une réduction moins agressive
    // que pour les aperçus de la galerie.
    image = await compressImage(file, 1600, 0.85);
  }catch(err){
    status.textContent = (err?.message || 'Image illisible.');
    return;
  }
  runImport({ image }, '⏳ Lecture de l’affiche par l’IA (10–20 s)…');
}

/* Pré-remplit le formulaire de publication avec les données extraites. */
function prefillCreateFromImport(ev, poster){
  const set = (id, v)=>{ const el = document.getElementById(id); if(el && v != null && v !== '') el.value = v; };
  set('c-nom', ev.title);
  set('c-type', ev.type);
  set('c-ville', ev.city);
  if(ev.region) setRegionValue('c-region', ev.region);
  // Pays : seulement s'il existe dans la liste (sinon le choix reste France).
  const paysEl = document.getElementById('c-pays');
  if(paysEl && ev.pays && Array.from(paysEl.options).some(o=> o.value === ev.pays)) paysEl.value = ev.pays;
  lierPaysRegion('c-pays', 'c-region');
  // Région non lue sur l'affiche : on la déduit de la ville (en France).
  if(!ev.region && ev.city){
    const villeEl = document.getElementById('c-ville');
    if(villeEl) villeEl.dispatchEvent(new Event('change'));
  }
  set('c-adresse', ev.address);
  set('c-date-debut', ev.dateStart);
  set('c-date-fin', ev.dateEnd);
  set('c-sexe', ev.sexe);
  set('c-desc', ev.description);
  set('c-orgname', ev.orgName);
  set('c-insta', ev.insta);
  set('c-site', ev.site);
  set('c-tarif', ev.tarif);
  // Les tranches d'âge sont des cases à cocher : on ne touche à la sélection
  // que si l'IA a effectivement reconnu quelque chose.
  const ages = ageList(ev.age);
  if(ages.length) renderAgeChoices('c-age', ages);
  // Le type vient d'être renseigné : le bloc voyage doit suivre.
  const type = document.getElementById('c-type');
  if(type) toggleVoyageBlock('c-voyage', type.value);
  if(ev.voyage) fillVoyage('c', ev.voyage);
  // Affiche récupérée : on l'injecte dans l'aperçu du dropzone.
  const preview = document.getElementById('dzPreview');
  const label = document.getElementById('dzLabel');
  if(poster && preview){
    preview.src = poster;
    preview.classList.remove('hidden');
    if(label) label.style.display = 'none';
  }
  showPage('create');
  const banner = document.getElementById('createSuccess');
  if(banner){
    banner.textContent = 'Formulaire pré-rempli par l’IA — vérifie les infos (surtout les dates) puis publie.';
    banner.classList.remove('hidden');
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* Vrai si l'erreur est un refus de droits (API Neon/Clerk : admin, auth, prive). */
function isPermissionError(err){
  const code = String((err && (err.code || err.message)) || '').toLowerCase();
  return code.includes('permission') || code.includes('insufficient') || code.includes('unauthenticated')
    || code === 'admin' || code === 'auth' || code === 'prive';
}

/* Affiche le bandeau d'aide / diagnostic dans l'espace admin.
   `err` est l'erreur serveur remontée par l'action refusée (facultatif). */
function showAdminRulesAlert(err){
  const box = document.getElementById('adminRulesAlert');
  if(!box) return;
  const perm = isPermissionError(err);
  const code = err ? String((err.code || '') || '') : '';
  const message = err ? String((err.message || '') || '') : '';

  // Identité serveur : email/uid réellement transmis à l'API.
  const email = (currentUser && currentUser.email) || '(inconnu)';
  const uid = (currentUser && currentUser.uid) || '(inconnu)';
  const emailKnownAdmin = /^marley\.ebok@gmail\.com$/i.test(email);

  const title = document.getElementById('adminRulesTitle');
  if(title) title.textContent = perm
    ? 'Action refusée par la base de données (droits).'
    : 'L\'action a échoué — voici le diagnostic.';

  const diag = document.getElementById('adminRulesDiag');
  if(diag){
    diag.innerHTML =
      `Connecté : <b class="${emailKnownAdmin ? 'ok' : 'bad'}">${esc(email)}</b><br>` +
      `UID : ${esc(uid)}<br>` +
      (code || message
        ? `Erreur : <span class="bad">${esc(code || '—')}</span>${message ? ' · ' + esc(message.slice(0,140)) : ''}`
        : '') +
      (emailKnownAdmin ? '' : `<br><span class="bad">Cet email n'est pas l'email admin (marley.ebok@gmail.com) : reconnecte-toi avec le bon compte.</span>`);
  }

  // Les étapes "règles" ne concernent que les refus de droits.
  const help = document.getElementById('adminRulesHelp');
  if(help) help.classList.toggle('hidden', !perm);

  box.classList.remove('hidden');
  box.scrollIntoView({behavior:'smooth', block:'center'});
}

/* Bascule "mise en avant" (bandeau page d'accueil) depuis le tableau. */
async function handleToggleFeatured(id){
  // État courant : depuis les listes connues, sinon depuis le bouton affiché.
  const known = adminList.find(e=> e.id === id) || events.find(e=> e.id === id);
  const btn = document.querySelector(`[data-feature="${id}"]`);
  const curFeat = known ? !!known.featured : (btn ? btn.classList.contains('on') : false);
  const next = !curFeat;
  // Retour visuel immédiat (annulé si l'enregistrement échoue).
  if(btn){ btn.classList.toggle('on', next); btn.setAttribute('aria-pressed', String(next)); }
  try{ await window.EBOK_DATA.updateEvent(id, { featured: next }); }
  catch(err){
    if(btn){ btn.classList.toggle('on', curFeat); btn.setAttribute('aria-pressed', String(curFeat)); }
    showAdminRulesAlert(err);
    return;
  }
  if(known) known.featured = next;
  const local = events.find(e=> e.id === id); if(local) local.featured = next;
  await refreshPublicEvents();
  renderAll();
  rafraichirVues();
}

async function fillEventsGrid(grid, fetcher, emptyMsg){
  if(!grid) return;
  if(!window.EBOK_DATA){
    grid.innerHTML = `<div class="empty-state"><p>Disponible une fois la base connectée.</p></div>`;
    return;
  }
  grid.innerHTML = `<div class="empty-state"><p>Chargement…</p></div>`;
  let list;
  try{ list = await fetcher(); }
  catch(err){ grid.innerHTML = `<div class="empty-state"><h4>Erreur</h4><p>Impossible de charger les événements.</p></div>`; return; }
  if(!list.length){ grid.innerHTML = `<div class="empty-state"><p>${emptyMsg}</p></div>`; return; }
  list.sort((a,b)=> (b.createdAt || 0) - (a.createdAt || 0));
  grid.innerHTML = list.map(mineCardHtml).join('');
  grid.querySelectorAll('[data-open]').forEach(b=> b.addEventListener('click', ()=> openEvent(b.dataset.open)));
  grid.querySelectorAll('[data-del]').forEach(b=> b.addEventListener('click', ()=> handleDelete(b.dataset.del)));
  grid.querySelectorAll('[data-approve]').forEach(b=> b.addEventListener('click', ()=> handleApprove(b.dataset.approve)));
  grid.querySelectorAll('[data-feature]').forEach(b=> b.addEventListener('click', ()=> handleToggleFeatured(b.dataset.feature)));
  grid.querySelectorAll('[data-dispo]').forEach(sel=> sel.addEventListener('change', ()=> handleDispoChange(sel.dataset.dispo, sel.value)));
}

function mineCardHtml(ev){
  const pending = ev.status !== 'approved';
  const feat = !!ev.featured;
  const cur = ev.dispo || '';
  const opt = (v,l)=> `<option value="${v}" ${cur===v?'selected':''}>${l}</option>`;
  // Étoile "à la une" réservée à l'admin (met/enlève l'événement en avant).
  const starBtn = currentIsAdmin
    ? `<button class="star-toggle card-star ${feat ? 'on' : ''}" data-feature="${esc(ev.id)}" aria-pressed="${feat}" title="${feat ? 'Retirer de la une' : 'Mettre à la une'}">${ico('star')}</button>`
    : '';
  return `<div class="mine-card-wrap">
    <span class="status-pill ${pending ? 'status-pending' : 'status-approved'}">${pending ? 'En attente' : 'En ligne'}</span>
    ${starBtn}
    ${eventCardHtml(ev)}
    <div class="mine-dispo">
      <label for="dispo-${esc(ev.id)}">Places&nbsp;:</label>
      <select id="dispo-${esc(ev.id)}" data-dispo="${esc(ev.id)}">
        ${opt('', '— Non précisé')}${opt('dispo','Places disponibles')}${opt('limite','Encore quelques places')}${opt('complet','Complet')}
      </select>
    </div>
    <div class="mine-card-actions">
      <button class="btn btn-ghost" data-open="${esc(ev.id)}">Voir</button>
      <button class="btn btn-ghost" data-edit="${esc(ev.id)}">Modifier</button>
      <button class="btn btn-ghost" data-dupliquer="${esc(ev.id)}" title="Créer une copie pour une autre date ou un autre lieu">Dupliquer</button>
      ${(currentIsAdmin && pending) ? `<button class="btn btn-approve" data-approve="${esc(ev.id)}">Valider</button>` : ''}
      <button class="btn btn-danger" data-del="${esc(ev.id)}">Supprimer</button>
    </div>
  </div>`;
}

/* Mise à jour rapide de la disponibilité depuis le dashboard. */
async function handleDispoChange(id, dispo){
  const ev = events.find(e=> e.id === id);
  if(ev) ev.dispo = dispo;
  if(window.EBOK_DATA && window.EBOK_DATA.updateEvent){
    try{ await window.EBOK_DATA.updateEvent(id, { dispo }); }
    catch(err){ alert("Mise à jour impossible."); }
  }
  renderAll();
  if(document.getElementById('page-profile').classList.contains('active')) renderProfile();
}

/* Après une action (valider, supprimer, modifier…) : remet à jour la page
   ouverte, et les compteurs de l'administration. */
function rafraichirVues(){
  if(document.getElementById('page-profile').classList.contains('active')) renderProfile();
  // « J'organise » ouvert : la liste et le tableau suivent (dates, titre, copie…).
  const mes = document.getElementById('page-mes');
  if(typeof renderOrga === 'function' && mes && mes.classList.contains('active') && window.mesOnglet === 'organise') renderOrga();
  if(!currentIsAdmin) return;
  if(document.getElementById('page-admin').classList.contains('active')) renderAdminEvents();
  else if(typeof majPastilleAdmin === 'function') majPastilleAdmin(true);
}

async function handleDelete(id){
  if(!confirm('Supprimer cet événement ? Cette action est définitive.')) return;
  try{
    await window.EBOK_DATA.deleteEvent(id);
    events = events.filter(e=> e.id !== id);
    renderAll();
    rafraichirVues();
  }catch(err){ showAdminRulesAlert(err); }
}

async function handleApprove(id){
  try{
    await window.EBOK_DATA.approveEvent(id);
    // Valider, c'est aussi relire : le drapeau « à relire » tombe.
    const connu = adminList.find(e=> e.id === id);
    if(connu && connu.aRelire){ await window.EBOK_DATA.updateEvent(id, { aRelire: false }); connu.aRelire = false; }
    const list = await window.EBOK_DATA.getAllEvents();
    if(Array.isArray(list)){ events = list; renderAll(); }
    rafraichirVues();
  }catch(err){ showAdminRulesAlert(err); }
}

/* « Marquer comme relu » : l'admin a vérifié ce que l'organisateur a modifié. */
async function handleRelu(id){
  try{
    await window.EBOK_DATA.updateEvent(id, { aRelire: false });
    const connu = adminList.find(e=> e.id === id); if(connu) connu.aRelire = false;
    const local = events.find(e=> e.id === id); if(local) local.aRelire = false;
    rafraichirVues();
  }catch(err){ showAdminRulesAlert(err); }
}

/* ---- Modale d'édition d'un événement (admin) ---- */
let editingId = null;
let editPosterData = null;        // nouvelle affiche (dataURL) si remplacée
let editPickedLocation = null;    // ville revalidée dans la liste (coords + région)

function setFieldVal(id, v){ const el = document.getElementById(id); if(el) el.value = (v == null ? '' : v); }
function closeEditModal(){
  const modal = document.getElementById('editModal');
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  editingId = null;
  editPosterData = null;
  editPickedLocation = null;
}

function openEditModal(id){
  const ev = adminList.find(e=> e.id === id) || mineList.find(e=> e.id === id) || events.find(e=> e.id === id);
  if(!ev){ return; }
  // L'organisateur ne voit ni le statut ni la mise à la une : seuls l'admin les décide.
  if(!peutModifier(ev)) return;
  const fenetre = document.getElementById('editModal');
  fenetre.classList.toggle('is-owner', !currentIsAdmin);
  document.getElementById('editSub').textContent = currentIsAdmin
    ? 'Édition réservée aux administrateurs.'
    : "Complète ou corrige ton événement. L'équipe EBOK relira tes modifications.";
  editingId = id;
  editPosterData = null;
  editPickedLocation = null;
  ensureCitiesLoaded();
  setFieldVal('e-title', ev.title);
  setFieldVal('e-slug', ev.slug || '');
  { const h = document.getElementById('e-slug-hint'); if(h){ h.classList.remove('is-error'); h.textContent = "Lettres, chiffres et tirets. À partager partout : il ne change pas si le titre change."; } }
  setFieldVal('e-type', ev.type || 'Divers');
  setFieldVal('e-city', ev.city);
  setRegionValue('e-region', ev.region);
  setFieldVal('e-address', (ev.infos && ev.infos.adresse) || ev.lieu || '');
  setFieldVal('e-date-start', ev.dateStart);
  setFieldVal('e-date-end', ev.dateEnd);
  setFieldVal('e-sexe', ev.sexe || 'Mixte');
  setFieldVal('e-tarif', ev.tarif || '');
  setFieldVal('e-inscription', ev.lienInscription || '');
  setFieldVal('e-billetterie', ev.lienBilletterie || '');
  setFieldVal('e-site-officiel', ev.siteOfficiel || '');
  renderCountrySelect('e-pays', eventCountry(ev));
  lierPaysRegion('e-pays', 'e-region');
  renderAgeChoices('e-age', ev.age);
  fillVoyage('e', ev.voyage);
  toggleVoyageBlock('e-voyage', ev.type || 'Divers');
  const eType = document.getElementById('e-type');
  // Propriété (et non addEventListener) : la modale est rouverte à chaque
  // édition, un écouteur ajouté s'y empilerait.
  if(eType) eType.onchange = ()=> toggleVoyageBlock('e-voyage', eType.value);
  setFieldVal('e-places', ev.placesTotal != null ? ev.placesTotal : '');
  setFieldVal('e-dispo', ev.dispo || '');
  setFieldVal('e-status', ev.status === 'approved' ? 'approved' : 'pending');
  const infos = ev.infos || {}, orga = ev.org || {};
  setFieldVal('e-horaires', infos.horaires || '');
  setFieldVal('e-buvette', infos.buvette || '');
  setFieldVal('e-reservation', infos.reservation || '');
  setFieldVal('e-orgname', orga.name || '');
  setFieldVal('e-insta', orga.insta || '');
  setFieldVal('e-orgsite', orga.site || '');
  setFieldVal('e-tel', orga.tel || '');
  setFieldVal('e-email', orga.email || '');
  setFieldVal('e-desc', ev.description);
  const feat = document.getElementById('e-featured'); if(feat) feat.checked = !!ev.featured;
  const prev = document.getElementById('e-poster-preview');
  if(prev){
    if(safeImg(ev.poster)){ prev.src = safeImg(ev.poster); prev.classList.remove('hidden'); }
    else{ prev.src = ''; prev.classList.add('hidden'); }
  }
  const fileInput = document.getElementById('e-poster-file'); if(fileInput) fileInput.value = '';
  document.getElementById('editError').classList.add('hidden');
  const modal = document.getElementById('editModal');
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
}

function initEditModal(){
  const modal = document.getElementById('editModal');
  if(!modal) return;
  document.getElementById('editClose').addEventListener('click', closeEditModal);
  document.getElementById('editCancel').addEventListener('click', closeEditModal);
  bindBackdropClose(modal, closeEditModal);

  // Autocomplétion de ville dans l'édition → corrige position + région.
  attachCityAutocomplete('e-city', 'e-city-ac', pick=>{
    editPickedLocation = pick;
    if(val_pays('e-pays') === DEFAULT_COUNTRY) setRegionValue('e-region', pick.region);
  });
  brancherRegionAuto('e-city', 'e-region', 'e-pays');

  const fileInput = document.getElementById('e-poster-file');
  fileInput.addEventListener('change', async ()=>{
    const file = fileInput.files[0];
    if(!file) return;
    // Même compression qu'à la création : l'affiche part maintenant sur le
    // stockage, inutile d'y envoyer l'original plein format.
    try{
      editPosterData = await compressImage(file);
    }catch(err){
      console.warn("[EBOK] Lecture de l'affiche impossible.", err);
      return;
    }
    const prev = document.getElementById('e-poster-preview');
    if(prev){ prev.src = editPosterData; prev.classList.remove('hidden'); }
  });

  document.getElementById('editForm').addEventListener('submit', async e=>{
    e.preventDefault();
    if(!editingId) return;
    const gv = id => (document.getElementById(id)?.value || '').trim();
    const ev = adminList.find(x=> x.id === editingId) || events.find(x=> x.id === editingId);

    const patch = {
      title: gv('e-title') || 'Événement sans nom',
      type: gv('e-type') || 'Divers',
      city: gv('e-city'),
      region: gv('e-region'),
      lieu: gv('e-address') || gv('e-city'),
      dateStart: gv('e-date-start'),
      dateEnd: gv('e-date-end') || gv('e-date-start'),
      sexe: gv('e-sexe'),
      pays: gv('e-pays') || DEFAULT_COUNTRY,
      age: readAgeChoices('e-age'),
      tarif: gv('e-tarif'),
      lienInscription: lienPropre(gv('e-inscription')),
      lienBilletterie: lienPropre(gv('e-billetterie')),
      siteOfficiel: lienPropre(gv('e-site-officiel')),
      voyage: readVoyage('e', gv('e-type') || 'Divers'),
      dispo: gv('e-dispo'),
      description: gv('e-desc'),
      status: gv('e-status') === 'approved' ? 'approved' : 'pending',
      featured: document.getElementById('e-featured').checked
    };
    // Lien court : envoyé seulement s'il a changé (le serveur vérifie qu'il est libre).
    const slugSaisi = gv('e-slug').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9-]+/g, '');
    if(slugSaisi && slugSaisi !== ((ev && ev.slug) || '')) patch.slug = slugSaisi;
    // Le statut et la une ne sont pas à l'organisateur : on ne les envoie pas.
    if(!currentIsAdmin){ delete patch.status; delete patch.featured; }
    const placesRaw = gv('e-places');
    patch.placesTotal = placesRaw ? parseInt(placesRaw, 10) : null;
    patch.infos = Object.assign({}, ev && ev.infos, {
      adresse: gv('e-address'), horaires: gv('e-horaires'), buvette: gv('e-buvette'), reservation: gv('e-reservation')
    });
    patch.org = Object.assign({}, ev && ev.org, {
      name: gv('e-orgname'), insta: gv('e-insta').replace(/^@/, ''), site: gv('e-orgsite'),
      tel: gv('e-tel'), email: gv('e-email')
    });

    // Recalcule TOUJOURS la position depuis la ville (corrige aussi les
    // événements anciens mal placés). Priorité : ville revalidée dans la
    // liste → base locale des villes → géocodage de l'adresse.
    // Hors de France, ces sources ne connaissent pas le lieu et replaceraient
    // l'événement en métropole : on n'y touche pas.
    if(patch.pays === DEFAULT_COUNTRY){
      await ensureCitiesLoaded();
      const picked = (editPickedLocation &&
        normalizeCity(patch.city).startsWith(normalizeCity(editPickedLocation.city)))
        ? editPickedLocation : null;
      const loc = picked || cityCoordsLocal(patch.city);
      if(loc){
        patch.x = loc.x; patch.y = loc.y;
        if(loc.lat != null){ patch.lat = loc.lat; patch.lng = loc.lng; }
        if(loc.region) patch.region = loc.region;   // région officielle
      }else{
        const c = await resolveCoords(gv('e-address'), patch.city, patch.region, patch.pays);
        patch.x = c.x; patch.y = c.y;
        if(c.lat != null){ patch.lat = c.lat; patch.lng = c.lng; }
        if(c.region) patch.region = c.region;
      }
    }
    if(editPosterData){ patch.poster = await hostPoster(editPosterData); }

    try{ await window.EBOK_DATA.updateEvent(editingId, patch); }
    catch(err){
      if(err && (err.code === 'slug_pris' || err.code === 'slug_invalide')){
        const h = document.getElementById('e-slug-hint');
        h.textContent = err.code === 'slug_pris'
          ? `ebok.fr/${patch.slug} est déjà pris par un autre événement. Choisis-en un autre.`
          : 'Ce lien n\'est pas valable : 3 à 40 caractères, lettres, chiffres et tirets (et pas un mot réservé du site).';
        h.classList.add('is-error');
        document.getElementById('e-slug').focus();
        return;
      }
      if(!currentIsAdmin){
        const boite = document.getElementById('editError');
        boite.textContent = "Enregistrement impossible. Réessaie dans un instant.";
        boite.classList.remove('hidden');
        return;
      }
      closeEditModal();
      showAdminRulesAlert(err);
      return;
    }

    if(ev) Object.assign(ev, patch);
    const local = events.find(x=> x.id === editingId);
    if(local) Object.assign(local, patch);
    closeEditModal();
    await refreshPublicEvents();
    renderAll();
    rafraichirVues();
  });
}

/* =========================================================
   INIT
   ========================================================= */

/* Redessine tout ce qui dépend des données (carte, carrousel, listes).
   Appelé au démarrage, quand un événement est publié, et quand une
   source externe (clerk-init.js) renvoie les données. Ne rebranche PAS les
   écouteurs des filtres (faits une seule fois via initHomeFilters). */
/* Compteur « 🏀 N events à venir » sous le titre de l'accueil.
   Caché tant qu'il y a moins de COMPTEUR_SEUIL événements à venir : un petit
   chiffre ferait l'effet inverse de celui recherché. */
const COMPTEUR_SEUIL = 50;
function renderCompteur(){
  const el = document.getElementById('heroCompteur');
  if(!el) return;
  const n = events.filter(ev => ev && ev.dateEnd && !isPast(ev)).length;
  el.hidden = n < COMPTEUR_SEUIL;
  el.textContent = `${n} événements à venir`;
}

/* =========================================================
   ACCUEIL — maquette 7c validée le 27/11/2026 (téléphone et ordinateur)
   ---------------------------------------------------------
   « À la une » : un défilement horizontal natif (glisser au doigt, aimanté
   sur chaque affiche), les affiches voisines dépassent sur les bords, le fond
   reprend l'affiche courante floutée. Sous l'affiche : type · dates · lieu,
   le titre en grand, puis 01 ━━ 06 et les flèches ‹ ›.
   « Derniers publiés » : les 5 derniers événements mis en ligne (une
   colonne sur téléphone, une rangée de 5 cartes sur ordinateur).
   ========================================================= */
const deux = n=> String(n).padStart(2, '0');
const mouvementReduit = ()=> !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

function renderUneMobile(){
  const slot = document.getElementById('uneMob');
  const piste = document.getElementById('uneMobPiste');
  if(!slot || !piste) return;
  const une = events.filter(e=> e.featured);
  if(!une.length){ slot.hidden = true; piste.innerHTML = ''; return; }
  slot.hidden = false;
  const n = une.length;
  // En boucle : deux copies de la fin avant le début, deux du début après la
  // fin. Le premier événement a donc toujours une affiche à sa gauche ; quand
  // on s'arrête sur une copie, on saute sans animation sur l'original.
  const bord = n > 1 ? Math.min(2, n) : 0;
  const liste = [
    ...une.slice(n - bord).map((ev, k)=> ({ ev, reel: n - bord + k, copie: true })),
    ...une.map((ev, k)=> ({ ev, reel: k, copie: false })),
    ...une.slice(0, bord).map((ev, k)=> ({ ev, reel: k, copie: true })),
  ];
  piste.innerHTML = liste.map(({ ev, copie })=>{
    const img = safeImg(ev.poster);
    return `<a class="une-mob-item" href="${esc(urlEvenement(ev))}" data-spa data-open="${esc(ev.id)}" ${copie ? 'aria-hidden="true" tabindex="-1"' : `aria-label="${esc(ev.title)}"`}>${img
      ? `<img src="${esc(img)}" alt="" loading="lazy">`
      : `<span class="une-mob-ph" style="background:${safeColor(typeColor(ev.type))}"><b>${esc(ev.type || 'Événement')}</b>${esc(ev.title)}</span>`}</a>`;
  }).join('');
  const items = [...piste.children];
  items.forEach(a=> a.addEventListener('click', e=>{
    if(e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    // Une affiche voisine : on la fait venir au centre ; l'affiche du centre : on l'ouvre.
    const k = items.indexOf(a);
    if(k !== courant) aller(k); else openEvent(a.dataset.open);
  }));
  const points = document.getElementById('uneMobPoints');
  points.innerHTML = une.map((ev, i)=> `<button type="button" class="une-mob-pt" data-pt="${i}" aria-label="${esc(ev.title)} (${i + 1} sur ${n})"></button>`).join('');
  points.querySelectorAll('.une-mob-pt').forEach(b=> b.addEventListener('click', ()=> aller(bord + Number(b.dataset.pt))));
  slot.classList.toggle('is-seule', n === 1);
  const fond = document.getElementById('uneMobFond');
  const legende = document.getElementById('uneMobLegende');
  const prev = document.getElementById('uneMobPrev'), next = document.getElementById('uneMobNext');
  let courant = -1;
  const afficher = k=>{
    if(k === courant) return;
    courant = k;
    const { ev, reel } = liste[k];
    items.forEach((it, j)=> it.classList.toggle('is-active', j === k));
    document.getElementById('uneMobMeta').textContent = [ev.type, fmtDateRange(ev.dateStart, ev.dateEnd), ev.city].filter(Boolean).join(' · ');
    document.getElementById('uneMobTitreEv').textContent = ev.title;
    legende.setAttribute('href', urlEvenement(ev));
    legende.dataset.open = ev.id;
    points.querySelectorAll('.une-mob-pt').forEach((b, i)=>{ const on = i === reel; b.classList.toggle('on', on); if(on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    // Fond : l'affiche courante, floutée (fondu court pour changer d'image).
    const img = safeImg(ev.poster);
    if(img && img !== fond.getAttribute('src')){
      fond.classList.remove('is-on');
      setTimeout(()=>{ fond.src = img; }, mouvementReduit() ? 0 : 180);
    }else if(!img){ fond.removeAttribute('src'); fond.classList.remove('is-on'); }
  };
  fond.onload = ()=> fond.classList.add('is-on');
  const gauche = k=> items[k].offsetLeft - (piste.clientWidth - items[k].offsetWidth) / 2;
  const aller = (k, sec)=>{
    k = Math.max(0, Math.min(items.length - 1, k));
    piste.scrollTo({ left: gauche(k), behavior: sec || mouvementReduit() ? 'auto' : 'smooth' });
  };
  // Saut invisible d'une copie vers l'original (transitions coupées le temps du saut).
  const recaler = ()=>{
    const k = proche();
    if(!liste[k] || !liste[k].copie) return;
    const vrai = bord + liste[k].reel;
    piste.classList.add('sans-transition');
    piste.scrollLeft = gauche(vrai);
    afficher(vrai);
    requestAnimationFrame(()=> requestAnimationFrame(()=> piste.classList.remove('sans-transition')));
  };
  const proche = ()=>{
    const centre = piste.scrollLeft + piste.clientWidth / 2;
    let best = 0, d = Infinity;
    items.forEach((it, j)=>{ const c = it.offsetLeft + it.offsetWidth / 2; const dd = Math.abs(c - centre); if(dd < d){ d = dd; best = j; } });
    return best;
  };
  let raf = 0, fin = 0;
  piste.onscroll = ()=>{
    if(!raf) raf = requestAnimationFrame(()=>{ raf = 0; afficher(proche()); });
    clearTimeout(fin); fin = setTimeout(recaler, 140);
  };
  prev.onclick = ()=> aller(courant - 1);
  next.onclick = ()=> aller(courant + 1);
  legende.onclick = e=>{ if(e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); openEvent(legende.dataset.open); };
  piste.classList.add('sans-transition');
  afficher(bord);
  piste.scrollLeft = gauche(bord);
  requestAnimationFrame(()=> requestAnimationFrame(()=> piste.classList.remove('sans-transition')));
  if(!renderUneMobile.redim){
    renderUneMobile.redim = true;
    // Seulement si la largeur change : sur téléphone, la barre d'adresse qui
    // apparaît ou disparaît en défilant déclenche aussi « resize ».
    let t = 0, largeur = innerWidth;
    addEventListener('resize', ()=>{ clearTimeout(t); t = setTimeout(()=>{ if(innerWidth === largeur) return; largeur = innerWidth; if(!document.getElementById('uneMob').hidden) renderUneMobile(); }, 200); });
  }
}

/* Les 5 derniers événements publiés (date de mise en ligne). */
function renderDerniers(){
  const liste = document.getElementById('derniersListe');
  if(!liste) return;
  const derniers = events.slice()
    .sort((a, b)=> (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0)).slice(0, 5);
  document.getElementById('derniersSlot').hidden = !derniers.length;
  liste.innerHTML = derniers.map((ev, i)=>{
    const img = safeImg(ev.poster);
    const couleur = safeColor(typeColor(ev.type));
    return `<a class="dp-item" href="${esc(urlEvenement(ev))}" data-spa data-open="${esc(ev.id)}" style="--i:${i}">
      ${img ? `<img src="${esc(img)}" alt="" loading="lazy">` : `<span class="dp-ph" style="background:${couleur}">${esc(String(ev.type || '·').slice(0, 1))}</span>`}
      <span class="dp-txt">
        <span class="dp-type" style="--c:${couleur}">${esc(ev.type || 'Événement')}</span>
        <b class="dp-titre">${esc(ev.title)}</b>
        <span class="dp-date">${fmtDateRange(ev.dateStart, ev.dateEnd)}</span>
        <span class="dp-lieu">${esc(ev.city || '')}</span>
      </span>
    </a>`;
  }).join('');
  liste.querySelectorAll('[data-open]').forEach(a=> a.addEventListener('click', ()=> openEvent(a.dataset.open)));
  revelerAuDefilement();
}

/* Apparition des blocs au défilement (hors « réduire les animations ») : chaque bloc monte en fondu quand il entre à l'écran, les
   lignes d'une liste l'une après l'autre. Sans JavaScript ou si
   IntersectionObserver manque, rien n'est caché. */
let observateurRevele = null;
function revelerAuDefilement(){
  if(mouvementReduit() || !('IntersectionObserver' in window)) return;
  if(!observateurRevele){
    observateurRevele = new IntersectionObserver(entrees=>{
      for(const e of entrees) if(e.isIntersecting){ e.target.classList.add('rv-in'); observateurRevele.unobserve(e.target); }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  }
  const cibles = document.querySelectorAll('#page-home .home-board, #uneMob, #derniersSlot .section-head, #derniersListe .dp-item, #derniersSlot .agenda-more, .site-footer');
  for(const el of cibles){
    if(el.classList.contains('rv')) continue;
    // Déjà à l'écran au chargement : on ne le cache pas.
    const r = el.getBoundingClientRect();
    if(r.top < innerHeight * 0.92 && r.bottom > 0) continue;
    el.classList.add('rv');
    observateurRevele.observe(el);
  }
}

function renderAll(){
  renderCompteur();
  buildMap();
  renderUneMobile();
  applyMapFilters();
  renderDerniers();
  renderResults();
}

/* Point d'entrée exposé pour la couche de données optionnelle (clerk-init.js).
   Tant qu'elle n'est pas branchée, l'app tourne sur les données locales
   de data.js. */
window.EBOK = {
  get events(){ return events; },
  // provisoire : liste en cache de la visite précédente (un lien inconnu n'y
  // est pas encore un 404 : on attend la liste fraîche).
  setEvents(list, provisoire){ if(Array.isArray(list)) events = list; if(!provisoire) baseChargee = true; renderAll(); tryOpenFromUrl(); },
  addEvent(ev){ events = [ev, ...events]; renderAll(); },
  // Appelé par clerk-init.js selon que le service de comptes répond ou non.
  setAuthAvailable,
  // Appelé par clerk-init.js à chaque connexion / déconnexion.
  async onAuthChanged(user, profile, admin){
    currentUser = user || null;
    currentProfile = profile || null;
    currentIsAdmin = !!admin;
    updateAuthUI();
    await loadFavorites();
    renderAll();                 // rafraîchit les ♥ sur les cartes
    prefillOrgFromProfile();     // le profil diffuseur arrive avec la session
    renderOnboardingNudge();
    syncMenu();                  // le volet reflète l'état de connexion
    await chargerAlertes();
    renderAlertes();
    await reprendreAlerteEnAttente();
    if(document.getElementById('page-search').classList.contains('active')) renderResults();
    if(document.getElementById('page-mes').classList.contains('active') && typeof renderMes === 'function') renderMes();
    maybeOpenOnboarding();       // première connexion : on pose les 4 questions
    if(document.getElementById('page-profile').classList.contains('active')) renderProfile();
    // Pastille « à traiter » sur le lien Admin (admin seulement).
    if(currentIsAdmin) chargerScriptsAdmin().then(()=>{ if(typeof majPastilleAdmin === 'function') majPastilleAdmin(true); });
    else if(typeof majPastilleAdmin === 'function') majPastilleAdmin(false);
    ouvrirPageApresConnexion();   // /profil ou /admin ouvert directement
    if(typeof reprendreReclamation === 'function') reprendreReclamation();   // lien personnel d'un organisateur
  }
};

/* =========================================================
   THÈME — le site n'a plus qu'un thème, clair (mode nuit retiré le
   25/11/2026). On efface l'ancien choix mémorisé et on pose le thème clair
   au cas où une page l'aurait oublié.
   ========================================================= */
function initTheme(){
  document.documentElement.setAttribute('data-theme', 'light');
  try{ localStorage.removeItem('ebok-theme'); }catch(e){}
}

// Écouteurs (une seule fois) + premier rendu sur les données locales.
initTheme();           // applique le thème mémorisé avant le rendu
loadFavorites();       // favoris locaux (mode démo) avant le 1er dessin
buildMap();
initMapZoom();
fillRegionSelect('c-region', 'Choisis une région');
fillRegionSelect('e-region', 'Choisis une région');
renderUneMobile();
initHomeFilters();
initHomeSearch();
renderDerniers();
initSearchPage();
initCreatePage();
initAuth();
initEditModal();
initReport();
initProfileEdit();
initOnboarding();
initMenu();
initFooter();
initAlertes();
initAiImport();
initPostersMaintenance();

// Dernière liste connue (precharge.js) : la carte et les tuiles s'affichent
// tout de suite, la liste fraîche la remplace dès qu'elle arrive.
if(window.EBOK_CACHE_LISTE && !baseChargee){ events = window.EBOK_CACHE_LISTE; window.EBOK_CACHE_LISTE = null; renderAll(); }

// Adresse ouverte directement (lien partagé, nouvel onglet, rechargement).
// Après le chargement de tous les scripts (Mes événements vit dans organisateur.js).
document.addEventListener('DOMContentLoaded', ouvrirPageDeUrl);
tryOpenFromUrl();
// Service de comptes muet : /profil et /admin ne seront jamais confirmés.
setTimeout(()=>{ if(routeEnAttente && routeEnAttente.page){ const r = routeEnAttente; routeEnAttente = null; syncingFromUrl = true; showPage(r.page === 'admin' ? 'home' : r.page); syncingFromUrl = false; } }, 5000);

