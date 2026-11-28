# Le Carton d'Impro — Spécifications détaillées

> Application Android (React Native / Expo) pour l'arbitre de théâtre d'improvisation.
> Sources : `spec.txt`, `maquettes/*.dc.html`, `maquettes/DESIGN.md`, `maquettes/Maquette pastel….png`.
> Statut : v1 — décisions arrêtées en §12 ; environnement de dev et scripts de lancement en §13.

---

## 1. Vision et périmètre

L'arbitre doit pouvoir, **pendant un match, d'une seule main et sans réfléchir** :

1. préparer un match (durée globale, ordre des catégories, équipes) ;
2. annoncer chaque improvisation avec un **carton de thème** lisible de loin ;
3. lancer le **caucus (20 s)** puis le **chrono de jeu**, affiché en très grand ;
4. être prévenu par **vibrations uniquement** (jamais de son) ;
5. noter les **fautes** et, en option, les **points** par équipe ;
6. retrouver rapidement ses **thèmes** (banque classée) et ses **règles / gestes**.

Principes transverses :

- **Tout est modifiable** : catégories, sous-catégories, thèmes, règles, gestes, équipes, durées, vibrations.
- **Hors-ligne total** : aucune donnée réseau, tout est stocké sur le téléphone.
- **Prise en main immédiate** : peu d'écrans, gros boutons (cibles ≥ 44 px, ≥ 56 px pour les actions de match), couleurs codées.
- **Architecture lisible** : logique métier pure (testable) séparée de l'UI (cf. §9).

Hors périmètre v1 : synchronisation cloud, multi-arbitres, statistiques avancées, iOS (le code reste compatible mais non testé), son.

### Nom de l'app
**Le Carton d'Impro** (décision validée). Identifiant Android : `fr.cartonimpro.app`.

---

## 2. Glossaire

| Terme | Définition |
|---|---|
| **Match** | Une session de jeu : durée globale + pacing + équipes. |
| **Temps global** | Chrono du match entier (ex. 45 min), lancé/mis en pause manuellement, indépendant des impros. |
| **Catégorie** | Type d'impro : *Libre* (défaut), Western, Science-Fiction, Amour… Liste pré-remplie + création libre. |
| **Sous-catégorie** | Classement secondaire des thèmes dans la banque (Maison, École, Métiers…). |
| **Thème** | Le sujet annoncé : titre + nature + catégorie + sous-catégorie + joueurs + durée + icône. |
| **Nature** | `Mixte` (équipes mélangées) ou `Comparé` (chaque équipe joue à tour de rôle). |
| **Pacing** | Liste ordonnée des emplacements (« slots ») du match : chaque slot = une catégorie + éventuellement un thème placé. |
| **Carton** | Écran plein affichant un thème, à montrer au public / aux joueurs. |
| **Caucus** | Temps de concertation avant l'impro (20 s par défaut, réglable). |
| **Jeu** | Chrono de l'impro, durée du thème. |
| **Faute** | Infraction sifflée par l'arbitre ; compteur par équipe. |

> ⚠️ **Conflit de nom dans le code** : « thème » désigne à la fois le sujet d'impro et le thème visuel (clair/sombre). Convention : `ImproTheme` pour le sujet, `Appearance` / `tokens` pour le visuel.

---

## 3. Navigation

### 3.1 Barre du bas (4 onglets, visible sur les écrans « racine »)
`Accueil` · `Thèmes` · `Règles` · `Réglages`
Onglet actif : icône violette `#5B3DF5` dans une pastille lavande `#EDE9FE` 52×32, libellé 11 px.

### 3.2 Plan des écrans

```
(tabs)
├─ Accueil ─────────────┬─► Nouveau match ─► Pacing ─┬─► Placer un thème (bottom sheet)
│                       │                            ├─► Carton ─► Caucus ─► Jeu ─► (retour Pacing / slot suivant)
│                       │                            └─► Équipes (fautes/points du match)
│                       ├─► Équipes
│                       └─► Paramètres
├─ Thèmes ──► Catégorie (liste par sous-catégorie) ─► Créer / Modifier un thème
├─ Règles ──► Détail d'un geste (photo plein écran)
└─ Réglages ─► Gérer catégories / sous-catégories, Données (export/import)
```

Les écrans du **flux match** (Carton, Caucus, Jeu) masquent la barre du bas et gardent l'écran allumé.

### 3.3 Retour arrière
- Bouton ← en haut à gauche sur tous les écrans non racine.
- Bouton retour Android : sur Caucus/Jeu **en cours**, demande confirmation (feuille « Quitter le chrono ? Le temps continue / Arrêter ») — jamais de perte silencieuse.

---

## 4. Modèle de données

Toutes les entités ont `id: string` (uuid/nanoid), `createdAt`, `updatedAt` (ms epoch).

> Le code (identifiants, valeurs, commentaires) est **en anglais** — cf. §14. Seuls les libellés affichés sont en français.

