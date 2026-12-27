# 🏀 EBOK — ebok.fr

**L'agenda collaboratif du basket français.** Tournois, camps, 3x3, détections, clinics, matchs pro… repérés sur une carte de France interactive.

Site web responsive, thème sombre (identité streetball/urbain), sans framework — HTML / CSS / JS pur.

---

## 📁 Structure du projet

```
EBOK-EVENT/
├── public/                   # Le site (déployable tel quel)
│   ├── index.html            # Structure HTML des 4 pages (SPA)
│   ├── compte/               # Espace compte (hors SPA)
│   │   ├── profil.html       # Profil diffuseur
│   │   └── general.html      # Identité & sécurité (composant Clerk)
│   ├── css/
│   │   ├── styles.css        # Toute la mise en forme
│   │   └── intro.css         # Habillage de l'intro (voile, bouton « Passer », carton de fin)
│   ├── js/
│   │   ├── data.js           # Données de démo : événements, couleurs, carte
│   │   ├── app.js            # Logique : nav, filtres, carte, recherche…
│   │   ├── animations.js     # Animations décoratives (Motion) — retirables sans rien casser
│   │   ├── vendor/motion.js  # Bibliothèque Motion 14.12.0 (motion.dev, MIT), hébergée ici
│   │   ├── intro-boot.js     # Intro : décide si elle se joue (chargé dans le <head>)
│   │   ├── intro.js          # Intro : le plan-séquence, dessiné dans un <canvas>
│   │   ├── intro-montpellier.js # Intro : vrai plan de Montpellier (IGN), chargé à la demande
│   │   ├── intro-son.js      # Intro : bande-son fabriquée à la volée (Web Audio), sans fichier son
│   │   ├── france-map.js     # Tracés SVG des régions
│   │   ├── cities-fr.js      # Villes de France (autocomplétion hors ligne)
│   │   ├── services.js       # Couche API (Neon via /api + Clerk)
│   │   ├── clerk.js          # Chargeur Clerk — ⚙️ config de l'instance
│   │   ├── clerk-init.js     # Branchement : expose EBOK_DATA / EBOK_AUTH à app.js
│   │   ├── organisateur.js   # Menu « Mon compte », Mes événements, tableau de bord organisateur
│   │   ├── exports.js        # Exports Excel (.xlsx), PDF et CSV des listes d'inscrits
│   │   ├── compte-shell.js   # Coquille de l'espace compte (sidebar, portail)
│   │   ├── compte-profil.js  # Profil diffuseur
│   │   └── compte-general.js # Identité & sécurité
│   └── assets/               # Images, logo et favicons
│       ├── logo-ebok-agenda-source.png # ⚠️ masters de la marque EBOK, en bordeaux (nov. 2026) —
│       ├── logo-ebok-source.png        #    ne pas écraser : logo.png en dérive
│       ├── logo-ebok-agenda-2026-12-source.png # master actuel du bandeau (texte Archivo condensé Black, calé sur EBOK) : logo.png en dérive
│       ├── logo-source.png      # ancien logo « EBOK | EVENT » (master d'origine, conservé)
│       ├── favicon-source.png   # ⚠️ master du « E » (rouge d'origine) : les favicons en dérivent, recolorés en bordeaux
│       ├── logo.png             # bandeau « EBOK | L'agenda du basket » (généré, 932×216)
│       ├── favicon.png          # 32 px  ┐ générés depuis favicon-source,
│       ├── favicon-192.png      # 192 px ┤ fond transparent
│       └── apple-touch-icon.png # 180 px ┘ sauf iOS : fond blanc imposé
├── api/                      # Fonctions serverless Vercel (Neon + Clerk)
│   ├── _lib.js               # Client Neon, vérif token Clerk, schéma « event »
│   ├── events.js             # CRUD événements + inscriptions / outils d'organisateur (?r=insc)
│   ├── views.js              # Compteurs de « curieux »
│   ├── signalement.js        # Signalements d'erreur sur les fiches (internes, lus par l'admin)
│   ├── account.js            # Session, profil diffuseur, favoris, liste membres
│   ├── upload.js             # Dépôt d'images sur Vercel Blob
│   ├── evenement.js          # Métadonnées de partage par événement (Open Graph)
│   ├── migrate-posters.js    # Reprise des affiches stockées en base (ponctuel)
│   └── import-event.js       # Assistant IA (OpenRouter/Gemini) — réservé admin
├── lib/inscriptions.js       # Inscriptions, tableau de bord organisateur, co-organisateurs, messages
├── lib/services/             # Assistant IA, indépendant du fournisseur
├── scripts/
│   └── verifier-clerk.mjs    # Contrôle l'instance Clerk (npm run clerk:check)
├── DEVELOPMENT_PLAN.md       # Feuille de route : ce qui reste à faire
├── EBOK_Event_Briefing.md    # Référence produit & design
├── package.json
├── vercel.json
├── .gitignore
└── README.md
```

Le code était initialement dans **un seul fichier HTML monolithique** ; il a été découpé en modules HTML / CSS / JS pour être maintenable, sans changer le comportement.

> **EBOK est un produit autonome.** Il ne dépend d'aucune autre application
> et n'en mentionne aucune. Les comptes ont leur propre instance Clerk — voir
> « L'instance Clerk » plus bas.

---

## 🌐 Domaine ebok.fr — à ne jamais faire

- **Résilier le domaine `ebok.fr`** ou supprimer sa zone DNS chez OVH :
  le site et la boîte `contact@ebok.fr` en dépendent.
