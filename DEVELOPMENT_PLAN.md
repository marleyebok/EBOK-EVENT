# 🚀 EBOK — Plan de développement

> Feuille de route unique du projet. Le `README.md` décrit **comment ça marche**
> (architecture, variables d'environnement, déploiement) ; ce fichier décrit
> **ce qui reste à faire**. `EBOK_Event_Briefing.md` reste la référence produit
> et design (palette, types d'événements, ton).
>
> 🚦 **Avant d'ouvrir le site au public**, dérouler la checklist de lancement
> plus bas. Les points « Obligations légales » sont bloquants.

**Dernière mise à jour :** septembre 2026

---

## 📍 Où en est le projet

EBOK est **en ligne et fonctionnel**, avec un vrai backend. Ce n'est plus
un MVP statique.

**Pile technique**

| Couche | Choix |
|---|---|
| Front | HTML / CSS / JS pur, sans framework ni build |
| Base de données | **Neon** (Postgres serverless), schéma `event` |
| Comptes | **Clerk** (e-mail + Google) |
| Fichiers | **Vercel Blob** (affiches, galeries) |
| Hébergement | **Vercel** — statique `public/` + fonctions `/api` |
| Assistant IA | **OpenRouter** (Gemini en alternative) |

> ⚠️ **Firebase n'a jamais été utilisé.** Les anciennes versions de ce plan
> décrivaient une architecture Firebase qui n'a pas été retenue. Si tu croises
> encore ce mot quelque part, c'est une coquille à corriger.

**Produit autonome.** EBOK ne dépend d'aucune autre application : pas de
barre de navigation ni de pied de page partagés, pas de profil externe.

---

## ✅ Ce qui est fait

- [x] Découpage HTML / CSS / JS en modules
- [x] Base Neon + schéma créé automatiquement (`api/_lib.js` → `ensureSchema`)
- [x] Comptes Clerk : inscription, connexion, e-mail + Google, widget habillé aux couleurs du site
- [x] Rôles et droits vérifiés **côté serveur** : public / diffuseur / admin
- [x] CRUD événements complet + circuit de validation (`pending` → `approved`)
- [x] Compteurs de « curieux », favoris, profil membre
- [x] Profil diffuseur (`/compte/profil`) qui pré-remplit le formulaire de publication
- [x] Questionnaire de bienvenue à la première connexion : une question par carte,
      questions propres aux joueurs et aux structures, réseaux sociaux facultatifs
- [x] Affiches hébergées sur Vercel Blob + reprise des affiches stockées en base
- [x] Aperçu au partage et indexation par événement (`api/evenement.js` → Open Graph + schema.org)
- [x] Carte de France interactive, carte du monde pour l'étranger
- [x] Assistant IA d'import depuis un lien ou une image (réservé admin)
- [x] Autocomplétion de ville hors ligne (`cities-fr.js`) + repli sur la Base Adresse Nationale
- [x] Thème clair uniquement (mode nuit retiré le 25/11/2026)
- [x] Barre du haut compacte sur mobile et tablette (logo, loupe, +, menu) avec
      volet latéral : compte, navigation, favoris, mes événements,
      déconnexion
- [x] Échappement des données d'événement dans les rendus HTML (XSS stocké)
- [x] **Refonte visuelle (11/2026)** — titres en Impact (repli Anton), texte en
      Archivo, dates en JetBrains Mono « tableau de marque » ; accueil avec barre
      de recherche en langage courant (type, ville, région, mois, nom
      d'événement), carte et filtres dans un même tableau, effet scan de la
      carte (à l'arrivée puis à chaque filtre), À la une sur fond bordeaux à
      petits ronds, agenda des prochains événements ; emojis remplacés par des
      icônes au trait. Maquettes et captures : `maquettes/unslop/`.
- [x] L'intro animée ne se joue plus d'elle-même : seulement via « Revoir
      l'intro » en pied de page (`/?intro=1`).

- [x] **Fiche joueur** *(28/11/2026)* — dans « Mon profil » : naissance,
      sexe, catégorie, taille, poste, niveau, tenue, club, licence, parcours,
      sélections, lien highlights, téléphone, responsable légal, contact
      d'urgence (`public/js/fiche-joueur.js`, nettoyée côté serveur par
      `joueurPropre`, lib/formulaire.js). Elle pré-remplit les formulaires
      d'inscription (questions types) ; après une inscription, case pour
      mettre la fiche à jour. Aucune donnée de santé dans la fiche.
- [x] **Fiche organisateur + « Je suis »** *(28/11/2026)* — en tête de
      « Mon profil », Joueur / Organisateur / Autre (`profile.espace`, déduit
      du rôle d'inscription par défaut) affiche la fiche joueur, la fiche
      organisateur ou les deux. Fiche organisateur : structure, téléphone,
      e-mail, site, Instagram, LinkedIn, salle habituelle (nom, adresse,
      ville) ; à la publication, case « Pré-remplir avec ma fiche
      organisateur » (cochée d'office) qui remplit contact + lieu, et les
      vide si on la décoche (`public/js/fiche-orga.js`).

---

## 🔁 Bascule vers ebok.fr (10/11/2026)

La marque devient **EBOK** (« L'agenda du basket ») et le site passe de
`event.ebok.fr` à **`ebok.fr`**. Marche à suivre complète :
`BASCULE_EBOK_FR.md`.

- [x] `ebok.fr` et `www.ebok.fr` branchés sur le projet Vercel (DNS déjà
      correct chez OVH) ; `www` redirige vers `ebok.fr`.
- [x] Code : « EBOK Event » → « EBOK », `event.ebok.fr` → `ebok.fr`
      (textes, pages légales, sitemap, robots, partage, alertes) ;
      redirection permanente `event.ebok.fr` → `ebok.fr` dans `vercel.json`.
- [x] Clerk : application renommée « EBOK », domaine → `ebok.fr` (vérifié :
      les requêtes venant de `https://ebok.fr` sont acceptées).
- [x] Google Cloud : origine `https://ebok.fr` autorisée, écran de
      consentement « EBOK ».
- [x] En ligne le 10/11/2026 ; `event.ebok.fr` (accueil compris) et
      `www.ebok.fr` redirigent vers `ebok.fr` (308).
- [x] Tests de connexion par le propriétaire (e-mail, Google, badge admin) : OK.
- [x] Clerk → Paths : URL d'accueil passée à `ebok.fr`.

## 🎯 Chantier en cours : passer Clerk en production

- [x] ~~Instance Clerk dédiée~~ — créée le 15/09/2026
      (`normal-shiner-4060.clerk.accounts.dev`). EBOK ne partage plus
      l'instance d'ebok.fr.
- [ ] **Passer cette instance en production** sur le domaine `event.ebok.fr` —
      clé `pk_live_…` posée dans le code (domaine technique `clerk.ebok.fr`) ;
      reste : DNS vérifiés dans Clerk, `sk_live_…` sur Vercel, mise en ligne
      (clés `pk_live_…` / `sk_live_…`). Tant qu'elle reste en développement,
      Clerk affiche un bandeau « development mode » et limite le nombre de
      comptes : **impossible d'ouvrir le site au public dans cet état.**

**⚠️ Même conséquence qu'un changement d'instance :** chez Clerk, l'instance de
production est **distincte** de celle de développement. Les comptes créés en
développement **ne passent pas** en production : leurs titulaires devront se
réinscrire, et leurs événements perdront le lien avec leur diffuseur. Les
droits admin se retrouvent seuls (reconnus par e-mail).

> 👉 **Tant qu'il n'y a aucun diffuseur inscrit, l'opération est gratuite.**
> Plus on attend, plus la réinscription coûte cher. Marche à suivre : README,
> « Passer en production » puis « Changer d'instance ».
>
> ⚠️ **Google en production :** l'instance de développement utilise des
> identifiants Google fournis par Clerk ; en production, il faut créer les
> siens (Google Cloud Console → client OAuth « Application Web ») et les coller
> dans Clerk → SSO connections → Google. Sans eux, le bouton Google ne
> fonctionne pas.

---

## 🔜 Prochaines étapes

### 0. Outils d'organisateur — V1 *(codée le 24/11/2026 — lots A et B)*

> ✅ Fait : menu simplifié (Rechercher / Publier / Mes événements / Mon compte,
> barre du bas sur portable), page « Mes événements » (Favoris, Alertes, Mes
> inscriptions, J'organise), inscription depuis la fiche **validée par
> l'organisateur**, tableau de bord (statuts, catégories, commentaire privé,
> documents, messages groupés, réglages ; sélection, tri et actions groupées ;
> exports Excel, PDF et CSV), événement **privé** (accessible par lien seulement),
> co-organisateurs, question
> « outils EBOK » après publication (réponse visible dans l'administration).
> Voir README › Outils d'organisateur.
>
> ✅ Fait aussi (24/11/2026, phase 2) : **formulaire sur mesure** (questions
> types à cocher + questions libres texte / choix unique / choix multiples /
> oui-non), **inscription d'équipe** (nom + membres, minimum et maximum),
> **tarifs et options** avec suivi du paiement **informatif** (EBOK n'encaisse
> rien), **logistique des camps** (formule de repas, régime, pensionnaire ou
> externe, chambres / dortoirs, groupes), **pointage le jour J** en option
> (liste à cocher ou QR code scanné par l'organisateur), **rappel la veille**,
> et RGPD : accord explicite pour allergies / régime, effacement à
> l'annulation et à la suppression de l'événement, purge automatique
> (documents 90 jours, inscriptions et messages 365 jours après l'événement),
> CGU art. 4 bis (EBOK sous-traitant, art. 28) et politique de confidentialité
> (§ « Inscriptions »).
>
> Reste à faire :
> - documents **privés** côté stockage (aujourd'hui adresse impossible à
>   deviner, pas d'accès signé) ;
> - relecture juridique des textes (CGU art. 4 bis, confidentialité) ;
> - encadrants (rôle dans l'équipe d'un événement) et **évaluations /
>   détection** des joueurs ;
> - **sessions et planning** (créneaux, terrains) ; tournois : **poules,
>   matchs, résultats** ;
> - **formulaire intégrable** (iframe sur le site de l'organisateur) ;
> - **après l'événement** : questionnaire de satisfaction, photos,
>   réinscription en un clic à l'édition suivante ;
> - **statistiques organisateur** (demandes, taux de validation, présence,
>   clics par contact) ;
> - à terme, un **tableau de bord selon le type d'événement** : tournoi
>   (poules, résultats), camp (repas, groupes, logement), etc.

Idée du propriétaire (24/11/2026) : proposer aux organisateurs de **gérer leur
événement sur ebok.fr**, pas seulement de l'annoncer.

- [x] **La question après publication** — sur l'écran de confirmation, une
      fois le message « Ton événement est publié » affiché, demander :
      « Tu veux gérer ton événement sur ebok.fr ? Inscriptions, messages aux
      participants, documents » avec trois réponses : *Oui, ça m'intéresse* /
      *Plus tard* / *Non merci*. Une seule question, qui ne bloque rien.
      Enregistrer la réponse (par événement et par compte) pour **mesurer la
      demande** avant de construire, et pouvoir prévenir les « oui » quand la
      V1 sort. Garder le tutoiement du site.
- [ ] **Cadrer la V1** (à décider ensemble) — périmètre proposé, du plus simple
      au plus lourd :
  - [x] Liste des inscrits (formulaire d'inscription gratuit sur la fiche,
        export CSV pour l'organisateur)
  - [x] Messages de l'organisateur aux inscrits (e-mail groupé, sans
        messagerie instantanée au départ)
  - [x] Documents à fournir par les participants (autorisation parentale,
        règlement…), dépôt et suivi
  - [ ] Réservation **payante** : seulement avec un statut professionnel
        (voir section 7) — paiement, commission, CGV, rétractation
- [x] **Co-organisateurs** — le propriétaire d'un événement invite d'autres
      comptes (par e-mail) à le gérer avec lui. Rôles proposés : *propriétaire*
      (tout, dont supprimer l'événement et gérer l'équipe) et *co-organisateur*
      (inscrits, messages, documents, modification de la fiche). Droits vérifiés
      côté serveur, invitation révocable, trace de qui a fait quoi.
- [x] **Menu simplifié + page « Mes événements »** (maquette :
      `maquettes/unslop/mes-evenements.html`) — barre du haut : Rechercher,
      bouton « Publier un événement » **au centre**, Mes événements (pastille
      des alertes), puis bouton « Mon compte » à droite ; sur portable, barre
      en bas de l'écran Rechercher / + Publier / Mes événements, et « Mon
      compte » en haut à droite ; sur ordinateur, boutons du header à la
      forme du logo (coins haut gauche et bas droit arrondis, les deux autres
      carrés). Menu « Mon compte » — déconnecté : Créer un compte / Se
      connecter, et trois atouts (favoris, alertes, « Gère tes événements
      avec les outils EBOK ») ; connecté : profil, administration, thème,
      déconnexion. Page en quatre
      onglets : Favoris, Alertes, Mes inscriptions, J'organise (tableau de bord
      par événement : vues, favoris, inscrits, documents, co-organisateurs).
- [x] **Avant de toucher aux documents** — certificats médicaux et données de
      mineurs = données sensibles (RGPD) : base légale, durée de
      conservation, accès restreint à l'organisateur, mise à jour de la
      politique de confidentialité et des CGU.

### 1. Géolocalisation réelle *(prioritaire)*

Le filtre « autour de moi » repose encore sur un rayon approximatif.

> ℹ️ **À savoir avant de commencer :** `app.js` contient déjà la logique
> (`initGeoloc`, `setGeoUI`, `showGeoStatus`, le curseur de rayon), mais les
> éléments correspondants — `geoBtn`, `geoStatus`, `radiusFilter`,
> `radiusValue` — **n'existent pas dans `index.html`**. L'interface a été
> retirée sans le code. Tout est protégé par des `if(!el) return;`, donc rien
> ne casse : il reste à remettre l'interface et à brancher le calcul réel.

- [ ] Demander la position au navigateur et la mémoriser
- [ ] Stocker `latitude` / `longitude` sur chaque événement (les coordonnées des
      villes sont déjà dans `cities-fr.js` — la moitié du travail est faite)
- [x] Ville du membre et ses coordonnées, collectées au questionnaire de
      bienvenue (`ville`, `villeLat`, `villeLng`) — le point de départ du
      filtre « autour de moi » est donc déjà en base
- [x] Remplacer le rayon approximatif par la **formule de Haversine** *(recherche avancée et alertes, 26/11/2026)*
- [ ] Trier les résultats par distance réelle

### 2. Popularité des événements ✅

- [x] **Compteur public de favoris** — plutôt qu'un second bouton « Ça
      m'intéresse » à côté de « Enregistrer », qui aurait divisé le signal et
      fait hésiter, le favori existant SERT d'indicateur d'intérêt et son total
      devient public. Le total est calculé par la vue `event.events_lecture` et
      voyage avec la fiche : pas de requête supplémentaire. Masqué à zéro, et
      il bouge dès le clic sans attendre le serveur.
- [x] Afficher aussi le total dans le tableau de bord du diffuseur

### 3. Tableau de bord diffuseur & mesure d'audience

Les favoris et « Mes événements publiés » existent déjà, mais enfouis dans la
page « Mon profil ». Il faut en faire des destinations à part entière, et leur
adjoindre des statistiques exploitables par un organisateur.

- [x] **Compteurs sécurisés** — un visiteur n'est compté qu'une fois par jour et
      par événement (empreinte salée, non réversible, purgée à 7 jours) ; le
      paramètre `seed` envoyé par le navigateur, qui permettait de fixer un
      compteur à la valeur de son choix, est ignoré ; un garde-fou stoppe le
      comptage au-delà de 150 événements par visiteur et par jour.
- [ ] **Remettre à zéro les compteurs déjà gonflés** — décidé : on repart de
      zéro. Requête prête dans `scripts/reset-compteurs.sql`, à exécuter dans
      la console Neon (SQL Editor).
- [x] **Statistiques par événement** — onglet « Statistiques » du tableau de
      bord organisateur (25/11/2026) : vues, favoris ajoutés, demandes
      d'inscription et clics vers l'organisateur, jour par jour sur 7, 30 ou
      90 jours, avec l'évolution par rapport à la période d'avant, le détail
      par canal et le taux « sur 100 personnes qui ont vu ta fiche ». Mesure
      jour par jour à partir de la mise en ligne (le total des vues remonte
      plus loin).
- [x] **Comptage des clics sur les contacts.** *(fait le 25/11/2026 : appel,
      e-mail et Instagram comptés séparément)* Décision prise : **téléphone et
      e-mail sont masqués et révélés au clic** (ce qui bloque au passage les
      robots collecteurs de spam) ; **les réseaux sociaux restent affichés en
      lien direct**, mais tous les clics sont comptés. Cacher n'est pas
      nécessaire pour mesurer — c'est un choix séparé, justifié seulement pour
      le téléphone et l'e-mail.
- [x] **Modification d'un événement depuis le tableau de bord**
- [x] **Dupliquer un événement** *(25/11/2026)* — bouton « Dupliquer » pour
      l'organisateur (tableau de bord, fiche, profil) et pour l'admin
      (liste Administration, fiche). Copie « en attente » avec la même affiche,
      les mêmes infos, les mêmes réglages d'inscription et la même équipe, sans
      les inscrits ; la fenêtre de modification s'ouvre pour changer dates,
      lieu ou public. Route `POST /api/events?dupliquer=ID`.
- [x] **Modèles de formulaire d'inscription** *(25/11/2026)* — Camp, Stage,
      Tournoi, Voyage, Détection, tirés de l'analyse de 23 formulaires réels ;
      20 nouvelles questions types (sexe, licencié, années de pratique,
      clubs précédents, sélections, coach, motivations, vidéo, traitement,
      blessures, autorisation parentale, départ seul, droit à l'image,
      règlement, adresse, passeport, voyageurs, équipes engagées…).
- [x] **Documents d'inscription : EBOK, simple point de passage** *(26/11/2026)* —
      statuts En attente / Reçu / Validé / À refaire (posés par l'organisateur,
      même sans fichier), motif envoyé au participant pour « À refaire ».
      Fichiers dans un store Vercel Blob **privé à Paris** (`DOCS_READ_WRITE_TOKEN`),
      lus seulement par l'API (Voir / Télécharger, « Tout télécharger »),
      **effacés 14 jours après l'envoi** ; le listing garde statut et dates.
      E-mail quotidien à l'organisateur (nouveaux documents, effacement dans
      3 jours sans téléchargement). Code : `lib/documents.js`.
- [x] **Recherche avancée allégée** *(26/11/2026)* — « Sexe » et « Âge » (sans
      « Public — »), un seul calendrier « Date » (jour unique ou période, le
      même composant que sur l'accueil : `calendrierPeriode()` dans app.js).
      Le **niveau de jeu des événements est supprimé** partout : filtres,
      fiche, cartes, publication, modification, alertes, import en lot, IA.
      Restent : le niveau du joueur dans son profil, et la question
      facultative « Niveau » des formulaires d'inscription.
- [x] **Région déduite de la ville** *(25/11/2026)* — à la saisie (publication,
      modification, import IA) et côté serveur à chaque création ou
      modification (`lib/geo.js`, Base Adresse Nationale), en France
      uniquement. Le géocodage vérifie le nom de la commune et n'est plus
      tenté hors de France (fini les épingles d'Anderlecht à La Réunion).

### 3 bis. Alertes e-mail ✅

- [x] Page « Mes alertes » : régions, types, période, jusqu'à 10 par membre
- [x] Déclenchement à la **validation** d'un événement, pas à sa création
- [x] Envoi par Resend, désinscription par jeton sans connexion
- [x] Trace des envois : revalider n'envoie pas deux fois ; un envoi raté est rejouable
- [x] « Mes favoris » et « Mes alertes » sorties de « Mon profil » : pages à part
      entière dans la barre du haut et le volet mobile ; bouton « Créer une
      alerte » sur l'accueil et la recherche (11/2026)
- [x] Notification sur le site : « Repérés pour toi » + pastille dans le menu,
      indépendante de l'e-mail ; les publications directes de l'admin
      déclenchent aussi les alertes (11/2026)
- [ ] **Reste à faire par toi :** créer le compte Resend, configurer SPF/DKIM sur
      le domaine, et poser `RESEND_API_KEY` sur Vercel (voir README)

### 3 ter. Assistant IA d'import — ouvert aux organisateurs ✅

- [x] Testé sur de vraies affiches par l'admin : résultats jugés très bons.
- [x] **Ouvert à tout membre connecté** (9/11/2026), avec un quota de
      **5 imports par jour et par organisateur** (`AI_IMPORTS_PAR_JOUR`,
      table `event.ai_imports`) ; un import raté ne consomme pas le quota,
      l'admin n'a pas de limite.
- [x] Survivre à la saturation des modèles gratuits — repli automatique sur
      d'autres modèles gratuits du catalogue OpenRouter.
- [ ] **Si la saturation devient gênante** — créditer le compte OpenRouter de
      quelques euros (modèles payants, environ un centime par affiche). Décision
      à prendre au vu de l'usage réel.

### 3 quinquies. Publication en étapes ✅

- [x] Le formulaire de 30 champs est devenu un **parcours en cartes**
      (`public/js/create-wizard.js`) : départ (IA ou saisie), l'essentiel,
      voyage (si ce type), lieu, public, affiche, infos pratiques (facultatif),
      contact, récapitulatif. Barre de progression, contrôle à chaque étape
      (champs obligatoires, dates incohérentes, e-mail), **aperçu de la fiche
      en direct** sur ordinateur, et dans le récapitulatif sur mobile.
- [x] Après un import IA, direction le récapitulatif : tout se relit et se
      corrige d'un clic sur « Modifier ».

### 3 sexies. Détection automatique d'événements ✅ (premier jet)

Chaque lundi à 9 h UTC (10 h à Paris l'hiver, 11 h l'été), toutes les pages
surveillées (agenda de ligue, calendrier 3x3, page d'organisateur…) sont lues
par l'IA, en parallèle ; les événements de basket qu'elle
annonce sont créés **en attente**, avec le badge « 🤖 Détecté » et un lien
vers la source. Rien n'est publié sans validation.

- [x] Moteur `lib/detection.js` : extraction de plusieurs événements par page,
      filtres (titre, ville, date, à venir), empreinte anti-doublon (titre +
      date + ville), géocodage (Base Adresse Nationale), affiche jamais
      recopiée, 25 événements max par analyse. Tests : `npm run test:detection`.
- [x] Route `api/detection.js` + tâche Vercel hebdomadaire (`vercel.json` →
      `crons`, lundi 9 h UTC) : une analyse par source, lancées en parallèle,
      chacune dans son propre appel (limite d'une minute par appel).
- [x] **Sources ciblées** (10/11/2026) : circuit 3x3 FFBB (calendriers
      Superleague et Juniorleague, Opens de France), ligues Occitanie,
      Auvergne-Rhône-Alpes (Lyon), Île-de-France (Paris), Pays de la Loire
      (Nantes).
- [ ] **Play FIBA 3x3** — c'est là que sont inscrits tous les tournois
      « Open Start » ; le site est construit en JavaScript, il faudra passer
      par ses données plutôt que par la page.
- [ ] Comités départementaux du Rhône, de Paris et de Loire-Atlantique :
      sites à identifier.
- [x] Espace admin : ajouter / mettre en pause / retirer une page, « Analyser
      maintenant », dernier résultat de chaque page.
- [x] Un événement détecté puis supprimé (= refusé) ne revient jamais
      (table `event.detections`).
- [ ] **Constituer la liste des pages à surveiller** — les meilleures sont des
      pages d'agenda en HTML classique. Les pages construites en JavaScript
      (beaucoup de sites modernes, HelloAsso) sont lues vides : l'admin le voit
      dans le résultat (« page sans contenu exploitable »).
- [x] **Poser `CRON_SECRET`** sur Vercel (voir README) *(26/11/2026 ; sans lui, les tâches sont refusées)*.
- [ ] Plus tard : recherche web automatique (API de recherche, payante au-delà
      d'un quota) pour découvrir de nouvelles pages sans les saisir à la main.

### 3 septies. Ouverture francophone 🇫🇷🇧🇪🇨🇭🇨🇦 *(lancée le 10/11/2026)*

Positionnement : **l'agenda du basket francophone** (France, Belgique, Suisse,
Québec). Fait :
- Textes du site, CGU et image de partage passés en « basket francophone ».
- Liste des pays : France, puis groupe « Francophonie » (Belgique, Suisse,
  Canada, Luxembourg), puis les autres pays.
- L'IA (import et détection) renseigne le **pays** et la région au sens local
  (province belge, canton suisse, province canadienne).
- Détection : 5 sources ajoutées — Basketball Belgium, AWBB, 3x3 Masters de
  Bruxelles, Swiss Basketball (Swiss Tour 3x3), Basketball Québec.
  **À vérifier** après le premier passage : certaines pages peuvent être
  illisibles (JavaScript) ou trop générales.

- Accueil : compteur « 🏀 N events à venir » au-dessus du titre, qui
  **s'affiche tout seul à partir de 50 événements à venir** (seuil
  `COMPTEUR_SEUIL` dans `public/js/app.js`).

Reste à faire :
- [ ] Cartes dédiées Belgique / Suisse / Québec (pour l'instant ces événements
      vont sur la carte du monde) + filtres par pays.
- [ ] Géocodage hors France (la Base Adresse Nationale ne couvre que la France).
- [ ] Provinces / cantons dans les filtres et les alertes e-mail.
- [ ] Play FIBA 3x3 (play.fiba3x3.com) : tous les tournois Open Start y sont,
      mais le site est construit en JavaScript → intégration spécifique.
- [ ] Sources plus fines : comités provinciaux belges, associations cantonales
      suisses, régions de Basketball Québec.
- [ ] Juridique : vérifier avec un juriste la loi suisse (nLPD) et la loi 25 du
      Québec avant de communiquer activement dans ces pays.

### 4. Ajouter à mon agenda *(petit effort)*

- [x] Génération d'un fichier `.ics` (Google / Apple Agenda), côté navigateur *(bouton « Agenda » de la fiche, 26/11/2026)*

### 5. Répertoire des playgrounds 3x3 *(gros chantier)*

Recenser les terrains de France et les afficher sur la carte. Fort potentiel
communautaire, mais dépend de la géolocalisation.

- [ ] Entité « terrain » en base (distincte des événements)
- [ ] Affichage sur la carte + filtre « autour de moi »
- [ ] Contribution communautaire avec modération admin

> 💡 Les réseaux sociaux des membres (`socials`) sont collectés mais ne sont
> affichés nulle part côté public : ils attendent la brique « communauté ».
> Pour les structures, Instagram et LinkedIn sont recopiés dans le profil
> diffuseur et apparaissent donc sur les fiches événement.

### 6. Plus tard

- [x] **Alertes par ville + rayon** *(26/11/2026 : ville + 5 à 100 km, depuis la recherche ou le formulaire d'alerte)* — la zone se choisit aujourd'hui par région,
      ce qui reste large. Le rayon autour d'une ville demande les coordonnées
      des événements, donc le chantier géolocalisation.
- [ ] **Alertes par SMS** — écartées pour l'instant : environ 0,05 € par envoi,
      et surtout il faudrait vérifier le numéro par code, sans quoi la
      plateforme servirait à spammer des tiers.
- [ ] **Avis / discussion** — questions à l'organisateur, retours sur les
      éditions passées (demande de la modération)
- [ ] **Agent réseaux sociaux** *(idée validée, à construire)* — chaque
      semaine, préparer à partir des événements validés des posts Instagram
      (carrousel « les événements du week-end » par région, stories) et
      LinkedIn (ton plus pro, pour clubs et partenaires), dans le ton de la
      marque. D'abord des brouillons à valider ; publication automatique
      ensuite, une fois les accès API Instagram (Meta) et LinkedIn obtenus.
      Pré-requis : comptes Instagram et LinkedIn d'EBOK créés.

- [ ] **Vidéos tutos** *(idée notée le 10/11/2026)* — deux courtes vidéos
      pas à pas, au format vertical : « chercher un événement » et « créer un
      événement ». À faire avec la même méthode que la vidéo de présentation
      (captures réelles du site, plugin video-shotcraft), rythme lent.
- [ ] **Annuaire de coachs** *(idée mise de côté le 10/11/2026)* — un
      répertoire de coachs personnels, préparateurs physiques, etc., pour
      faire le lien entre joueurs et coachs : fiche par coach (spécialité,
      zone, public, contact), recherche par ville ou région, sur le modèle de
      la carte des événements. À cadrer avant de construire : qui peut
      s'inscrire, vérification des diplômes / cartes professionnelles,
      modération, et rester gratuit tant qu'il n'y a pas de statut
      professionnel (voir section 7).

### 6 bis. V2 — après la plateforme événementielle *(décidé le 28/11/2026)*

Priorité actuelle : la plateforme d'événements. Ces deux chantiers viennent
ensuite.

- [ ] **CV Basket** — page publique par joueur (`ebok.fr/joueur/prenom-nom`) :
      photo, poste, taille, catégorie, club, parcours saison par saison,
      highlights YouTube intégrés, événements EBOK suivis. Privée par défaut,
      rendue publique par le joueur, champ par champ. Mineurs : accord
      parental obligatoire pour la rendre publique ; jamais d'adresse, de
      téléphone ni d'école en public. Aucune note ni « niveau » calculé par
      EBOK (déclaratif uniquement). S'appuie sur la **fiche joueur** (déjà
      codée, voir « Ce qui est fait »).
- [ ] **Trade** — plateforme de rencontre et de projets : fiches club /
      équipe, coach et joueur ; un club cherche un meneur U18, un coach
      cherche un club, un joueur cherche un projet. À cadrer avant de
      construire : qui peut publier, vérification des clubs et des coachs,
      modération, protection des mineurs, messagerie ou simple mise en
      relation. Reprend l'idée de l'annuaire de coachs (section 6).

*Ajouté le 29/11/2026 (pistes, rien de décidé) :*

- [ ] **Slogan « Every where, every game »** — à décliner à côté de
      « Partout où ça game ! » (version internationale ? réseaux ?). Choisir
      où il apparaît avant de le poser sur le site.
- [ ] **Annuaire de professionnels du basket** *(solution dérivée, peut-être)*
      — trouver un coach pour du coaching individuel : préparateurs
      physiques, coachs de skills, entraîneurs. À cadrer : vérification des
      diplômes et cartes professionnelles, avis, prise de contact, mineurs.
      Proche de **Trade** ; décider si c'est une rubrique d'EBOK ou un
      produit à part.
- [ ] **EBOK Mercato** *(peut-être)* — la vitrine des **CV sportifs** :
      les joueurs publient leur CV Basket, les clubs et coachs le consultent.
      Prolonge **CV Basket** et **Trade** ; mêmes garde-fous (privé par
      défaut, accord parental pour les mineurs, rien de calculé par EBOK).

### 7. Offres payantes — *seulement avec un statut professionnel*

> 🧭 **Décision du 9/11/2026 : démarrage sans statut professionnel.** EBOK
> est édité par un particulier, à titre non professionnel et **entièrement
> gratuit** (CGU, article 7). Toute mention de vente a été retirée du site.
> Rien de ce qui suit ne doit être remis en ligne avant d'avoir créé une
> structure (micro-entreprise envisagée) **et** mis à jour les CGU :
> identité de l'éditeur, SIRET, prix, droit de rétractation, médiateur de la
> consommation.

Idées mises de côté, déjà esquissées dans le code par le passé :

- [ ] Mise en avant payante sur le site (bandeau « à la une »)
- [ ] Story ou publication Instagram sponsorisée
- [ ] Campagne e-mail ciblée — sélection des destinataires en réutilisant la
      mécanique de correspondance des alertes (`lib/alertes.js`)
- [ ] Vente d'espaces publicitaires
- [ ] Billetterie / inscriptions — avec commission

---

## 🚦 Avant le lancement public

Checklist de mise en ligne. Les cases déjà cochées l'ont été après vérification
dans le code — le reste est à faire.

### ⚖️ Obligations légales *(bloquant — ne pas lancer sans)*

- [x] ~~Page « Politique de confidentialité » (RGPD)~~ — `public/confidentialite.html`,
      servie sur `/confidentialite`. Décrit les données réellement collectées,
      les bases légales, les durées de conservation, les sous-traitants (Vercel,
      Neon, Clerk, Resend, OpenRouter) et les droits RGPD.
- [x] Page Administration dédiée, import de lot, affiliation d'un événement à un compte
      d'organisateur (12/11/2026). Voir README (« La page Administration ») et `IMPORT_LOT.md`.
- [x] Statistiques de l'administration : visiteurs, fiches consultées, favoris, membres, événements, évolution
      semaine / mois / année (12/11/2026). La mesure des visites est décrite dans la politique de
      confidentialité. **Texte à faire relire** (mesure d'audience maison, sans cookie).
- [x] Signalements d'erreur sur les fiches (12/11/2026) : décrits dans la politique
      de confidentialité (collecte, base légale, durées). **Texte à faire relire.**
- [x] ~~Page « Conditions générales d'utilisation »~~ — `public/cgu.html`, servie
      sur `/cgu`. Les **mentions légales** y figurent en article 1.
- [x] ~~Lien vers ces pages dans le pied de page~~
- [x] ~~Mentions légales adaptées à un éditeur **particulier non
      professionnel**~~ (9/11/2026) — l'éditeur garde l'anonymat permis par la
      LCEN, son identité étant communiquée à l'hébergeur. Plus de SIRET, de TVA
      ni de médiateur : ils ne s'imposent qu'avec une activité commerciale.
- [x] ~~Région de la base Neon~~ — Londres (`aws-eu-west-2`), couverte par la
      décision d'adéquation UE du Royaume-Uni.
- [x] ~~Adresses des hébergeurs~~ (9/11/2026) — recopiées des pages
      officielles : `vercel.com/legal/terms` (Vercel Inc., qui ne publie pas
      de téléphone : renvoi vers son support) et `databricks.com/legal/mcsa`
      (Neon, LLC appartient à Databricks, Inc.). Plus aucun `[À COMPLÉTER]`.
- [ ] **Faire relire par un juriste** avant le lancement public. Les pages sont
      rédigées à partir de ce que le code fait réellement, ce qui est la partie
      difficile — mais une relecture professionnelle reste nécessaire, en
      particulier sur l'accueil des mineurs et l'anonymat de l'éditeur.
- [ ] **Le jour d'une première offre payante** — créer d'abord le statut,
      puis réécrire les CGU (identité de l'éditeur, SIRET, prix, rétractation,
      médiateur). Voir « 7. Offres payantes ».
- [ ] **Bandeau cookies** — à calibrer une fois l'outil de mesure choisi. Les
      cookies de Clerk sont *strictement nécessaires* (pas de consentement
      requis) ; un outil de mesure sans cookie (voir plus bas) évite le bandeau
      de consentement. À trancher avec le point « Mesure d'audience ». En
      l'état, la politique de confidentialité affirme qu'aucun traceur tiers
      n'est utilisé : **elle devra être mise à jour en même temps.**

### 🔎 Référencement & partage

- [x] **Titre et description** — présents, et **personnalisés par événement**
      (`api/evenement.js` injecte titre, description, Open Graph et
      schema.org/Event)
- [x] **Favicon** — SVG + PNG + icône Apple, en place
- [x] ~~**Image de partage réseaux sociaux**~~ — `assets/og-image.jpg`
      (1200 × 630), utilisée par l'accueil et, en repli, par les fiches sans
      affiche ; `twitter:card` passe à `summary_large_image`.
- [x] ~~**`robots.txt`**~~ — `public/robots.txt`, exclut `/compte/` et `/api/`.
- [x] ~~**`sitemap.xml`**~~ — généré à la demande par `api/sitemap.js` depuis
      les événements validés. **Reste à faire par toi :** le déclarer dans
      Google Search Console (voir ci-dessous).
- [ ] **Google Search Console** — ajouter `ebok.fr` (vérification par
      enregistrement DNS TXT chez OVH), puis y déclarer
      `https://ebok.fr/sitemap.xml`. Sans ça, Google découvre les fiches
      beaucoup plus lentement.

### ⚡ Performance & accessibilité

- [ ] **Poids des pages** — `cities-fr.js` pèse **244 Ko** et `france-map.js`
      **88 Ko**. `cities-fr.js` est déjà chargé à la demande ; vérifier que rien
      d'autre ne bloque le premier affichage.
- [x] **Compression des images** — *(affiche de démo supprimée le 26/11/2026)* `demo-ligue-c.jpg` fait 136 Ko et les trois
      favicons 64 Ko à eux seuls. Les affiches déposées sont déjà compressées à
      l'envoi (`compressImage`, 1200 px / qualité 0.8) ✅, mais servir aussi du
      **WebP** allégerait nettement.
- [ ] **Contraste** — à mesurer au contrastomètre. `--chalk-dim` (#ACA79A) sur
      `--asphalt` (#17171A) passe, mais les petits textes gris du thème clair
      sont à vérifier (viser AA : 4.5:1).
- [x] **Textes alternatifs** — toutes les balises `<img>` du HTML ont un `alt`.
      Reste à vérifier celles générées en JS (affiches, galeries).
- [x] **Site responsive** — 14 requêtes média, testé sur mobile. À revalider
      après chaque nouvelle page.

### 🛡️ Robustesse & confiance

- [x] **API hors du front** — déjà le cas : aucune clé secrète dans le
      navigateur, tout passe par les fonctions `/api`. Seule la clé Clerk
      *publishable* est exposée, et c'est son usage prévu.
- [x] ~~**En-têtes de sécurité**~~ — HTTPS et HSTS assurés par Vercel ;
      `vercel.json` ajoute `X-Content-Type-Options`, `Referrer-Policy`,
      `X-Frame-Options`, `Permissions-Policy`.
- [x] **Passer la Content-Security-Policy en mode bloquant** *(26/11/2026)* — elle est posée en
      `Content-Security-Policy-Report-Only` : le navigateur signale les
      écarts dans sa console sans rien bloquer. Après une semaine sans
      signalement (connexion, Google, publication avec affiche, autocomplétion
      de ville), renommer l'en-tête en `Content-Security-Policy`.
- [x] ~~**Page 404 personnalisée**~~ — `public/404.html`, aux couleurs du site.
- [x] **Liens cassés** *(vérification automatique : `GET /api/detection?tache=liens` avec le secret des tâches, 26/11/2026)* — à passer au crible avant lancement, y compris les liens
      externes des diffuseurs (site, Instagram).
- [x] ~~**Validation des formulaires**~~ — le parcours de publication vérifie
      chaque étape avec des messages clairs (obligatoires, e-mail, dates).
      Reste le formulaire de modification d'un événement (fenêtre admin).
- [x] **Anti-spam** *(limite de 5 créations par jour et par compte, 26/11/2026)* — ⚠️ rien aujourd'hui. La publication exige un compte et
      passe en modération, ce qui limite déjà beaucoup les dégâts. À renforcer
      si besoin : limitation du nombre de publications par compte et par jour.
      Voir aussi `/api/views`, en écriture ouverte (cf. dette technique).
- [x] **Mesure d'audience** *(script Vercel Web Analytics posé le 26/11/2026 — à activer dans Vercel → Analytics)* — rien aujourd'hui. **Recommandation :** Vercel Web
      Analytics ou Plausible — sans cookie, donc **pas de bandeau de
      consentement** et conformes RGPD. Google Analytics imposerait le bandeau.

### 🎨 Finitions

- [x] ~~Barre du haut sur mobile~~ — refaite : une seule rangée, plus de
      chevauchement, plus de navigation défilante à l'horizontale
- [x] ~~Remplacer le logo~~ — fait : `logo.png` et les déclinaisons du favicon
      sont générés depuis les fichiers d'origine (`*-source.png`, conservés
      comme masters dans `public/assets/`).
- [x] ~~Refondre le pied de page~~ — fait : quatre rubriques en colonnes
      (présentation, Le site, Mentions légales, Contact) sur un fond distinct,
      chaque titre souligné d'un filet orange. Les rubriques légales sont
      annoncées avec la mention « bientôt » tant que les pages n'existent pas :
      pas de lien mort. Une cinquième colonne « Suivez-nous » est prête et
      masquée tant que `RESEAUX_EBOK` (dans `public/js/app.js`) est vide.
- [x] ~~**Contact**~~ — l'adresse n'est plus écrite dans le HTML de
      l'accueil : elle est reconstituée au clic (`initContactFooter`). Elle
      reste en clair dans les CGU et la politique de confidentialité, où la loi
      demande un contact joignable.
- [x] **Créer les comptes Instagram et LinkedIn** *(26/11/2026 : liens dans le pied de page et dans les données structurées)*, puis coller les adresses des
      profils dans `RESEAUX_EBOK` (`public/js/app.js`) : la rubrique
      « Suivez-nous » du pied de page apparaît alors toute seule. Une adresse
      laissée vide masque sa ligne, les deux vides masquent la rubrique.

> 🚫 **Règle :** aucun lien ni aucune mention renvoyant vers un autre site.
> EBOK se présente comme un produit seul, sur `ebok.fr` (depuis le 10/11/2026). Les redirections après
> connexion sont verrouillées côté code (`redirectionOptions()` dans
> `public/js/clerk.js`) pour qu'un réglage du tableau de bord Clerk ne puisse
> pas envoyer un visiteur ailleurs.

### 🎯 Conversion

- [ ] **Un seul appel à l'action** — la barre du haut propose aujourd'hui
      « Se connecter », « S'inscrire » et « Publier un événement ». Décider ce
      qu'on attend d'un premier visiteur et hiérarchiser en conséquence.

---

## 🛡️ Audit de sécurité (11/11/2026)

Corrigé :

- [x] **Injection de script par la galerie photo** — la visionneuse affichait
      l'adresse et la légende d'une photo sans les échapper : un diffuseur
      pouvait faire exécuter du code chez quiconque ouvrait la photo, admin
      compris.
- [x] Nom du membre échappé dans la barre du haut et la page profil.
- [x] Import IA et détection : chaque redirection est revérifiée, les adresses
      internes sont jugées sur l'adresse résolue (plus sur le nom), et une page
      de plus de 5 Mo est abandonnée.
- [x] Titre d'événement contenant « $ » : ne peut plus casser sa page de partage.
- [x] `undici` mis à jour (failles connues).

Reste à faire :

- [x] **Poser `CRON_SECRET`** sur Vercel *(26/11/2026)* : sans elle, n'importe qui pouvait
      déclencher la détection hebdomadaire (au plus une fois par 20 h et par
      source, rien n'est publié, mais chaque analyse consomme l'IA).
- [x] **Rendre la CSP bloquante** *(26/11/2026)* (`Content-Security-Policy` au lieu de
      `-Report-Only` dans `vercel.json`) après un test complet de connexion
      Clerk : c'est le filet qui aurait neutralisé la faille de la galerie.
- [x] Limiter côté serveur la taille d'une fiche événement *(300 Ko, 5 créations par jour, 26/11/2026)* et d'un profil, et
      le nombre de fichiers déposés par membre (aucun plafond aujourd'hui).
- [ ] Limitation de débit sur `/api` (pare-feu Vercel).
- [ ] Compteur de vues : l'empreinte inclut le navigateur déclaré, on peut donc
      le gonfler en changeant cette valeur.
- [ ] Activer « Secret scanning » et « Push protection » sur le dépôt GitHub
      (public) ; `zod` vulnérable via `@vercel/blob`, à mettre à jour dès qu'une
      version corrigée existe.
- [ ] *(à faire par toi : supprimer le projet Firebase dans la console Google)* Ancienne clé web Firebase visible dans l'historique Git (script de
      migration supprimé) : vérifier que l'ancien projet Firebase est fermé ou
      que ses règles interdisent tout accès anonyme.

## 🛡️ Check-up avant lancement public (27/12/2026)

Vérifié sans anomalie : chaque route d'administration refuse un visiteur
anonyme (403/401), les tâches planifiées exigent `CRON_SECRET`, aucun fichier
interne n'est servi (`.env`, `.git`, `package.json` → 404), CSP bloquante, HSTS,
Clerk en production (captcha, mot de passe de 15 caractères, verrouillage après
10 essais), aucune erreur serveur sur 7 jours, store privé des documents branché.

Corrigé :

- [x] **Documents d'inscription** : l'adresse déposée n'était vérifiée que sur
      « un store Vercel quelconque ». Un participant pouvait y mettre une page
      web hébergée chez lui, servie ensuite sous ebok.fr à l'organisateur.
      Seuls nos deux stores sont acceptés, et seuls images et PDF sont servis.
- [x] **Invitations de co-organisateurs** : n'importe quel compte pouvait faire
      envoyer par EBOK des e-mails à des adresses quelconques, depuis une fiche
      même en attente. Désormais : fiche validée seulement, 10 par jour et par fiche.
- [x] Profil limité à 200 Ko, 500 favoris au plus.
- [x] Fenêtres Clerk (connexion, inscription, compte) **en français**.
- [x] Pastille « Places dispo » de la fiche lisible (contraste 1,9 → 5,6) ;
      bouton du compte nommé pour les lecteurs d'écran.

Reste à faire :

- [ ] Dépendances : `npm audit` signale `cross-spawn` (faille Windows seulement)
      et `zod` (déni de service sur des données qu'EBOK ne lui passe pas), tous
      deux via `@vercel/blob`. Sans effet ici ; passer à `@vercel/blob@3` plus tard.
- [ ] Suppression d'un compte depuis Clerk : profil, alertes et inscriptions
      restent en base (aucun webhook). À traiter à la main sur demande, ou par
      un webhook Clerk `user.deleted`.
- [ ] Liste publique : expose des champs internes sans danger (`importe`,
      `interetOutils`, `prevenu`). À filtrer.
- [ ] Clerk : désactiver la création d'organisations (inutilisée) et bloquer
      les adresses jetables.

## 🧹 Dette technique connue

| Sujet | Détail | Urgence |
|---|---|---|
| `public/js/app.js` | 144 Ko dans un seul fichier. À découper par domaine (carte, filtres, publication, compte, admin) avant qu'il ne devienne intenable. | moyenne |
| Compteurs hérités | Les valeurs déjà en base ont démarré à 120 par événement et ont pu être manipulées avant la sécurisation. À remettre à zéro si elles doivent servir d'argument commercial. | moyenne |
| Liste publique | `LIMIT 1000` en dur, sans pagination. Suffisant aujourd'hui ; à revoir vers quelques centaines d'événements. | basse |
| `api/migrate-posters.js` | Migration ponctuelle data-URI → Blob. Supprimable une fois qu'il ne reste plus d'affiche en base (le mode `?dry=1` permet de le vérifier sans rien écrire). | basse |
| Aucun test | Le projet n'a aucun test automatisé. Les régressions se voient en production. | à décider |

---

## 🔒 Règles à ne pas enfreindre

- **Jamais** de `sk_…`, de `DATABASE_URL` ni de clé d'API dans le code ou dans
  une conversation. Ces valeurs vivent dans les variables d'environnement Vercel.
- La clé Clerk **publishable** (`pk_…`) est publique : sa place est bien dans
  `public/js/clerk.js`.
- Les droits se vérifient **côté serveur**, dans `/api`. Un contrôle côté
  navigateur est un confort d'affichage, jamais une sécurité.
- Toute donnée saisie par un membre est **échappée** avant d'être injectée dans
  du HTML (cf. `esc()` dans `app.js`).
- « Zéro miroir » : l'e-mail et le nom réel sont lus en direct depuis Clerk,
  jamais recopiés en base.

---

## 🛠️ Commandes utiles

```bash
npm start                  # serveur local sur http://localhost:8080
npx vercel dev             # idem, avec les fonctions /api (nécessite les variables d'env)
npm run clerk:check        # vérifie que l'instance Clerk est bien configurée
node --check public/js/app.js   # contrôle de syntaxe rapide
```

> Le site est **statique** : pas d'étape de build, pas de bundler. Un fichier
> modifié est actif au rechargement de la page.
