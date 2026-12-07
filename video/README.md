# Vidéos EBOK

Tout le travail vidéo (Instagram et présentation). Ce dossier ne sert pas au
site : il est exclu des déploiements Vercel (`.vercelignore`).

## `livraison/` — les vidéos finales

| Fichier | Contenu |
|---|---|
| `EBOK-lancement-video.mp4` | **Vidéo de lancement** (Reel 9:16, 42 s, voix « Hugo », fin sur l'intro du site) — composition `V5Lancement` |
| `presentation/EBOK-presentation-FINALE.mp4` | **Vidéo de présentation retenue** (Reel 9:16, 52 s, voix grave « Sid ») |
| `presentation/anciennes/` | Versions précédentes (v1 voix Hugo, v2, v3) |
| `ebok-1-lancement-*.mp4` | Vidéo 1 « Lancement » : voix + musique / musique / sans musique |
| `ebok-2-trouver-*.mp4` | Vidéo 2 « Trouver un event » (COURCUTS Showcase) |
| `ebok-3-organisateurs-*.mp4` | Vidéo 3 « Organisateurs » |
| `couverture-1/2/3.png` | Couvertures des 3 Reels |
| `legendes-instagram.md`, `scripts-voix-off.md` | Légendes et textes des voix off |

Son : -14 LUFS (niveau Instagram), pics sous -1 dB.

## `remotion/` — le montage

Projet [Remotion](https://www.remotion.dev) (React → vidéo).

- `src/insta/kit.tsx` : briques communes (téléphone, titres, mots tamponnés, logo, sous-titres, son).
- `src/insta/V1Lancement.tsx`, `V2Trouver.tsx`, `V3Organisateurs.tsx` : les 3 Reels Instagram.
- `src/insta/V4Presentation.tsx` : la vidéo de présentation ; voix et minutage dans
  `pres-voix-sid.json` (voix grave) et `pres-voix.json` (voix Hugo).
- `public/v5/` : captures du site (`p-*.png` pour la présentation), affiches (`aff/`), logo.
- `public/audio/` : musiques et bruitages ; `public/voix/` : voix off assemblées.

Refaire un rendu :

```bash
cd video/remotion
npm install
npx remotion render src/index.tsx V4Presentation out/presentation.mp4 --props='{"bgm":true,"voix":true,"voixId":"sid"}'
```

Puis normaliser le son :

```bash
ffmpeg -i out/presentation.mp4 -c:v copy -af "loudnorm=I=-14:TP=-2:LRA=11,aresample=192000,alimiter=limit=0.7:attack=1:release=50:level=false,aresample=48000" -c:a aac -b:a 192k -movflags +faststart EBOK-presentation.mp4
```

## `carrousels-lancement/` — carrousels Instagram Joueurs et Organisateurs

Voir `carrousels-lancement/LISEZMOI.md`.

## `captures/` — comment les écrans ont été faits

`intro/capture-intro.cjs` : capture l'intro animée de ebok.fr image par image
(`remotion/public/v6/intro/`, non versionné car lourd) pour la vidéo de lancement.

Scripts Playwright qui photographient le site (390×844, @3x) sur une copie locale
de la base : `presentation/capture.js` (accueil, carte, recherche, alerte,
publication IA, outils orga), `presentation/capture-fiche.js` (fiche COURCUTS),
`presentation/seed-camp.mjs` (camp de démo fictif pour les outils orga).
`capture/` et `capture3/` : scripts des vidéos 2 et 3. Ils ont été écrits pour
l'environnement de travail de Claude (chemins absolus, serveur local sur :8790) :
à adapter avant de les relancer ailleurs.

`presentation/audio/` : voix brutes ElevenLabs et sons Mixkit d'origine.

## Sources et droits

- Musiques et bruitages : [Mixkit](https://mixkit.co) (licence gratuite, usage commercial autorisé) —
  « Tonight » (Michael Ramir C.), « G Eazy NBA type » et « Basketball Training » (Arulo).
- Voix off et crissement de chaussure : ElevenLabs (voix « Hugo – Punchy French Creator »
  et « Sid – Dark, Low »). Compte gratuit = usage non commercial : passer à une offre
  payante (Starter) avant toute publication commerciale.
- Polices : Unbounded, Archivo, JetBrains Mono, Sedgwick Ave Display (Google Fonts, licence OFL).
- Démo « l'IA remplit ta fiche » : réponse de l'IA simulée avec les vraies infos de COURCUTS.
  Outils organisateur : camp de démo fictif (joueurs inventés).

## À faire plus tard

- **Carrousel « Joueurs »** (même principe que `carrousel-organisateurs/`) : sa **première image**
  reprend le design de la **dernière slide du carrousel organisateurs** (`slide-14` :
  « Partout où ça game ! » géant, logo + « L’agenda du basket », téléphone, sur le mur
  d’affiches bordeaux), adapté aux joueurs.