- Supprimer chez OVH les enregistrements **MX / SPF / TXT** de l'e-mail, ni
  l'enregistrement **`event`** (l'ancienne adresse `event.ebok.fr` redirige
  vers `ebok.fr`, voir `vercel.json`).

## 🚀 Lancer en local

Le site est 100 % statique — n'importe quel serveur de fichiers suffit.

```bash
# Option 1 : npm (télécharge http-server à la volée)
npm start                     # ouvre http://localhost:8080

# Option 2 : Python (aucune dépendance)
cd public && python3 -m http.server 8080
```

> Ouvrir `public/index.html` directement (`file://`) fonctionne aussi, mais un serveur local évite les surprises de cache. Les fonctions `/api` (Neon/Clerk) ne tournent que sur Vercel (ou `vercel dev`).

---

## 🗺️ Ce qui fonctionne aujourd'hui

- **Accueil** : carrousel « à la une » (5 événements), carte de France SVG interactive (pins par type, tooltips, clic → détail), bascule Carte / Liste.
- **Filtres** : statut (À venir / Archives), ville, rayon, période (calendrier plage ou jour unique), type d'événement.
- **Recherche** : formulaire multi-critères + grille de résultats.
- **Publier** : formulaire diffuseur complet (infos, affiche, galerie, contact, options de visibilité). **L'événement publié apparaît immédiatement** sur la carte, dans la liste et la recherche (en mémoire tant que Neon n'est pas branché ; enregistré en base ensuite).
- **Détail événement** : affiche, infos pratiques, galerie photos (lightbox), compteur de « curieux », boutons se renseigner / partager.
- **Adresses** : chaque page a son URL (`/recherche`, `/publier`, `/mes-evenements[/favoris|alertes|inscriptions|organise]`, `/profil`, `/admin`) et chaque fiche un **lien court** `ebok.fr/<lien>` (champ `slug`, tiré du titre, unique, modifiable par l'organisateur et l'admin dans « Modifier » ; `lib/slug.js`). L'ancienne adresse `/evenement/<id>` reste valable. Réécritures dans `vercel.json` (le `/:slug` final passe par `api/evenement.js`, qui renvoie 404 sur un lien inconnu). Ctrl/Cmd + clic ou clic molette ouvrent un nouvel onglet.

**Données actuelles** : 20 événements en dur dans `public/js/data.js`, 5 en avant.

---

## 🔌 Base de données : Neon + Clerk

L'app utilise une base **Neon** (Postgres serverless, schéma `event`) via des
fonctions serverless `/api/*`, et **Clerk** pour les comptes. Tant que la base
n'est pas configurée, le site fonctionne sur les **données de démo** de
`data.js` (aucune casse).

> Le schéma `event` est **entièrement isolé** : la base peut être partagée avec
> d'autres projets sans aucune conséquence pour EBOK. Les comptes ont
> leur propre instance Clerk — voir « L'instance Clerk ».

### Variables d'environnement (Vercel → Settings → Environment Variables)

| Variable | Rôle | Secret ? |
|---|---|---|
| `DATABASE_URL` | Chaîne de connexion Neon (base partagée) | 🔒 oui |
| `CLERK_SECRET_KEY` | Clé serveur Clerk (`sk_live_…`) — vérifie les tokens | 🔒 oui |
| `OPENROUTER_API_KEY` | Clé OpenRouter (assistant IA, fournisseur par défaut) | 🔒 oui |
| `OPENROUTER_MODEL` | *(optionnel)* modèle(s) OpenRouter, séparés par des virgules — essayés dans l'ordre, avant le repli sur le catalogue gratuit | non |
| `AI_PROVIDER` | *(optionnel)* `openrouter` (défaut) ou `gemini` | non |
| `GEMINI_API_KEY` | Clé Google AI Studio — requise seulement si `AI_PROVIDER=gemini` | 🔒 oui |
| `BLOB_READ_WRITE_TOKEN` | Stockage des affiches — **injectée automatiquement** en connectant un Blob store (Vercel → Storage) | 🔒 oui |
| `ADMIN_EMAILS` | *(optionnel)* emails admin additionnels, séparés par virgules | non |
| `AI_IMPORTS_PAR_JOUR` | *(optionnel)* imports IA autorisés par organisateur et par jour (défaut 5 ; l'admin n'a pas de limite) | non |
| `DOCS_STORE_ID` | identifiant du store Vercel Blob **privé** `ebok-documents` (Paris), créé en le branchant au projet avec le préfixe `DOCS` (Vercel → Storage → ebok-documents → Connect Project). Authentification automatique (OIDC) ; un jeton `DOCS_READ_WRITE_TOKEN` est aussi accepté. Sans lui, les documents retombent sur le store public. Auto-contrôle : `GET /api/detection?tache=sante` avec le secret des tâches | non |
| `CRON_SECRET` | **obligatoire** : sans lui, les tâches planifiées sont refusées. Protège la tâche quotidienne de détection : Vercel l'envoie lui-même à `/api/detection?tache=cron`. Une longue chaîne aléatoire suffit | 🔒 oui |
| `RESEND_API_KEY` | Envoi des alertes e-mail (resend.com) — sans elle, aucune alerte n'est envoyée et le reste du site fonctionne | 🔒 oui |
| `ALERTS_FROM` | *(optionnel)* expéditeur des alertes (défaut : `EBOK <alertes@ebok.fr>`) | non |
| `IG_ACCESS_TOKEN` | Clé d'accès Instagram (app Meta, « API setup with Instagram login ») pour publier depuis le site. Posée une fois : le site la renouvelle ensuite tout seul. Sans elle, le bouton « Publier sur Instagram » n'apparaît pas | 🔒 oui |
| `IG_USER_ID` | *(optionnel)* identifiant du compte Instagram pro. Utile seulement si le site ne le trouve pas tout seul avec la clé « connexion unifiée » | non |
| `IG_API_VERSION` | *(optionnel)* version de l'API Instagram (défaut `v24.0`) | non |

