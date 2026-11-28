# Le Carton d'Impro – guide de design pour le code (React Native / Android)

Les fichiers `*.dc.html` sont les maquettes (HTML statique, ouvrables dans un navigateur ; le `<script src="./support.js">` n'est pas fourni, le rendu de base reste lisible). Ce guide résume ce qu'il faut pour coder.

## Écrans (ordre du parcours)
| Fichier | Écran | Rôle |
|---|---|---|
| Accueil | Accueil | Logo, « Créer un match », accès Thèmes / Règles / Équipes / Paramètres |
| NouveauMatch | Nouveau match | Durée globale, catégories (liste + « + » champ libre, Libre par défaut, joueurs illimités), équipes, points optionnels |
| Pacing | Pacing du match | Temps global lançable, catégories réordonnables (glisser), thème par catégorie, bouton Caucus |
| PlacerTheme | Placer un thème | Feuille du bas : onglets « Ma banque » / « Créer à la volée » |
| Carton | Carton de thème | Nature (Mixte/Comparé) + catégorie en haut, thème en gros au centre, joueurs + durée en bas |
| Caucus | Caucus 20 s | Anneau de compte à rebours, puis bouton « Lancer le jeu » |
| Jeu | Jeu (chrono) | Chrono en très grand, Pause / Terminer, fautes discrètes |
| Themes | Thèmes & idées | Onglets Catégories / Sous-catégories / Favoris, grille d'icônes, « + » |
| NouveauTheme | Créer un thème | Thème, nature, catégorie, sous-catégorie, joueurs, durée, icône |
| Regles | Règles & gestes | Règles modifiables, gestes de faute, photos à ajouter |
| Equipes | Équipes | Nom, joueurs + numéros, compteur de fautes, points |
| Parametres | Paramètres | Vibrations (2 min, 1 min, 30 s, 10 s, fin), durée du caucus, catégories, apparence |
| Main | Présentation | Texte de présentation + architecture |

## Navigation
Barre du bas (4 onglets) : Accueil, Thèmes, Règles, Réglages. Équipes et Paramètres aussi depuis l'Accueil. Flux match : Accueil → Nouveau match → Pacing → (Placer un thème) → Caucus 20 s → Jeu → catégorie suivante.

## Couleurs
- Violet principal `#5B3DF5` (dégradé bouton `#7C5CFF → #5B3DF5`), violet foncé `#4C32C8`
- Lavande (fonds, pastilles) `#EDE9FE`, `#F1ECFF`, bord `#E4DBFF`
- Orange / ambre `#F59E0B` (caucus, logo)
- Vert jeu `#16A34A` / texte `#15803D`, rouge « en cours » `#E11D48`
- Équipes : bleu `#3B82F6`, orange `#F97316`
- Texte `#1B1740`, texte secondaire `#5A5780`, icône inactive `#8A86AD`
- Fond d'écran : dégradé `#F1ECFF → #FFFFFF → #F6F2FF`

## Typo, formes
- Titres chrono / thèmes : Space Grotesk 700 ; reste : Inter (400–700)
- Rayons : cartes 20, boutons 18, pastilles 999, écran 40
- Ombre carte : `0 8px 24px rgba(91,61,245,.10)`
- Cibles tactiles ≥ 44 px

## Règles métier à respecter
- Vibrations à 2 min, 1 min, 30 s, 10 s, puis vibration longue à la fin. Aucun son.
- Caucus : 20 s (réglable), puis bouton Jeu lance le chrono de la durée du thème.
- Catégorie par défaut : Libre. Nombre de joueurs : illimité par défaut.
- Thème : nature (Mixte/Comparé), catégorie, sous-catégorie, joueurs, durée, icône.
- Tout est modifiable (catégories, thèmes, règles, gestes, équipes).
- Points : optionnels (interrupteur). Fautes : compteur par équipe, discret.