```ts
type Nature = 'mixed' | 'compared';          // UI: "Mixte" | "Comparé"

type IconRef =
  | { kind: 'emoji'; value: string }         // e.g. "🤠"
  | { kind: 'bundled'; value: string }       // key in the bundled icon pack (e.g. Fluent 3D "cowboy_hat")
  | { kind: 'vector'; set: 'lucide'; name: string }
  | { kind: 'image'; uri: string };          // imported image (file:// inside the app document directory)

interface Category {
  id: string; name: string; icon: IconRef; color?: string;
  order: number;
  isSystem: boolean;                // "Libre" (free) category: cannot be deleted or renamed
  defaultPlayers: number | null;    // null = unlimited (default)
  defaultDurationSec: number | null;
}

interface Subcategory { id: string; name: string; icon?: IconRef; order: number; }

interface ImproTheme {
  id: string;
  title: string;                    // 1-80 characters
  nature: Nature;                   // default 'mixed'
  categoryId: string;               // default = system "Libre" category
  subcategoryId: string | null;
  players: number | null;           // PER TEAM; null = unlimited
  durationSec: number;              // default 60; step 15 s; range 15 s - 20 min
  icon: IconRef | null;             // null falls back to the category icon
  favorite: boolean;
  usedCount: number; lastUsedAt: number | null;
  notes?: string;
}

interface Team {
  id: string; name: string; color: string;   // palette: #3B82F6, #F97316, #5B3DF5, #16A34A, #E11D48, #EAB308
  players: { id: string; name: string; number: number | null }[];
}

type SlotStatus = 'todo' | 'caucus' | 'ready' | 'playing' | 'done' | 'skipped';

type ThemeDraft = Omit<ImproTheme, 'id' | 'favorite' | 'usedCount' | 'lastUsedAt'>;

interface PacingSlot {
  id: string;
  categoryId: string;
  theme: { source: 'library'; themeId: string } | { source: 'inline'; draft: ThemeDraft } | null;
  status: SlotStatus;
  playedDurationSec?: number;
}

interface TimerState {              // shared by the global timer, caucus and play phases
  durationSec: number;
  status: 'idle' | 'running' | 'paused' | 'finished';
  endsAt: number | null;            // epoch ms while running
  remainingMs: number;              // frozen value while paused/idle
  firedAlerts: number[];            // thresholds already vibrated (seconds)
}

interface MatchTeamScore {
  teamId: string;
  fouls: number;
  points: number;                   // manual points (free entry)
  penaltyPoints: number;            // points received from opponents' fouls (foul-penalty rule)
}

interface Match {
  id: string; name: string;         // default name built from the date, displayed in French
  globalTimer: TimerState;
  pointsEnabled: boolean;
  scores: MatchTeamScore[];
  pacing: PacingSlot[];
  currentSlotId: string | null;
  phase: { kind: 'caucus' | 'play'; timer: TimerState } | null;
  status: 'setup' | 'live' | 'finished';
}

interface Rule { id: string; title: string; body: string; order: number; }
interface Gesture { id: string; name: string; hint: string; description: string; icon: IconRef; images: string[]; order: number; }

interface Settings {
  vibrations: { enabled: boolean; at120: boolean; at60: boolean; at30: boolean; at10: boolean; atEnd: boolean; globalTimer: boolean };
  caucusSec: number;                // default 20; range 5-120, step 5
  defaultThemeDurationSec: number;  // default 60
  defaultGlobalDurationMin: number; // default 45
  autoStartPlayAfterCaucus: boolean;// default false (explicit "Lancer le jeu" button)
  keepScreenOn: boolean;            // default true during the match flow
  pointsEnabledByDefault: boolean;  // default false
  foulPenalty: { enabled: boolean; foulsPerPoint: number }; // default { false, 3 }: N fouls = 1 point to the opponent
  showAlertToasts: boolean;         // default false (true in dev builds): toast on every vibration
  appearance: 'light' | 'dark' | 'system';
  schemaVersion: number;
}
```

### 4.1 Données initiales (seed, modifiables)
- **Catégories** : Libre (système), Western, Science-Fiction, Amour, Sport, Fantastique, Espace, Cuisine, Animaux, Ville, Nature.
- **Sous-catégories** : Maison, École, Métiers, Voyage, Famille, Travail.
- **Thèmes d'exemple** (~15) : « Un robot au salon », « Duel au saloon », « Une dispute au karaoké », « Le frigo qui parle », « Un déménagement raté »…
- **Équipes** : Les Bleus (`#3B82F6`), Les Violets (`#F97316` dans les maquettes — couleur orange malgré le nom, à confirmer).
- **Gestes** : Faute (bras croisés), Avertissement (main levée), Arrêt (main « stop »).
- **Règles** : un texte d'exemple (écoute, créativité, respect du jeu) à personnaliser.

---

## 5. Écrans — spécifications fonctionnelles

Pour chaque écran : contenu, interactions, règles, états vides/erreurs. Les valeurs visuelles viennent de `DESIGN.md` (§7).

### 5.1 Accueil (`Accueil.dc.html`)
- Logo masques (violet + ambre) + titre *Le Carton d'Impro* + sous-titre « L'arbitre de théâtre d'impro ».
- Bouton principal **Créer un match** (60 px, dégradé violet, icône ▶).
- Si un match est en cours (`status: 'live'`) : carte **Reprendre le match** (temps global restant, catégorie courante) au-dessus du bouton.
- 4 cartes menu (64 px) : Mes thèmes & idées · Règles & gestes · Équipes · Paramètres.
- Décor : vague dégradée en bas.

### 5.2 Nouveau match (`NouveauMatch.dc.html`)
- **Durée globale** : stepper −/+ (pas 5 min, 5–180 min, défaut réglages = 45). Appui long = défilement rapide ; tap sur la valeur = saisie directe.
- **Catégories** : chips multi-sélection (Libre sélectionnée par défaut), « Tout sélectionner », chip **+** = saisie libre d'une nouvelle catégorie (créée dans la base). Note d'aide : « Libre par défaut · joueurs illimités ».
  - Les catégories sélectionnées génèrent les slots initiaux du pacing, dans l'ordre de sélection. Une catégorie peut être ajoutée plusieurs fois ensuite dans le pacing.