> La clé Clerk **publishable** (`pk_live_…`) est **publique** et vit en dur dans
> `public/js/clerk.js` — c'est normal. Ne mets **jamais** `sk_…` ni `DATABASE_URL`
> dans le code ou dans le chat.

### Compteurs de « curieux »

Le compteur de chaque fiche est **public** : il doit fonctionner sans compte,
puisque la plupart des visiteurs n'en ont pas. Il est donc protégé autrement.

- Un même visiteur n'est compté **qu'une fois par jour et par événement**. Le
  chiffre affiché correspond à des curieux distincts, pas à des requêtes.
- Le navigateur ne peut plus fixer de valeur de départ : un compteur part de 1.
- Au-delà de 150 événements vus par un même visiteur dans la journée, le
  comptage s'arrête pour lui — les pages restent servies normalement.

**Vie privée :** aucune adresse IP n'est conservée. La déduplication repose sur
une empreinte SHA-256 tronquée de (jour + secret serveur + IP + navigateur),
donc non réversible et renouvelée chaque jour, purgée au bout de 7 jours. Elle
ne sert qu'à éviter les doublons et les abus, jamais à suivre quelqu'un — **à
mentionner dans la politique de confidentialité**.

### Alertes e-mail

Un membre décrit ce qui l'intéresse — régions, types d'événement, période — et
reçoit un e-mail dès qu'un événement correspondant est **validé**. Le
déclenchement est bien à la validation et non à la création : un événement de
diffuseur part « en attente », et alerter plus tôt annoncerait des événements
qu'on va peut-être refuser.

Un événement publié directement par l'admin (déjà validé à sa création)
déclenche les alertes de la même façon.

Un critère laissé vide ne filtre pas : une alerte sans région couvre toute la
France. Chaque correspondance est tracée (`event.alert_sends`), donc revalider
un événement ne renvoie pas un second message. Cette trace sert aussi de
**notification sur le site** : la page « Mes alertes » liste les événements
repérés (« Repérés pour toi ») et le menu porte une pastille tant qu'ils n'ont
pas été vus — même si l'e-mail n'a pas pu partir. Un e-mail qui échoue laisse
`mailed = false` et sera retenté à la prochaine validation.

« Mes favoris » et « Mes alertes » sont des pages à part entière, accessibles
depuis la barre du haut et le volet mobile ; un bouton « Créer une alerte »
figure aussi sur l'accueil et sous la recherche avancée.

**Mettre en service :**

1. Créer un compte sur [resend.com](https://resend.com) (3 000 e-mails/mois gratuits)
2. Y ajouter **`ebok.fr`** comme domaine d'envoi. Resend envoie depuis son
   propre sous-domaine technique : la boîte `contact@ebok.fr` n'est pas touchée,
   et la réputation d'envoi se construit à part
3. Créer chez OVH les enregistrements **SPF, DKIM et DMARC** affichés par Resend,
   tels quels — sans eux, les alertes partent en indésirables, et une réputation
   d'expéditeur abîmée est longue à réparer. Resend affiche « Verified » une fois
   la zone propagée (quelques minutes à quelques heures)
4. Créer une clé d'API en **Sending access**, la poser dans `RESEND_API_KEY` sur
   Vercel (Settings → Environment Variables, les trois environnements), puis
   redéployer

L'expéditeur par défaut est `EBOK <alertes@ebok.fr>` ; la variable
`ALERTS_FROM` permet d'en changer sans toucher au code.

Tant que la clé est absente, l'application le note dans les journaux et continue
de fonctionner normalement — aucune alerte n'est simplement envoyée.

Chaque e-mail porte un lien de désinscription à jeton, utilisable **sans être
connecté** : c'est ce qu'exige un message légitime, et ça protège la réputation
du domaine.

### Schéma

Le schéma `event` (tables `events`, `views`, `profiles`) est **créé
automatiquement** au premier appel API (`api/_lib.js` → `ensureSchema`). Aucun SQL
manuel à lancer.

### Hébergement des affiches (Vercel Blob)

Les affiches sont déposées comme **fichiers** sur Vercel Blob (`api/upload.js`), et non
stockées dans la base : le JSONB reste léger, et une vraie URL est indispensable à
l'aperçu au partage (`og:image` n'accepte pas un data-URI).

Pour l'activer : **Vercel → Storage** → créer un Blob store (ou ouvrir l'existant) →
le connecter au projet. `BLOB_READ_WRITE_TOKEN` est alors injectée automatiquement —
elle n'apparaît pas dans les variables saisies à la main. Redéploie ensuite.

Tant qu'aucun store n'est connecté, `/api/upload` répond 503 et l'app **retombe
proprement** sur le stockage en base : rien ne casse, les affiches s'affichent, mais
elles alourdissent la base et ne servent pas d'aperçu au partage.

Les affiches déjà enregistrées en base se rapatrient ensuite depuis
**Administration → Outils → Hébergement des affiches** (traitement par lots,
relançable sans risque).

---

## 👤 Comptes diffuseurs & administration

