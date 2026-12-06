# Carrousels Instagram de lancement

Trois carrousels avec la même identité visuelle (format 4:5, 1080×1350), à publier
avant la diffusion du site, **dans cet ordre** : sur la grille du profil, les trois
couvertures bordeaux se suivent (1/3, 2/3, 3/3).

| Ordre | Carrousel | Slides | Fichiers |
|---|---|---|---|
| 1 | Présentation générale | 6 | `png/a-01.png` → `a-06.png` |
| 2 | Joueurs | 7 | `png/b-01.png` → `b-07.png` |
| 3 | Organisateurs | 7 | `png/c-01.png` → `c-07.png` |

Pour poster dans l'ordre 1, 2, 3 de gauche à droite sur la grille : publier
**d'abord le 3 (Organisateurs), puis le 2, puis le 1** (le plus récent s'affiche en premier).

Aperçus : `planche-a.png`, `planche-b.png`, `planche-c.png`.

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
```

## Légendes

### 1. Présentation générale

L'agenda du basket français est en ligne 🏀

Tournois, camps, stages, 3x3, détections : tous les events basket sur une seule carte de France, et déjà plus de 90 en ligne.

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

Exemple : COURCUTS Showcase, la détection U15 à U21 des 2 et 3 janvier à Bordeaux.

Gratuit, sur ebok.fr, lien en bio.

#basket #basketball #basketfrance #tournoibasket #campbasket #detectionbasket #stagebasket #3x3 #ebok

### 3. Organisateurs

Clubs, coachs, organisateurs : ton affiche suffit pour publier ton event.

▪ Envoie ton affiche ou ton lien, l'IA remplit la fiche
▪ Tu relis, tu publies : ton event apparaît sur la carte, dans la recherche et dans les alertes des joueurs
▪ Les inscriptions arrivent dans ton espace, tu valides et tu suis les paiements
▪ Un message à tous tes inscrits en un envoi
▪ Le jour J, pointage au QR code, rappel automatique la veille, export Excel, PDF ou CSV

Gratuit, sans abonnement. Publie ton premier event sur ebok.fr, lien en bio.

#basket #basketball #organisateur #tournoibasket #campbasket #stagebasket #detectionbasket #3x3 #basketfrance #ebok