- **Équipes** : 2 cartes (pastille couleur, nom, « 0 faute ») — tap = choisir/éditer l'équipe ; « + Ajouter une équipe » (max 4).
- **Points optionnels** : interrupteur (défaut : off, réglable — la maquette le montre activé à titre d'exemple). Points en **saisie libre** (compteurs +/−).
- **Lancer le match** → crée le `Match` (status `live`) et ouvre le Pacing. Le temps global **n'est pas** démarré automatiquement.

### 5.3 Pacing du match (`Pacing.dc.html`)
- En-tête : **Temps global** `45:00` en gros (Space Grotesk) + bouton ▶/⏸. Le temps global tourne en arrière-plan sur tous les écrans du match (bandeau en haut des écrans Caucus/Jeu : point rouge « Match en cours » + temps restant).
- **Ordre des catégories** — liste réordonnable par **glisser** (poignée ⋮⋮ à gauche, appui long n'importe où sur la carte) :
  - carte slot : `N · Catégorie` (12 px violet foncé), titre du thème (16 px), méta `Nature · joueurs · durée`, bouton ambre **Caucus**.
  - slot sans thème : carte en pointillés « Placer un thème » + bouton **+**.
  - statut visuel : `done` = grisé + coche ; slot courant = bordure violette.
  - glisser vers la gauche : supprimer (avec « Annuler » via toast 5 s) ; tap = ouvrir le Carton.
- **+ Ajouter une catégorie** (fin de liste) → choix d'une catégorie → nouveau slot.
- Bouton **Caucus** sur un slot sans thème → ouvre d'abord « Placer un thème ».
- Si les points sont activés : score `Bleus 3 – 2 Violets` dans l'en-tête, tap = petits +/− par équipe (saisie libre).
- Menu ⋯ : Équipes & fautes · Terminer le match (confirmation).

### 5.4 Placer un thème — feuille du bas (`PlacerTheme.dc.html`)
- Titre : « Thème · catégorie N · {Catégorie} », bouton ✕.
- Onglets segmentés : **Ma banque** | **Créer à la volée**.
- *Ma banque* : recherche plein texte (titre, insensible aux accents), chips de sous-catégorie (Tous, Maison, École…), liste de thèmes (icône 44 px, titre, méta). Filtre par défaut = catégorie du slot, avec bascule « Toutes catégories ». Sélection = bordure violette 2 px. Bouton **Placer ce thème**. Bouton 🎲 « Au hasard » (thème non encore joué de la catégorie).
- *Créer à la volée* : formulaire compact (titre, nature, joueurs, durée ; catégorie = celle du slot) + case **« Enregistrer aussi dans ma banque »** (cochée par défaut).
- Placer un thème met à jour le slot (et la catégorie du slot si l'utilisateur en choisit une autre).

### 5.5 Carton de thème (`Carton.dc.html`)
Écran de lecture **à distance**, plein écran, sans barre du bas.
- **En haut** : pastille **Nature** (Mixte = violet plein / Comparé = ambre) + pastille **Catégorie** (blanche, bord lavande).
- **Centre** : titre du thème en **Space Grotesk 700**, taille auto-ajustée (max ~56 px, min 32 px, 4 lignes max).
- **Bas** : 2 tuiles — 👥 joueurs (`Illimité` ou `3 joueurs / équipe` — la maquette « 2+ joueurs » est remplacée) et ⏱ durée (`1 min 30`).
- Bouton bas : **Lancer le caucus (20 s)** (libellé dynamique selon réglage).
- Bouton ⟳ en haut à droite : changer de thème (rouvre « Placer un thème »).
- Option : bouton plein écran / rotation paysage pour montrer au public.

### 5.6 Caucus (`Caucus.dc.html`)
- Bandeau match : point rouge + « Match en cours » + temps global restant + ⚙.
- Rappel : `Catégorie N · Western · Comparé` + titre du thème.
- **Anneau de compte à rebours** (dégradé violet, se vide dans le sens horaire) + `Caucus` + `00:20` au centre.
- Démarre **automatiquement** à l'ouverture de l'écran. Tap sur l'anneau = pause/reprise.
- Bouton **Lancer le jeu** (actif à tout moment ; à 0 s il pulse et le téléphone fait une vibration courte). Si `autoStartPlayAfterCaucus` → bascule seul.
- Stepper vertical : ● Caucus 20 s · ○ Jeu 1:30 · ○ Catégorie suivante.

### 5.7 Jeu (`Jeu.dc.html`)
- Même en-tête/rappel que Caucus.
- **Chrono géant** (Space Grotesk 700, ≥ 96 px, chiffres tabulaires) dans un anneau. Couleur : vert `#16A34A` > 60 s, ambre `#F59E0B` ≤ 60 s, rouge `#E11D48` ≤ 10 s (+ légère pulsation).
- Boutons : **Pause/Reprendre** (vert) · **Terminer** (contour).
- Texte d'info : « Prochaine vibration à 1 min ».
- Fautes discrètes : 1 pastille par équipe « Bleus · 0 faute + » (tap = +1, appui long = −1, retour haptique). Si la règle fautes→point est active et que le seuil est atteint : toast « 3ᵉ faute des Bleus → +1 point aux Violets » (annulable).
- **Ajuster** : +/− 15 s par appui long sur le chrono (menu).
- À 0 : vibration longue, chrono affiche `0:00` en rouge puis **temps dépassé** en `+0:12` (compte positif).
- **Terminer** (ou fin) → slot `done`, retour Pacing avec le slot suivant en surbrillance, ou bouton direct **Catégorie suivante → Carton**. Les points se saisissent librement (Pacing / Équipes), pas de vote imposé.

### 5.8 Thèmes & idées (`Themes.dc.html`)
- Titre + bouton **+** (créer un thème).
- Recherche globale.
- Onglets : **Catégories** · **Sous-catégories** · **Favoris**.
- Grille 3 colonnes de tuiles icône colorée + nom (+ compteur de thèmes).
- Tap catégorie → liste de ses thèmes **groupés par sous-catégorie** (sections repliables), chaque ligne : icône, titre, méta, ☆ favori. Glisser = supprimer (avec annuler) ; tap = éditer.
- Ajout rapide : « Coller une liste » (un thème par ligne) dans une catégorie/sous-catégorie donnée.
- État vide : illustration + « Ajoute ton premier thème ».

### 5.9 Créer / modifier un thème (`NouveauTheme.dc.html`)
Champs : Thème (texte, requis) · Nature (chips Mixte/Comparé) · Catégorie (chips + « + Nouvelle ») · Sous-catégorie (chips + « + Nouvelle », optionnelle) · Joueurs illimités (interrupteur ; si off → stepper 1–10) · Durée (stepper ±15 s) · Icône (rangée de suggestions + **+** = sélecteur d'icônes : pack emojis 3D, icônes vectorielles, emoji clavier, photo de la galerie).
Bouton **Enregistrer le thème** (désactivé si titre vide). Détection doublon (même titre normalisé) → avertissement non bloquant.

### 5.10 Règles & gestes (`Regles.dc.html`)
- Onglets **Règles** | **Gestes**.
- Règles : cartes titre + texte, éditables en un tap (mode édition simple, texte multi-lignes avec puces), réordonnables, + Ajouter.
- Gestes : grille de cartes (icône, nom, description du geste entre parenthèses). Tap → détail plein écran (photo(s) en grand, description, swipe entre photos).
- Section « Photos des gestes » + **+ Ajouter un geste ou une photo** : depuis la galerie ou l'appareil photo ; images copiées dans le dossier privé de l'app.
- **Droits d'auteur** : l'app n'embarque pas d'images récupérées sur internet. Elle fournit des illustrations originales simples pour les gestes par défaut ; l'arbitre importe lui-même ses photos (y compris téléchargées) pour son usage personnel.

### 5.11 Équipes (`Equipes.dc.html`)
- Une carte par équipe : pastille couleur, nom, ✏ (nom + couleur).
- Joueurs : chips `[numéro] Nom` + « + Joueur » (numéro optionnel, 0–99, unicité par équipe conseillée).
- Compteur **fautes** (gros chiffre, −/+) et, si points activés, compteur **points** (saisie libre −/+).
- Règle fautes→point (si activée dans Paramètres et points activés) : chaque fois que les fautes d'une équipe atteignent un multiple de N, +1 point à l'adversaire (avec 3 équipes ou plus : choix de l'équipe bénéficiaire dans une petite feuille). Retirer une faute qui repasse sous le multiple retire ce point.
- Hors match : édition du roster uniquement ; pendant un match : compteurs du match courant.
- + Ajouter une équipe (2 à 4).

### 5.12 Paramètres (`Parametres.dc.html`)
- **Notifications** : Vibrations (maître) · Alerte 2 min · 1 min · 30 s · 10 s · Fin du temps (vibration longue) · Vibrer aussi pour le temps global · bouton **Tester** à côté de chaque ligne.
- **Match** : Durée du caucus (stepper, 20 s) · Enchaîner automatiquement le jeu après le caucus · Durée par défaut d'un thème · Durée globale par défaut · Garder l'écran allumé · Points activés par défaut · **N fautes = 1 point à l'adversaire** (interrupteur, désactivé par défaut + stepper N, défaut 3).
- **Développement** : Afficher les alertes à l'écran (toast à chaque vibration, utile sur PC/émulateur).
- **Contenu** : Gérer mes catégories (renommer, icône, couleur, réordonner, supprimer sauf Libre) · Gérer mes sous-catégories.
- **Apparence** : Clair / Sombre / Système.
- **Données** : Exporter la banque (JSON, partage Android) · Importer · Réinitialiser (double confirmation).
- À propos : version.

---

## 6. Moteur de chrono et vibrations

### 6.1 Principe (fiabilité)
Le temps n'est **jamais** calculé en comptant des ticks : on stocke `endsAt` (horodatage absolu) et on affiche `remaining = endsAt − Date.now()`. Le rendu est rafraîchi ~4×/s (ou à chaque frame pour l'anneau via Reanimated). Ainsi, pause, mise en arrière-plan, rotation ou ralentissement JS ne faussent pas le chrono.

Opérations pures (dans `src/domain/timer.ts`, testées unitairement) :
`start(t, now)`, `pause(t, now)`, `resume(t, now)`, `addTime(t, ms, now)`, `remaining(t, now)`, `dueAlerts(t, now, thresholds)`.

### 6.2 Seuils de vibration
- Seuils : 120 s, 60 s, 30 s, 10 s, 0 s (fin) — chacun activable.
- Un seuil n'est déclenché que s'il est **strictement inférieur** à la durée totale (un thème de 1 min ne vibre pas « 2 min » ni « 1 min » au démarrage).
- Chaque seuil vibre **une seule fois** (`firedAlerts`). Si plusieurs seuils sont franchis d'un coup (retour d'arrière-plan), seul le plus récent vibre.
- Patterns (Android `Vibration.vibrate(pattern)`, ms) — distincts pour être reconnus sans regarder :

| Seuil | Pattern | Ressenti |
|---|---|---|
| 2 min | `[0, 200]` | 1 impulsion |
| 1 min | `[0, 200, 150, 200]` | 2 impulsions |
| 30 s | `[0, 150, 100, 150, 100, 150]` | 3 courtes |
| 10 s | `[0, 400]` | 1 moyenne |
| Fin | `[0, 800, 200, 800, 200, 800]` | longue, répétée |
| Fin caucus | `[0, 300]` | 1 nette |

- **Aucun son**, jamais (pas de `Audio`, notifications sur canal silencieux).
- Retour haptique léger (expo-haptics) sur les boutons fautes / +/−.

### 6.3 Écran allumé & arrière-plan
- `expo-keep-awake` actif sur Carton, Caucus, Jeu (et Pacing si temps global en cours).
- Arrière-plan (écran verrouillé malgré tout) : à la mise en arrière-plan, programmer des **notifications locales silencieuses avec vibration** (canal Android dédié `timer-alerts`, son désactivé) pour chaque seuil restant ; les annuler au retour au premier plan. Limite connue : précision de quelques secondes selon le constructeur → keep-awake reste le mode principal.

### 6.4 Temps global
- Même moteur. Démarré/pausé manuellement depuis le Pacing (et le bandeau). Vibrations optionnelles (réglage dédié). À 0 : vibration de fin + bandeau rouge « Temps global écoulé » ; le match continue (l'arbitre décide).

---

## 7. Design system (résumé de `DESIGN.md`)

| Token | Valeur |
|---|---|
| `primary` | `#5B3DF5` · dégradé bouton `#7C5CFF → #5B3DF5` · foncé `#4C32C8` |
| `lavender` | `#EDE9FE`, `#F1ECFF`, bord `#E4DBFF`, toggle off `#D9D0FF` |
| `amber` | `#F59E0B` (caucus, logo) |
| `success` | `#16A34A` / texte `#15803D` · `danger` `#E11D48` |
| `team` | bleu `#3B82F6`, orange `#F97316` |
| `text` | `#1B1740` · secondaire `#5A5780` · inactif `#8A86AD` |
| fond | dégradé vertical `#F1ECFF → #FFFFFF (40 %) → #F6F2FF` |
| typo | Space Grotesk 600/700 (chronos, thèmes, titres forts) ; Inter 400–700 (reste) |
| rayons | carte 20 · bouton 18 · chip 999 · tuile 18 · feuille 28 |
| ombre | `0 8px 24px rgba(91,61,245,.10)` (Android : `elevation` + `shadowColor` violet) |
| tailles | bouton principal 56–60 px · chip 40 px · menu 64 px · cible min 44 px |

**Thème sombre** (à dériver) : fond `#0F0C24 → #17123A`, cartes `#1F1A47`, texte `#F4F2FF`, primary inchangé.

**Composants UI** à créer : `Screen` (fond dégradé + safe area), `TopBar`, `Button` (primary/secondary/amber/ghost), `Card`, `Chip`, `Toggle`, `Stepper`, `SegmentedTabs`, `TabBar`, `BottomSheet`, `IconTile`, `ThemeRow`, `PacingSlotCard`, `RingTimer`, `BigTimer`, `FoulPill`, `IconPicker`, `EmptyState`, `Toast`.

**Accessibilité** : contrastes AA, `accessibilityLabel` sur tous les boutons icône (repris des `aria-label` des maquettes), tailles de police respectant le réglage système (sauf chrono, borné).

**Animations** (sobres, < 300 ms) : entrée des cartes (fade + slide), réordonnancement fluide, anneau de caucus continu, pulsation du chrono ≤ 10 s, confettis légers à la fin du match.

---

## 8. Persistance

- Stores Zustand persistés dans **MMKV** (synchrone, rapide ; `localStorage` sur le web via `storage.web.ts`), un store par domaine : `settings`, `library` (catégories, sous-catégories, thèmes), `teams`, `rules` (règles + gestes), `match` (match courant).
- `schemaVersion` + fonctions de migration.
- Le match en cours est sauvegardé à chaque action → **reprise après fermeture de l'app** (le chrono reprend juste grâce à `endsAt`).
- Images (icônes perso, photos de gestes) : copiées dans `FileSystem.documentDirectory/images/`, référencées par URI.
- Export/Import : JSON validé par schéma (zod) ; import = fusion (par id, puis doublons par titre) ou remplacement.

---

## 9. Architecture technique

- **Expo** (SDK courant, nouvelle architecture), **TypeScript strict**, **expo-router** (navigation par fichiers), build Android **en local** (Gradle via `expo run:android`, lancé par `start.bat` — cf. §13) ; EAS seulement pour un futur AAB Play Store.
- Couches, dépendances dans un seul sens : `src/app/` (écrans) → `features/` → `ui/` + `stores/` → `domain/` (pur, sans React).

```
src/
  app/                        # expo-router routes (one file = one thin screen)
    _layout.tsx               # providers, fonts, appearance, MatchEngine, FeedbackHost
    (tabs)/_layout.tsx        # custom bottom tab bar
    (tabs)/index.tsx          # Home
    (tabs)/themes.tsx         # theme library (categories / subcategories / favorites)
    (tabs)/rules.tsx          # rules & gestures
    (tabs)/settings.tsx       # settings (tab)
    library.tsx               # themes of a category (?categoryId=) or subcategory (?subcategoryId=)
    theme-editor.tsx          # create/edit a theme (?id=)
    teams.tsx                 # roster, fouls, points
    gesture/[id].tsx          # gesture detail + photos
    manage.tsx                # manage categories / subcategories (?kind=)
    preferences.tsx           # settings opened from the match flow
    match/new.tsx
    match/pacing.tsx
    match/card/[slotId].tsx
    match/live/[slotId].tsx   # caucus + play (same screen, different phase)
  domain/                     # types + pure logic: timer, alerts, pacing, scoring, search, backup, seed (+ __tests__)
  stores/                     # zustand: settings, library, teams, rules, match (MMKV persistence, versioned)
  services/                   # vibration, storage, backgroundAlerts, files, exportImport (+ *.web.ts fallbacks)
  hooks/                      # useNow, useMatchKeepAwake
  ui/                         # design system: tokens, appearance, Button, Card, Chip, Sheet, Stepper, RingTimer, feedback…
  features/                   # match/, themes/, rules/, teams/, settings/
  i18n/                       # fr.ts + format.ts: every user-facing French string
plugins/withShortCxxPath.js   # Expo config plugin: short CMake paths on Windows
assets/                       # icons, splash
docs/                         # specs (French)
scripts/                      # _env.bat, build-android.bat
start.bat                     # launch menu (double-click)
dist/                         # generated APKs (git-ignored)
```

Règles : un écran ne parle qu'aux stores via des hooks/sélecteurs ; toute règle métier (seuils, ordre du pacing, recherche) vit dans `domain/` et est testée ; aucun `setInterval` qui compte le temps.

---

## 10. Exigences non fonctionnelles

- Démarrage à froid < 2 s sur un Android milieu de gamme ; 60 fps sur les animations et le glisser-déposer.
- Précision chrono : écart < 200 ms à l'écran, vibrations à ±300 ms (premier plan).
- Banque jusqu'à 5 000 thèmes sans ralentissement (listes virtualisées, recherche < 50 ms).
- Android 8+ (minSdk 26), portrait par défaut, Carton utilisable en paysage.
- Langue de l'interface : français uniquement. Tous les textes affichés sont centralisés dans `src/i18n/fr.ts` (clés anglaises, valeurs françaises) — cf. §14.
- Aucune permission superflue : `VIBRATE`, `POST_NOTIFICATIONS` (repli arrière-plan), accès photos à la demande.

---

## 11. Priorités (MoSCoW)

| Must (v1) | Should (v1 si temps) | Could (v2) |
|---|---|---|
| Nouveau match, pacing réordonnable, placer thème (banque + à la volée), carton, caucus, jeu, vibrations, temps global, banque de thèmes classée, créer thème + icône, équipes + fautes, points optionnels (saisie libre), règle « N fautes = 1 point adverse » (réglable), règles & gestes éditables, paramètres, persistance, reprise de match, `start.bat` + compilation APK sur téléphone branché, aperçu navigateur | Thème sombre, export/import, ajout rapide en liste, thème au hasard, alertes en arrière-plan, photos de gestes multiples | Historique des matchs, types de fautes par joueur, statistiques des thèmes joués, partage de banque entre arbitres, widget/écran de verrouillage, publication Play Store (AAB via EAS) |

---

## 12. Décisions prises

| Sujet | Décision |
|---|---|
| Nom | **Le Carton d'Impro** |
| Joueurs | Nombre **par équipe** ; affichage « 3 joueurs / équipe » ou « Illimité » |
| Points | **Saisie libre** (compteurs +/− par équipe), option désactivée par défaut |
| Fautes → point | Réglage « N fautes = 1 point à l'adversaire », **désactivé par défaut**, N = 3 |
| Distribution | APK installé depuis le PC (`start.bat`) ; Play Store éventuel plus tard |

Reste ouvert : publication Play Store (oui/non, et sous quel nom de développeur).

---

## 13. Environnement de développement & lancement

### 13.1 Prérequis PC (Windows)
| Outil | État constaté sur le PC de dev | Rôle |
|---|---|---|
| Node.js ≥ 20 | v24 ✔ | Expo / Metro |
| JDK 17 | ✔ (`JAVA_HOME` défini) | Compilation Gradle |
| SDK Android | ✔ `%LOCALAPPDATA%\Android\Sdk` (platforms 26→36, emulator) | Build, adb, émulateur |
| `ANDROID_HOME` | ✘ non défini | Défini automatiquement par `scripts\_env.bat` |
| adb | ⚠ celui du PATH vient de **Touch Portal** | Les scripts forcent l'adb du SDK (deux versions d'adb différentes se tuent mutuellement le serveur) |
| EAS CLI | non requis | Seulement pour un futur AAB Play Store |

### 13.2 Emplacement du projet
Le projet Expo vit **à la racine** `ArbitreImpro/` (`package.json`, `app/`, `src/`, `assets/`), à côté de `docs/` et `maquettes/`. Le dossier `android/` est **généré** par `expo prebuild` (Continuous Native Generation) : ignoré par git, régénérable à tout moment (option 7 du menu). `dist/` reçoit les APK produits.

`.gitignore` : `node_modules/`, `android/`, `ios/`, `dist/`, `.expo/`, `*.log`.

### 13.3 Modes de lancement
| Mode | Commande sous-jacente | Usage | Limites |
|---|---|---|---|
| **Navigateur PC** (aperçu) | `npx expo start --web` | Itérer vite sur l'UI, montrer l'app | Pas de vibration réelle, pas de notifications, glisser-déposer approximatif |
| **Téléphone USB – dev** | 1re fois : `npx expo run:android --device` (compile et installe le dev client) ; ensuite : `adb reverse tcp:8081 tcp:8081` + `npx expo start --dev-client` | Développer avec rechargement à chaud sur le vrai téléphone | Le PC doit rester joignable (USB ou Wi-Fi) |
| **Émulateur Android** | `emulator -avd <premier AVD>` puis `npx expo run:android` | Tester sans téléphone | Vibrations non ressenties (voir toasts d'alerte) |
| **APK autonome** | `npx expo run:android --variant release --device` | Arbitrer un vrai match **sans PC** | Signé avec la clé debug (usage perso, pas Play Store) |

Scripts `package.json` (source de vérité, appelés par les `.bat`) :
```json
"scripts": {
  "web": "expo start --web",
  "android:dev": "expo run:android --device",
  "android:start": "expo start --dev-client",
  "android:release": "expo run:android --variant release --device",
  "prebuild:clean": "expo prebuild --clean -p android",
  "lint": "expo lint",
  "typecheck": "tsc --noEmit",
  "test": "jest"
}
```

### 13.4 Compatibilité web exigée
Pour que l'aperçu navigateur reste utile, chaque service natif a un repli `.web.ts` (résolution automatique par Metro) :
- `src/services/vibration.web.ts` : `navigator.vibrate(pattern)` s'il existe, sinon trace console.
- `src/services/storage.web.ts` : `localStorage` à la place de MMKV (même interface `getString/set/delete`).
- `src/services/backgroundAlerts.web.ts` : no-op.
- L'**anneau du chrono** est dessiné en **react-native-svg + Reanimated** (pas Skia, qui exige CanvasKit sur le web). Skia reste réservé à des effets décoratifs optionnels, masqués sur le web.
- Réglage **« Afficher les alertes à l'écran »** (`showAlertToasts`, activé d'office en build dev) : toast « 📳 Alerte 1 min » à chaque vibration → les seuils se vérifient à l'œil sur PC et émulateur.

### 13.5 Préparer le téléphone (une seule fois)
1. Paramètres → À propos du téléphone → taper **7 fois** sur « Numéro de build » (options pour développeurs).
2. Options pour développeurs → activer **Débogage USB**.
3. Brancher le câble (mode « Transfert de fichiers » si demandé) → accepter l'invite **« Autoriser le débogage USB ? »** (cocher « Toujours autoriser »).
4. Xiaomi/Redmi/POCO : activer aussi **« Installer via USB »** et **« Débogage USB (paramètres de sécurité) »**.
5. Option sans câble (Android 11+) : Options pour développeurs → **Débogage sans fil** → « Associer avec un code » → utiliser l'option 5 du menu.

### 13.6 Scripts Windows (écrits en phase 0)

**`start.bat`** (racine, double-clic) — menu en français, en boucle jusqu'à « 0 » :
```
 Le Carton d'Impro — lancement
 1. Aperçu dans le navigateur
 2. Téléphone USB – mode développement (rechargement à chaud)
 3. Émulateur Android
 4. Compiler et installer l'APK sur le téléphone (sans PC ensuite)
 5. Connecter un téléphone en Wi-Fi
 6. Diagnostic (Node, Java, SDK, appareils)
 7. Nettoyer et régénérer le dossier android
 0. Quitter
```
Comportement :
- Commence par `call scripts\_env.bat` ; s'arrête avec un message clair si l'environnement est incomplet.
- **1** → `npm run web` (ouvre le navigateur).
- **2** → `:checkDevice` ; si le dev client n'est pas encore installé (`adb shell pm list packages fr.cartonimpro.app` vide) → `npm run android:dev`, sinon `adb reverse tcp:8081 tcp:8081` + `npm run android:start`.
- **3** → liste les AVD (`emulator -list-avds`) ; aucun → explique comment en créer un dans Android Studio ; sinon démarre le premier en arrière-plan (`start "" emulator -avd <nom>`), attend `adb wait-for-device`, puis `npx expo run:android`.
- **4** → `:checkDevice` puis `call scripts\build-android.bat`.
- **5** → demande `IP:port` d'association + code → `adb pair`, puis `IP:port` de connexion → `adb connect`.
- **6** → affiche `node -v`, `java -version`, `%ANDROID_HOME%`, `where adb` (doit pointer le SDK en premier), `adb devices -l`.
- **7** → `npm run prebuild:clean`.
- `:checkDevice` : lit `adb devices` ; **aucun appareil** → affiche §13.5 et revient au menu ; **`unauthorized`** → « Accepte l'invite sur le téléphone puis réessaie » ; **plusieurs** → liste et laisse Expo proposer le choix.

**`scripts\_env.bat`** :
- `if not defined ANDROID_HOME set "ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk"` ; vérifie que `%ANDROID_HOME%\platform-tools\adb.exe` existe.
- `set "PATH=%ANDROID_HOME%\platform-tools;%ANDROID_HOME%\emulator;%PATH%"` (neutralise l'adb de Touch Portal) puis `adb kill-server` si un autre adb tourne (`adb version` différente).
- Vérifie `node` et `java` (`where`) ; sinon message + lien (nodejs.org, adoptium.net JDK 17).
- `if not exist node_modules call npm install`.

**`scripts\build-android.bat`** (utilisable seul) :
- `call "%~dp0_env.bat"` ; `cd /d "%~dp0.."`.
- `call npm run android:release` ; en cas d'échec → message + `exit /b 1`.
- Copie `android\app\build\outputs\apk\release\app-release.apk` vers `dist\CartonImpro-AAAAMMJJ-HHMM.apk` (date via PowerShell `Get-Date -Format yyyyMMdd-HHmm`) et affiche le chemin complet.
- L'APK copié peut aussi être envoyé à un autre téléphone (installation « sources inconnues »).

### 13.7 Critères d'acceptation
- Double-clic `start.bat` → **6** montre `ANDROID_HOME=…\Android\Sdk` et l'adb du SDK en tête de `where adb`.
- **1** ouvre l'app dans le navigateur, navigation complète, toasts d'alerte visibles en jeu.
- Téléphone branché → **2** : une modification de code apparaît sur le téléphone en < 3 s.
- **4** produit `dist\CartonImpro-*.apk`, l'installe ; débranché, l'app démarre et un chrono vibre correctement.

---

## 14. Conventions de code

**Règle absolue : le code est 100 % en anglais ; seule l'interface graphique est en français.**

| Élément | Langue | Exemple |
|---|---|---|
| Identifiants (variables, fonctions, types, composants, fichiers, dossiers, routes) | Anglais | `ImproTheme`, `startCaucus()`, `PacingSlotCard.tsx`, `app/match/pacing.tsx` |
| Valeurs d'énumérations / données stockées | Anglais | `nature: 'mixed'` / `'compared'`, `status: 'playing'` |
| Commentaires, JSDoc, TODO | Anglais | `// Fire only the most recent threshold after a background resume` |
| Noms et descriptions de tests | Anglais | `it('does not fire the 2 min alert on a 1 min theme')` |
| Messages de commit, noms de branches | Anglais | `feat(timer): add vibration thresholds` |
| Logs et erreurs techniques (console) | Anglais | `console.warn('Storage migration failed', err)` |
| Scripts `.bat` : commentaires (`REM`), variables, labels | Anglais | `REM Put the SDK adb ahead of Touch Portal's` · `:checkDevice` |
| **Textes affichés à l'utilisateur** (libellés, boutons, toasts, menu du `start.bat`, `accessibilityLabel`) | **Français** | « Lancer le caucus », « Bleus · 0 faute » |
| Contenus d'exemple (seed : catégories, thèmes, règles, gestes) | Français (contenu visible) | `name: 'Western'`, `title: 'Un robot au salon'` |

Mise en œuvre :
- Aucune chaîne française en dur dans les composants : tout passe par `src/i18n/fr.ts` (objet typé, clés anglaises : `t.match.launchCaucus` → « Lancer le caucus »). Pluriels et formats (« 1 faute / 2 fautes », « 1 min 30 ») dans `src/i18n/format.ts`.
- Seuls `src/i18n/` et `src/domain/seed.ts` peuvent contenir du français ; une règle ESLint (littéraux JSX texte interdits hors `i18n`) et la revue de code le garantissent.
- Lexique métier imposé : thème → `ImproTheme`, carton → `ThemeCard`, caucus → `caucus`, jeu → `play`, temps global → `globalTimer`, pacing → `pacing`, faute → `foul`, point de pénalité → `penaltyPoint`, équipe → `team`, catégorie Libre → `Category` avec `isSystem: true`, banque → `library`, sous-catégorie → `subcategory`, nature Mixte/Comparé → `mixed`/`compared`, geste → `gesture`, règle → `rule`, réglages → `settings`.
- Les documents de `docs/` restent en français.

---

## 15. État de l'implémentation (v1 — 11/11/2026)

Implémenté (Expo SDK 58, React Native 0.88, React 19.3, TypeScript 6) :

- Tous les écrans des maquettes : Accueil, Nouveau match, Pacing (glisser-déposer), Placer un thème (banque / à la volée), Carton, Caucus, Jeu, Thèmes & idées, liste par sous-catégorie, Créer/modifier un thème (+ sélecteur d'icônes : emojis, icônes, photo), Règles & gestes (+ détail photo), Équipes (joueurs, numéros, fautes, points), Paramètres, Gérer catégories/sous-catégories.
- Moteur de chrono (§6) : seuils 2 min / 1 min / 30 s / 10 s / fin, une seule vibration par seuil, temps global, dépassement `+0:12`, ajustement ±15 s (appui long sur le chrono), enchaînement caucus → jeu optionnel, notifications silencieuses en arrière-plan, écran maintenu allumé.
- Fautes → point adverse (réglable), points en saisie libre, export/import JSON, réinitialisation, thème sombre.
- 33 tests unitaires (`npm test`), typecheck et lint (`npm run check`), règle ESLint qui interdit le français hors `src/i18n`.

Écarts assumés par rapport aux sections précédentes :

| Prévu | Réalisé | Raison |
|---|---|---|
| `@gorhom/bottom-sheet`, `sonner-native` | Feuille (`ui/Sheet.tsx`) et toasts/dialogues (`ui/feedback.ts`) maison | Fonctionnent à l'identique sur Android et dans le navigateur ; `Alert` natif ne fait rien sur le web |
| Pack d'icônes Fluent 3D embarqué | Emojis couleur du système + icônes Lucide + photo | Aucun fichier tiers à télécharger ; rendu coloré équivalent sur Android |
| Lottie / Skia | Animations Reanimated (entrées, pulsation ≤ 10 s, anneau SVG) | Suffisant pour la v1, sans dépendance native lourde |
| Glisser « swipe » pour supprimer | Icône corbeille + toast « Annuler » | Plus découvrable, fonctionne aussi au clavier/souris |
| Script `build-android.bat` via `expo run:android --variant release` | `gradlew assembleRelease` puis `adb install` | Produit l'APK même sans téléphone branché |

Limite Windows découverte : les compilations C++ échouent si les chemins dépassent 260 caractères (projet sous `C:\Users\...\Documents`). Le plugin `plugins/withShortCxxPath.js` déplace les dossiers CMake vers `C:\rncxx` (modifiable via la variable `RN_CXX_ROOT`).

---

## 16. Évolutions v1.1 (retours du 11/11/2026) — prévalent sur les sections précédentes

**Matchs**
- L'accueil liste **Mes matchs** (nom, nombre de cartons, durée, équipes, pastille « En cours »). Tap = ouvrir ; ⋮ ou appui long = Modifier / Supprimer (avec « Annuler »).
- Un match a un **nom** (par défaut « Match du JJ/MM »), une durée globale, des équipes, l'option points et une liste ordonnée de **cartons**. Plusieurs matchs coexistent.
- Création et modification passent par le même écran (`src/app/match/edit.tsx`).

**Équipes** : propres à chaque match. Par défaut **Bleu** (bleu) et **Rouge** (rouge), renommables dans le formulaire, couleur modifiable, **supprimables** (au moins une équipe), jusqu'à 4. L'écran Équipes du match gère joueurs/numéros, fautes et points.

**Durées** : toucher la valeur d'un compteur ouvre une saisie clavier (`45`, `1:30`, `1,5`, `45s`), en plus des boutons −/+.

**Carton** (`Card`) = thème (texte) · type (Mixte/Comparé) · catégorie · joueurs (nombre ou illimité) · durée. La catégorie est un attribut du carton : `Libre` par défaut, une catégorie de la banque, ou une catégorie **perso** saisie librement (option « Ajouter cette catégorie à ma banque »). Les données sont copiées dans le carton (modifier la banque ne change pas un match existant).
- Pacing : « + Ajouter un carton » (depuis la banque — le thème pré-remplit le carton — ou en saisie libre, avec option « Enregistrer aussi le thème dans ma banque »). Le carton **ne s'ouvre pas** automatiquement après sa création.
- Chaque carton est réordonnable, modifiable (crayon) et supprimable (corbeille + « Annuler »).
- Fin d'impro : **Carton suivant** / **Retour au pacing**.

**Principe** : tout ce qui est créé peut être modifié et supprimé (match, carton, équipe, joueur, thème, catégorie et sous-catégorie sauf « Libre », règle, geste, photo).

Modèle (extrait de `src/domain/types.ts`) :
```ts
type CardCategory = { kind: 'library'; id: string } | { kind: 'custom'; name: string };
interface Card { id; theme; nature; category: CardCategory; players: number | null; durationSec; status; sourceThemeId }
interface MatchTeam { id; name; color; players: Player[]; fouls; points }
interface Match { id; name; durationMin; globalTimer; pointsEnabled; teams: MatchTeam[]; penalties; cards: Card[]; currentCardId; phase }
```
Routes : `/` (mes matchs) · `/match/edit?id=` · `/match/[id]` (pacing) · `/match/[id]/card/[cardId]` · `/match/[id]/live/[cardId]` · `/match/[id]/teams`.

---

## 17. Évolutions v1.2 — prévalent sur les sections précédentes

**Familles (ex-« sous-catégories »)** : le terme « sous-catégorie » n'existe plus (il n'a pas de sens en impro). Un thème a une **catégorie** (spécifique à l'impro : Libre, Western…) et peut être rangé dans une **famille** (un dossier de la banque : Maison, École, Métiers…). Onglets de la banque : Catégories · Familles · Favoris ; Paramètres › Gérer mes familles. Code : `Family`, `familyId`, `families` ; les données v1 (`subcategories`, `subcategoryId`) sont migrées automatiquement, y compris dans les fichiers importés.

**Saisie manuelle des durées** : tout compteur (`ui/Stepper.tsx`) affiche sa valeur dans un champ encadré avec un crayon ; le toucher ouvre le clavier (`45`, `1:30`, `1,5`, `45s` pour les durées ; nombre entier sinon). Les boutons −/+ restent. En jeu, appui long sur le chrono › « Saisir le temps restant » ; dans le pacing, toucher le temps global permet de le saisir.

**Mes équipes** (accueil › Équipes, `src/app/teams.tsx`) : liste globale d'équipes (nom, couleur, joueurs et numéros), modifiables et supprimables. Bleu et Rouge sont créées au premier lancement.
- Un nouveau match propose les deux premières équipes de la liste.
- « + Ajouter une équipe » (création du match ou écran Équipes du match) : choisir une équipe de la liste, ou « Créer une nouvelle équipe… » à la volée, gardée pour ce match seulement ou ajoutée aussi à « Mes équipes ».
- Une équipe de match est une **copie** (`MatchTeam.sourceTeamId`) : renommer ou compléter une équipe dans un match ne modifie pas « Mes équipes », et inversement.