L'authentification (e-mail + Google) est **entièrement** gérée par le **widget
Clerk** (bouton « Se connecter » de la barre du haut). Il n'y a pas de
formulaire maison : inscription, connexion, vérification de l'e-mail, mot de
passe oublié et gestion des appareils viennent de Clerk. Le widget est habillé
aux couleurs du site et suit la bascule clair / sombre (voir `clerkAppearance()`
dans `public/js/clerk.js`).

Si Clerk est injoignable (bloqueur de contenu, coupure réseau), les boutons de
compte sont **grisés** et un bandeau l'explique — plutôt que des boutons qui ne
répondent pas.

- **Diffuseur** : se connecte via Clerk, publie des événements (mis **en attente de
  validation**), les gère dans **« Mes événements »**.
- **Public** : ne voit que les événements **validés** (`status: approved`).
- **Admin** : voit **tous** les événements, peut les **valider** / **supprimer**, et
  publie directement en ligne.

### La page Administration

Le lien **Admin** (barre du haut, ou « Administration » dans le volet mobile) n'existe
que pour l'admin ; une pastille y compte ce qui attend une décision. La page a cinq
onglets :

| Onglet | Contenu |
|---|---|
| **À traiter** | événements en attente de validation et modifiés par leur organisateur (« à relire »), signalements des visiteurs |
| **Importer** | import d'un lot d'événements (`IMPORT_LOT.md`), assistant IA de publication, détection automatique |
| **Événements** | tous les événements, avec recherche |
| **Membres** | les comptes inscrits |
| **Statistiques** | membres, événements en ligne, favoris, visiteurs et fiches consultées, avec leur évolution sur la semaine, le mois ou l'année, et les classements |
| **Outils** | hébergement des affiches |

Fichiers : `public/js/admin-page.js` (onglets, compteurs), `admin-signalements.js`,
`admin-detection.js`, `admin-import.js`, `admin-affiliation.js`, `admin-stats.js`.

### Carte Instagram

Le bouton **Carte Insta** (onglet Événements, et à côté de « Modifier » sur la fiche,
visible de l'admin seulement) ouvre le générateur de publication Instagram : une image
JPEG 1080 × 1350 (portrait 4:5) avec le logo EBOK, la pastille du type aux couleurs de
la carte, l'affiche de l'organisateur créditée (@instagram), le titre, le lieu, les
dates, le tarif et « Toutes les infos sur ebok.fr ». Titre, lieu, dates, tarif et compte
se corrigent avant l'export (sans toucher à la fiche) ; la légende est préparée et se
copie en un clic. Sur téléphone, **Partager…** envoie l'image directement vers
Instagram ou la pellicule.

Tout se passe dans le navigateur (`public/js/carte-instagram.js`, dessin sur `<canvas>`) :
rien n'est écrit en base ni envoyé à un service. Les affiches hébergées sur Vercel Blob
s'exportent sans souci ; une affiche restée sur un site qui interdit sa copie est
signalée, il suffit alors de la remplacer via « Modifier ».

#### Publier directement sur Instagram

Une fois `IG_ACCESS_TOKEN` posée dans Vercel, la fenêtre affiche **Publier sur
Instagram** : l'image est hébergée sur Vercel Blob (dossier `instagram`), puis
`api/instagram.js` la publie sur le compte EBOK avec la légende, en identifiant
l'organisateur sur la photo (si Instagram refuse l'identification, la publication
part sans). Une confirmation est demandée avant d'envoyer ; la fenêtre signale un
événement déjà publié et le nombre de publications faites par le site sur 24 h.

- **API** : deux configurations Meta sont reconnues, selon la clé posée :
  - **connexion unifiée** (*API setup with Unified login*, la seule proposée aux
    nouvelles apps Meta depuis fin 2026) : clé d'utilisateur système `EAA…` qui
    **n'expire jamais**, API `graph.facebook.com`, autorisations `instagram_basic` et
    `instagram_content_publish`. Le compte Instagram pro est trouvé via la Page
    Facebook qui lui est liée ; à défaut, renseigner `IG_USER_ID` ;
  - **connexion Instagram** (anciennes apps) : clé `IG…`, API `graph.instagram.com`,
    valable 60 jours et renouvelée par la tâche du lundi
    (`/api/instagram?tache=refresh`, protégée par `CRON_SECRET`).
  Compte Instagram **professionnel** requis ; l'app Meta reste en mode développement
  (elle ne publie que sur notre compte).
- **Clé** : posée dans `IG_ACCESS_TOKEN` (Vercel) et rangée dans
  `event.instagram_auth`. Pour en changer, remplace simplement la variable : la
  nouvelle reprend la main.
- **Traces** : `event.instagram_posts` (événement, lien du post, date).
- **Droits** : vérifiés côté serveur (`isAdminUid`) ; la clé ne quitte jamais le serveur.

### Statistiques

`public/js/visites.js` signale une visite par session de navigation (`POST /api/views?visite=1`,
signal « ne pas me suivre » respecté). Le serveur ne garde qu'une empreinte salée, non
réversible, renouvelée chaque jour et effacée au bout de 7 jours (comme le compteur de
« curieux » de `api/views.js`), puis le total du jour. Les totaux quotidiens (visiteurs,
fiches consultées, favoris ajoutés et retirés) sont dans `event.stats_jour` ; les membres et les
événements remontent à leur date de création. Lecture : `GET /api/views?stats=1&periode=semaine|mois|annee`
(admin). Calcul et collecte : `lib/stats.js` ; les tables sont créées à la demande, sans passer par
`ensureSchema()`. Visiteurs, fiches consultées et favoris sont mesurés **depuis la mise en ligne** de
cette fonction : l'onglet l'indique.

