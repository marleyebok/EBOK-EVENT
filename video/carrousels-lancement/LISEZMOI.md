# Lancement Instagram : vidéo + 2 carrousels

| Ordre | Post | Contenu | Fichiers |
|---|---|---|---|
| 1 | Vidéo de lancement (Reel, 42 s) | Présentation générale | `../livraison/EBOK-lancement-video.mp4` |
| 2 | Carrousel Joueurs | 8 slides | `png/b-01.png` → `b-08.png` |
| 3 | Carrousel Organisateurs | 8 slides | `png/c-01.png` → `c-08.png` |

Les slides `a-*` (ancien carrousel « Présentation ») sont remplacées par la vidéo.

Couvertures : 5 pistes pour distinguer Joueurs et Organisateurs dans `maquettes/`
(aperçu : `maquettes/planche-maquettes.png`).

**Couverture retenue : `png/b-01-V5.png` = `png/c-01-V5.png`** (la même pour les deux ; à publier à la place de `b-01` et `c-01`, gardées, comme les V2 à V4) :
la carte de l’intro du site avec les 10 villes qui vibrent, « Partout où ça game ! » et « EBOK.FR » dans un cadre bordeaux à la forme du logo.

Aperçus : `planche-b.png`, `planche-c.png`.

## Identité visuelle

- Couleurs du site : crème `#F1EDE4`, sable `#E7DFCF`, encre `#211F1B`, bordeaux `#9B1C2C`.
- Titres en Unbounded, texte en Archivo, repères en JetBrains Mono ; « Partout où ça game ! »
  dans la typo tag du site, seulement sur la dernière slide.
- Signature : le petit carré bordeaux des épingles de la carte (compteur, puces).
- Couvertures bordeaux, slides intérieures crème, vraies captures du site annotées.

## Captures

- `captures/l-home.png`, `captures/l-fiche.png` : ebok.fr en direct le 6 décembre 2026
  (93 événements en ligne, fiche COURCUTS Showcase).
- Le reste vient de `../remotion/public/v5/` (mêmes écrans que les vidéos). Les outils
  organisateur montrent un camp de démo fictif, signalé sur les slides concernées.

## Refaire les images

```bash
python3 generer.py && node rendre.cjs && python3 planche.py
python3 maquettes.py && node rendre.cjs maquettes
```

## Légendes

### 1. Vidéo de lancement

L'agenda du basket français est en ligne 🏀

Tournois, camps, stages, 3x3, détections : tous les events basket sur une seule carte de France, avec des dizaines d'events déjà référencés.

Tu joues ? Trouve ton prochain event près de chez toi.
Tu organises ? Publie le tien en envoyant simplement ton affiche.

C'est gratuit, et rien à télécharger : ebok.fr, lien en bio.

Partout où ça game !

#basket #basketball #basketfrance #tournoibasket #campbasket #stagebasket #detectionbasket #3x3 #ebok

### 2. Joueurs

Joueurs, joueuses, parents : votre prochain tournoi est peut-être à côté de chez vous.

Sur EBOK :
▪ tu cherches par mot, par ville ou par date
▪ tu explores la carte de France des events
▪ tu as toutes les infos sur une fiche : dates, lieu, prix, catégories, places
▪ tu t'inscris en direct, ta fiche joueur remplit le formulaire
▪ tu crées une alerte et tu es prévenu dès qu'un event te correspond
▪ tu retrouves tes inscriptions, tes favoris et tes alertes dans ton compte, avec ton QR code d'entrée pour le jour J

Exemple : COURCUTS Showcase, la détection U15 à U21 des 2 et 3 janvier à Bordeaux.

Gratuit, sur ebok.fr, lien en bio.

#basket #basketball #basketfrance #tournoibasket #campbasket #detectionbasket #stagebasket #3x3 #ebok

### 3. Organisateurs

Clubs, coachs, organisateurs : ton affiche suffit pour publier ton event.

▪ Envoie ton affiche ou ton lien, l'IA remplit la fiche
▪ Tu relis, tu publies : ton event apparaît sur la carte, dans la recherche et dans les alertes des joueurs
▪ Les inscriptions arrivent dans ton espace, tu valides et tu suis les paiements
▪ Autorisation parentale, droit à l'image : les familles déposent les documents en ligne, tu les valides
▪ Un message à tous tes inscrits en un envoi
▪ Le jour J, pointage au QR code, rappel automatique la veille, export Excel, PDF ou CSV

Gratuit, sans abonnement. Publie ton premier event sur ebok.fr, lien en bio.

#basket #basketball #organisateur #tournoibasket #campbasket #stagebasket #detectionbasket #3x3 #basketfrance #ebok