**Statistiques d'un événement (organisateur).** Onglet « Statistiques » du tableau de bord
(`public/js/organisateur.js`, `vueStats`), lu par `GET /api/events?r=insc&event=ID&stats=1&jours=7|30|90`
(propriétaire, co-organisateur ou admin ; `statsEvenement` dans `lib/stats.js`). Vues et favoris
ajoutés jour par jour par événement dans `event.evenements_jour` (le total des vues reste dans
`event.views`) ; demandes d'inscription lues dans `event.inscriptions` ; clics dans
`event.clics_jour`. Sur la fiche, les coordonnées ne s'affichent qu'au clic sur « Contacter »
(compté `contact`), puis chaque canal utilisé est compté à part (`telephone`, `email`,
`instagram`) : ce sont des détails du contact, exclus du total « Clics vers toi ».

### Confier un événement à son organisateur

Quand l'admin publie un événement pour un organisateur, le bouton **Organisateur** de la
liste admin ouvre une fenêtre en deux temps : un message prêt à envoyer (à copier, ou à
envoyer par e-mail si l'événement a un contact), puis le choix du **compte** auquel
rattacher l'événement. Une fois affilié, l'événement apparaît dans « Mes événements » de
l'organisateur, qui peut le **modifier** (infos pratiques, contact, affiche, liens). Il
garde la main sur le contenu, pas sur le statut ni la mise à la une.

Ses modifications laissent l'événement en ligne mais le marquent **« à relire »** pour
l'admin (drapeau `aRelire` dans la fiche) ; seul l'admin peut le retirer. Seul l'admin
peut changer le propriétaire d'un événement (`PATCH /api/events` avec `userId`).


**Prévenir automatiquement** (`lib/organisateurs.js`, route `/api/events?r=orga`) :
- fenêtre « Organisateur » : **Envoyer à …** part de `contact@ebok.fr` (réponses sur la même adresse) ; `[lien personnel]` est remplacé par un lien de récupération (30 jours, empreinte SHA-256 seulement en base, un nouvel envoi remplace l'ancien) ; **Copier avec son lien** pour un message privé ;
- filtre **À prévenir** (fiche avec e-mail, sans organisateur, jamais prévenue) + cases + envoi groupé ; **un seul mail par adresse**, qui liste toutes ses fiches avec un lien personnel chacune (`{ ids, texte }`, marques `[lien personnel ID]`) ; la fenêtre propose aussi d'inclure les autres fiches du même organisateur ; 80 mails par jour au plus (forfait Resend 100/jour) ;
- l'organisateur ouvre `/?gerer=…&e=ID`, se connecte ou crée son compte : la fiche passe à son compte (`recupere`), l'équipe reçoit un e-mail ;
- **jamais deux fois le premier message** : dès qu'une fiche d'une adresse est rattachée à un compte d'organisateur (récupération, affiliation par l'admin, ou fiche publiée depuis son compte), l'adresse est notée dans `event.contacts_rattaches` ; ses nouvelles fiches sortent de « À prévenir » et la fenêtre propose de les rattacher directement à son compte ;
- désinscription : « Répondez STOP » ou lien signé (HMAC, `CRON_SECRET`) → table `event.desabonnes`, jamais relancée. Expéditeur modifiable par `CONTACT_FROM`.
### Être admin

Les droits admin sont reconnus **côté serveur** à partir de l'e-mail Clerk. L'email
propriétaire `marley.ebok@gmail.com` est admin **d'office** (constante
`ADMIN_EMAILS` dans `api/_lib.js`). Pour ajouter un admin, ajoute son email à la
variable d'env `ADMIN_EMAILS` sur Vercel (aucune modif de code).

> La sécurité (qui peut créer / modifier / supprimer) est vérifiée dans les
> fonctions `/api` : un diffuseur ne touche qu'à ses propres événements, seul
> l'admin peut tout gérer. « Zéro miroir » : e-mail et nom sont lus en direct
> depuis Clerk, jamais copiés en base.

### L'instance Clerk

EBOK a sa **propre instance Clerk**, indépendante. Le site pointe dessus
via `PUBLISHABLE_KEY` dans `public/js/clerk.js` (une seule ligne : le domaine de
l'instance est décodé de la clé, il n'y a pas de seconde valeur à garder
synchronisée). Le serveur utilise la clé secrète correspondante, dans la
variable d'environnement `CLERK_SECRET_KEY` sur Vercel.

L'instance est en **production** (clé `pk_live_…`) depuis novembre 2026. Son
domaine technique est `clerk.ebok.fr` : Clerk installe ses services sur le
domaine racine. Le domaine de l'application est `ebok.fr` (anciennement
`event.ebok.fr`). Les clés de production ne fonctionnent que sur ce domaine — pas sur les adresses de
test en `…vercel.app`.

#### Changer d'instance

> ⚠️ **Les comptes ne se transfèrent pas** d'une instance Clerk à l'autre. Tous
> les membres devraient **se réinscrire**, et les événements déjà publiés
> perdraient le lien avec leur diffuseur (leur `user_id` pointerait vers un
> compte disparu). Les droits admin, eux, se retrouvent tout seuls :
> l'administrateur est reconnu par son **e-mail**, pas par son identifiant.

Réglages attendus d'une instance, sur [dashboard.clerk.com](https://dashboard.clerk.com) :

| Réglage | Valeur |
|---|---|
| Application name | `EBOK Event` |
| Email address | ✅ activé |
| Google | ✅ activé |
| Le reste (Facebook, Apple…) | ❌ laissé désactivé |

Puis, **dans cet ordre** (une seule mise en ligne, pas de coupure) :

1. **Vercel → Settings → Environment Variables** : modifier `CLERK_SECRET_KEY`
   avec la clé `sk_…` de la nouvelle instance. La coller **nue** — sans
   guillemets, sans `CLERK_SECRET_KEY=` devant. Cocher *Production*, *Preview*
   et *Development*.
2. Remplacer `PUBLISHABLE_KEY` dans `public/js/clerk.js` par la clé `pk_…`.
3. Pousser : le déploiement déclenché prend les deux changements d'un coup.

#### Passer en production *(quand le domaine est prêt)*

Une instance de développement fonctionne tout de suite, mais affiche un bandeau
« development mode » et limite le nombre de comptes. Pour passer en production :

1. Dans Clerk → **Domains**, ajouter le domaine du site (`ebok.fr`).
2. Ajouter chez ton hébergeur DNS les enregistrements CNAME que Clerk indique
   (il vérifie automatiquement).
3. Dans Clerk → **SSO connections → Google**, activer « Use custom
   credentials » et coller l'ID client et le secret d'un client OAuth créé dans
   Google Cloud Console (type « Application Web », URI de redirection fournie
   par Clerk). L'instance de développement s'en passe, la production non :
   sans eux, la connexion Google échoue.
4. Reprendre la procédure « Changer d'instance » ci-dessus avec les clés
   `pk_live_…` / `sk_live_…`.

> ⚠️ Les comptes de l'instance de développement **ne sont pas repris** en
> production : c'est un changement d'instance comme un autre (voir
> l'avertissement plus haut).

#### Vérifier

Un script contrôle l'instance à ta place :

```bash
npm run clerk:check                     # vérifie la clé actuellement dans le code
npm run clerk:check -- pk_test_xxxxx    # vérifie une clé AVANT de la coller
```

Il te dit si la clé est bien formée, si l'instance répond, si e-mail et Google
sont bien activés, si tu es en développement ou en production, et si ta clé
secrète correspond bien à ta clé publique. Chaque problème est accompagné du
chemin exact à suivre dans le tableau de bord Clerk.

Puis, à la main sur le site :

- [ ] Créer un compte depuis le site → il apparaît dans Clerk → **Users**
- [ ] Se déconnecter, se reconnecter
- [ ] Connexion avec Google
- [ ] Sur `/compte/general`, le composant Clerk s'affiche aux couleurs du site
- [ ] Avec `marley.ebok@gmail.com`, le badge **Admin** apparaît et l'assistant
      IA est visible sur la page de publication
- [ ] Publier un événement avec un compte non-admin → il part bien « en attente »

#### Et les événements déjà publiés ?

S'il y en a, leur `user_id` pointe vers des comptes disparus. Deux options :
les réattribuer en base une fois les diffuseurs réinscrits, ou les laisser
sous le compte admin (ils restent visibles et modifiables par l'admin).

---

## 🤖 Assistant IA — import d'un événement depuis un lien

Sur la page **« Publie ton événement »**, tout membre connecté peut coller le **lien** d'un
événement (site web, billetterie…) **ou déposer une image** (affiche, capture d'écran). Une
fonction serverless récupère le contenu **côté serveur**, puis demande à un **modèle IA** de
structurer les infos ; le formulaire de publication est ensuite pré-rempli (le membre
relit, ajuste et publie — un événement de diffuseur reste en attente de validation).

- Code : `api/import-event.js` (fonction Vercel) + `lib/services/AIService.js` (fournisseur-agnostique) + carte « Assistant IA » en haut de la page de publication.
- **Pages web ouvertes** → bien. **Facebook / Instagram** → souvent bloqués (mur de connexion) : préfère une **capture d'écran**.
- Moteur par défaut : **OpenRouter** (modèle gratuit avec vision, voir `lib/services/providers/OpenRouterProvider.js`).
  Gemini reste disponible en alternative (`AI_PROVIDER=gemini`), mais **l'offre gratuite Gemini est bloquée pour les
  comptes UE / Royaume-Uni / Suisse** (429 dès la première requête) — OpenRouter n'a pas cette restriction car il
  interroge les modèles depuis ses propres serveurs.

### Activer (1 variable d'environnement)

1. Crée une clé **gratuite** sur **openrouter.ai** → *Keys* → *Create Key* (aucune carte bancaire requise).
2. Vercel → **Settings → Environment Variables** → ajoute `OPENROUTER_API_KEY` = ta clé.
3. Redéploie. Tant que la clé n'est pas définie, l'assistant renvoie un message d'erreur clair et le reste du site fonctionne normalement.

> Le catalogue gratuit d'OpenRouter tourne sans prévenir. Quand tous les modèles de `OPENROUTER_MODEL`
> échouent, l'assistant interroge le catalogue et reprend avec d'autres modèles gratuits du moment —
> il n'y a donc normalement rien à ajuster. `OPENROUTER_MODEL` ne sert plus qu'à imposer un modèle précis.

### Si la clé est refusée

⚠️ Un message « refusé » qui **nomme un modèle** ne vient pas de la clé : certains modèles gratuits
sont réservés à des applications précises (« is only available on agentic harnesses »). L'assistant
enchaîne alors tout seul sur le suivant — il n'y a rien à faire.

Quand le motif ne nomme aucun modèle, c'est bien la clé, et les deux cas ne se règlent pas au même endroit :

- **401 — clé refusée.** La valeur lue n'est pas (ou n'est plus) une clé valable. À vérifier dans l'ordre :
  la variable s'appelle bien `OPENROUTER_API_KEY` ; elle est cochée pour l'environnement **Production**
  (pas seulement *Preview*) ; **un redéploiement a eu lieu depuis** — une variable ajoutée ne s'applique
  qu'au déploiement suivant ; la clé existe toujours dans *Keys* sur openrouter.ai. Les guillemets et
  espaces autour de la valeur sont retirés automatiquement, ce n'est plus une cause possible.
  Si le message signale que la valeur ne commence pas par `sk-or-`, c'est qu'une autre clé a été collée.
- **403 — accès bloqué.** La clé est reconnue mais l'appel est refusé. Regarde les réglages de
  confidentialité du compte OpenRouter : les modèles gratuits exigent d'autoriser l'usage des données
  (*Settings → Privacy*), sans quoi aucun point d'accès ne correspond.

### Quel modèle a répondu ?

Le message de succès affiche le modèle retenu — il change d'un import à l'autre,
selon ce qui est disponible. C'est la première information à noter quand
l'extraction se trompe : tel modèle confond les dates, tel autre invente un lieu.

### Quotas et modèles de repli

Les modèles `:free` sont **partagés entre tous les utilisateurs d'OpenRouter** : un `429` signifie
souvent que le fournisseur en amont est momentanément saturé, et **pas** que le quota du compte est
épuisé. L'assistant essaie donc les modèles de `OPENROUTER_MODEL` **dans l'ordre** jusqu'à ce que
l'un réponde, puis, s'ils échouent tous, **les modèles gratuits du catalogue** (et seulement ceux qui
lisent les images quand une affiche est envoyée), en préférant les familles d'instruction éprouvées
— llama, qwen, mistral, gemma, deepseek… — aux modèles expérimentaux, qui tiennent mal une consigne
de format. Le format JSON est par ailleurs exigé du fournisseur lui-même (`response_format`) quand le
modèle le prend en charge, et redemandé sans lui sinon. Le message d'erreur affiché reprend le motif exact
renvoyé par OpenRouter, qui permet de distinguer les deux cas.

Limites de l'offre gratuite OpenRouter : **20 requêtes/minute** et **50 requêtes/jour** (ce plafond
journalier passe à 1 000 dès 10 $ de crédits achetés une seule fois). Attention, **les requêtes en
échec comptent aussi** dans le quota journalier.

> L'endpoint valide le **jeton de session Clerk** de l'appelant et vérifie que son
> e-mail est admin : l'assistant IA est **réservé à l'administrateur**.

### Suite du plan

La feuille de route (ce qui est fait, ce qui reste, la dette technique connue)
vit dans **`DEVELOPMENT_PLAN.md`** — c'est la seule source de vérité.

### Déploiement

Déployé sur **Vercel** (site statique `public/` + fonctions `/api`), sur `ebok.fr` ; `www.ebok.fr` et `event.ebok.fr` redirigent vers `ebok.fr`.

---

## 🎬 Intro (plan-séquence d'ouverture)

À la première visite de l'accueil, une animation d'une dizaine de secondes se joue
par-dessus le site : un tir en reculant du n°8 sur un playground posé devant l'hôtel
de ville de Montpellier, la caméra suit le ballon, monte à la verticale au-dessus du
vrai plan de la ville, et le terrain devient un point sur la carte de France, dont les
régions et les villes apparaissent. On arrive sur la carte :
un clic (ou « Entrer sur le site ») ouvre le site ; un clic sur une région ouvre
directement la recherche de cette région, sur sa carte.

- **Tout est dessiné par le code** (`js/intro.js`, dans un `<canvas>`) : ni vidéo ni image.
  Terrain aux cotes FIBA, carte reprise de `js/france-map.js`.
- **Plan de Montpellier** (`js/intro-montpellier.js`) : rues, bâtiments et le Lez autour
  de la place Georges-Frêche. Source : IGN, BD TOPO® (novembre 2026), Licence Ouverte 2.0
  — mention à conserver. Fichier généré, chargé seulement quand l'intro se joue.
- **Son** (`js/intro-son.js`) : rythme hip-hop lointain, « fwip » sourd du filet, aspiration puis écho d'autres terrains pendant l'ascension,
  tout généré par le code (aucun fichier audio). Les navigateurs interdisent le son avant un
  geste du visiteur : il démarre avec le bouton « Activer le son » (ou un toucher sur l'image).
- **Quand elle se joue** (`js/intro-boot.js`) : accueil seulement, première visite
  seulement (mémorisé dans le navigateur, clé `ebok-intro`), jamais si le visiteur a
  demandé à son système de réduire les animations. Bouton **Passer** et touche Échap.
- **La revoir** : lien « Revoir l'intro » du pied de page, ou `/?intro=1`.
- **Régler une image précise** : `/?intro=1&t=3.2` fige l'intro à 3,2 s.
- **La couper** : retirer d'`index.html` les balises `intro.css`, `intro-boot.js` et
  `intro.js` — le site fonctionne à l'identique.

---

## 🎨 Repères design

| | |
|---|---|
| Fond | `#17171A` (asphalte) |
| Texte | `#F3EEE2` (craie) |
| Accent | `#FF5722` (orange) |
| Titres | Anton · Corps : Work Sans · Labels : Space Mono |

Palette complète et code couleur par type d'événement : voir `EBOK_Event_Briefing.md`.

## 🧭 Idées / prochaines étapes (backlog)

- 🗺️ **Répertoire des terrains 3x3 & playgrounds de France** — recenser les playgrounds (comme il en existe déjà ailleurs) et les afficher sur la carte avec l'option « autour de moi ». Fort potentiel communautaire.
- 🙋 **« J'y vais »** — compteur de participants intéressés par événement (preuve sociale, prépare la billetterie).
- 📅 **Ajouter à mon agenda** — export .ics (Google/Apple Agenda).
- 🔔 **Alertes email** — « préviens-moi des events *type* près de *ville* » (nécessite un backend d'envoi : Cloud Functions + service mail type SendGrid).
- 💬 **Avis / discussion** — questions à l'organisateur avant l'event, avis sur les éditions passées (nécessite de la modération admin).
- 🎟️ **Billetterie / inscriptions** (plus tard) — liens type Ticketmaster avec commission.


---

## 🧰 Outils d'organisateur (V1, novembre 2026)

- **Inscription = demande** : un membre clique sur « S'inscrire » sur la fiche ;
  l'organisateur la **valide**, la **refuse** ou la met en **liste d'attente**
  (après un paiement, l'étude d'une candidature…). Seules les inscriptions
  validées occupent une place ; au-delà des places, les nouvelles demandes
  arrivent en liste d'attente.
- **Tableau de bord** (Mes événements › J'organise) : vues, favoris, inscrits ;
  catégories et commentaire **privés** ; documents demandés (image ou PDF)
  validés ou « à refaire » ; message groupé par statut et catégorie ;
  co-organisateurs invités par e-mail.
- **Liste des inscrits** : tri par colonne, cases à cocher, et actions groupées
  sur la sélection (valider, liste d'attente, refuser, ajouter / retirer une
  catégorie, valider les documents déposés, écrire, copier les e-mails,
  exporter, supprimer définitivement).
- **Événement privé** (réglage du tableau de bord) : non répertorié — absent de
  la carte, de la recherche, de l'agenda, des alertes, du plan du site et de
  Google (`noindex`), mais la fiche et les inscriptions restent accessibles par
  le lien. Repasser en public déclenche les alertes. La validation par l'équipe
  EBOK reste nécessaire.
- **Formulaire sur mesure** (Réglages) : une trentaine de questions types à
  cocher, rangées par thème (le joueur, profil et projet, santé, parents et
  autorisations, voyage et infos pratiques), et des questions libres (texte,
  choix unique, choix multiples, oui / non), chacune obligatoire ou non. Les
  cases d'accord (autorisation parentale, règlement) sont toujours
  obligatoires. Allergies, régime, traitement médical et blessures sont des
  **données sensibles** : jamais obligatoires, accord explicite du participant
  enregistré avec sa date.
- **Modèles par type d'événement** : Camp, Stage, Tournoi, Voyage, Détection
  (ou Vide). Ils pré-cochent les questions qui reviennent le plus dans les
  vrais formulaires d'inscription (synthèse de 23 formulaires Google Forms,
  Tally et sites de clubs, novembre 2026) et règlent équipe, repas et
  hébergement. Le modèle du type de l'événement s'applique tout seul à la
  première ouverture ; l'organisateur décoche, ajoute ses questions,
  enregistre. Logique serveur dans `lib/formulaire.js`, interface et modèles
  dans `public/js/formulaire.js`.
- **Équipes** : nom d'équipe + membres (minimum / maximum réglables).
- **Tarifs et options** : le participant choisit, le montant dû s'affiche ;
  l'organisateur suit le paiement (à payer, partiel, payé, offert, reçu) ;
  un bouton « Paiement reçu » le passe à « Payé » (montant dû) en un clic.
  **Informatif seulement : EBOK n'encaisse rien.**
- **Logistique des camps** : formule de repas (pension complète, demi-pension,
  externe…), pensionnaire ou externe, chambres / dortoirs et groupes
  attribués par l'organisateur (fiche d'un inscrit ou action groupée).
- **Jour J** (option) : liste à cocher, et si activé un **QR code** dans « Mes
  inscriptions » que l'organisateur scanne avec l'appareil photo de son
  téléphone (`/?pointage=…&e=…`, refusé à tout autre compte).
- **Tâche quotidienne** (`api/detection.js`, 9 h UTC) : rappel la veille aux
  inscrits validés (une seule fois), purge des documents 90 jours et des
  inscriptions / messages 365 jours après la fin de l'événement. La détection
  d'événements, elle, ne tourne que le lundi. Annuler une demande efface ses
  réponses, documents et suivi ; supprimer un événement efface ses inscriptions.
- **Exports** de la liste ou de la sélection en **Excel (.xlsx)**, **PDF** et
  CSV, fabriqués dans le navigateur sans bibliothèque (`public/js/exports.js`).
- **Serveur** : `lib/inscriptions.js`, servi par `api/events.js?r=insc` (pas de
  nouvelle fonction Vercel : le forfait en limite le nombre). Tables
  `event.inscriptions` et `event.insc_messages`, créées automatiquement.
  Nom et e-mail des inscrits lus chez Clerk (« zéro miroir »).
- **E-mails** (Resend, `RESEND_API_KEY`) : accusé de réception au participant,
  alerte à l'organisateur, décision au participant, invitation des
  co-organisateurs, messages groupés (API « batch »). Sans clé, rien ne part
  mais tout le reste fonctionne.
- **Documents** : déposés sur Vercel Blob dans `documents/`, à une adresse
  impossible à deviner, et listés seulement à l'organisateur et à ses
  co-organisateurs. Pas de certificat médical (données de santé). Côté
  juridique : CGU art. 4 bis (EBOK sous-traitant des organisateurs) et
  politique de confidentialité, § « Inscriptions ».
