# Le Carton d'Impro — Plan de construction

> Référence fonctionnelle : [SPEC.md](./SPEC.md). Librairies : [LIBRAIRIES.md](./LIBRAIRIES.md).
> Découpage en 10 phases livrables ; chaque phase se termine par une app qui démarre et un critère « c'est fini quand… ».
> Estimations pour un développeur seul assisté de Claude Code (jours de travail effectif).

---

## Vue d'ensemble

| # | Phase | Livrable | Estim. |
|---|---|---|---|
| 0 | Socle projet + `start.bat` | App Expo vide lançable en 1 clic : navigateur, téléphone USB, APK | 1 j |
| 1 | Design system + squelette navigation | Tous les écrans statiques fidèles aux maquettes | 2 j |
| 2 | Domaine & persistance | Types, stores, seed, migrations, tests | 1,5 j |
| 3 | Banque de thèmes | Thèmes & idées, création/édition, icônes, recherche | 2 j |
| 4 | Préparation du match | Nouveau match, pacing réordonnable, placer un thème, carton | 2 j |
| 5 | Moteur chrono + vibrations | Caucus, jeu, temps global, alertes, keep-awake | 2 j |
| 6 | Équipes, fautes, points | Écran Équipes, fautes en jeu, vainqueur d'impro | 1 j |
| 7 | Règles & gestes | Règles éditables, gestes + photos | 1 j |
| 8 | Paramètres & apparence | Réglages complets, gestion catégories, thème sombre, export/import | 1,5 j |
| 9 | Finitions & livraison | Animations, a11y, arrière-plan, tests E2E, APK/AAB | 2 j |
| | **Total** | | **≈ 16 j** |

Le chemin critique est **0 → 1 → 2 → 4 → 5** : à la fin de la phase 5, on peut déjà arbitrer un vrai match (MVP jouable). Les phases 3, 6, 7, 8 peuvent ensuite avancer dans n'importe quel ordre.

---

## Phase 0 — Socle projet (0,5 j)

- `git init` à la racine `ArbitreImpro/`.
- `npx create-expo-app@latest` dans un dossier temporaire (il refuse un dossier non vide), puis déplacer son contenu à la racine ; supprimer le contenu d'exemple. Ajouter `react-native-web` + `react-dom` (`npx expo install`).
- `.gitignore` (SPEC §13.2) et scripts `package.json` (SPEC §13.3).
- TypeScript `strict`, alias `@/` → `src/`, ESLint + Prettier, scripts `lint`, `typecheck`, `test`.
- Polices : `@expo-google-fonts/inter`, `@expo-google-fonts/space-grotesk` chargées dans `app/_layout.tsx` (splash tant que non chargées).
- `app.json` : nom, `android.package` (ex. `fr.cartonimpro.app`), orientation portrait, icône/splash provisoires (masques), permission `VIBRATE`.
- Écrire `start.bat`, `scripts\_env.bat`, `scriptsuild-android.bat` (SPEC §13.6) ; préparer le téléphone (SPEC §13.5).
- Tester les options 6 (diagnostic), 1 (navigateur), 2 (dev USB) et 4 (APK).
- Créer l'arborescence de `SPEC.md §9` avec des `index.ts` vides ; ajouter un `CLAUDE.md` court (conventions, commandes).

**Fini quand** : double-clic sur `start.bat` → **1** ouvre l'app dans le navigateur ; téléphone branché → **2** recharge à chaud et **4** installe un APK (`dist\CartonImpro-*.apk`) qui démarre sans le PC ; `npm run lint && npm run typecheck && npm test` passent.

## Phase 1 — Design system & squelette (2 j)

- `src/ui/tokens.ts` (couleurs, rayons, ombres, espacements, typo — cf. SPEC §7) + `appearance.tsx` (contexte clair/sombre, hook `useTokens()`).
- Composants : `Screen`, `TopBar`, `Button`, `Card`, `Chip`, `Toggle`, `Stepper`, `SegmentedTabs`, `IconTile`, `EmptyState`, `TabBar` personnalisée (pastille active).
- Routes expo-router de tous les écrans (SPEC §3.2 / §9), remplies avec du **contenu statique** copié des maquettes.
- Page de démo interne `/_dev/ui` listant tous les composants (retirée en build prod).

**Fini quand** : chaque maquette a son écran, navigation complète cliquable, comparaison visuelle côte à côte maquette ↔ app OK sur les 13 écrans.

## Phase 2 — Domaine & persistance (1,5 j)

- `src/domain/types.ts` (SPEC §4), `seed.ts` (SPEC §4.1), `timer.ts`, `alerts.ts`, `pacing.ts` (ajouter, déplacer, supprimer, slot suivant), `search.ts` (normalisation accents/casse).
- Stores Zustand + middleware `persist` sur MMKV : `settings`, `library`, `teams`, `rules`, `match` ; `schemaVersion` + `migrate`.
- Seed au premier lancement uniquement.
- Tests Jest : `timer` (start/pause/resume/addTime, dépassement), `alerts` (seuils < durée, une seule fois, saut de plusieurs seuils), `pacing`, `search`.

**Fini quand** : couverture ≥ 90 % sur `domain/` ; tuer l'app puis la relancer conserve les données.

## Phase 3 — Banque de thèmes (2 j)

- Écran Thèmes : recherche, onglets Catégories / Sous-catégories / Favoris, grille d'icônes avec compteur.
- Écran catégorie : `SectionList` (ou FlashList) groupée par sous-catégorie, favori, swipe-supprimer + toast Annuler.
- Éditeur de thème (création + modification) avec validation, doublons, chips « + Nouvelle ».
- `IconPicker` (bottom sheet) : onglets Emojis 3D (pack embarqué) · Icônes · Emoji clavier · Photo (expo-image-picker → copie locale).
- Ajout rapide « Coller une liste ».

**Fini quand** : créer 3 thèmes dans 2 sous-catégories avec une icône perso, les retrouver par recherche sans accent (« deménagement » → « Déménagement ») et en favoris.

## Phase 4 — Préparation du match (2 j)

- Nouveau match : stepper durée, chips catégories (+ libre), équipes, points optionnels → crée le `Match` et les slots.
- Pacing : liste glisser-déposer (poignée + appui long), cartes de slot (état vide en pointillés, `done`, courant), ajout/suppression de slots, en-tête temps global (affichage seulement à ce stade).
- Placer un thème (`@gorhom/bottom-sheet`) : Ma banque (recherche, sous-catégories, filtre catégorie, au hasard) / Créer à la volée (+ enregistrer dans la banque).
- Carton : pastilles nature/catégorie, titre auto-ajusté, tuiles joueurs/durée, ⟳, bouton Lancer le caucus.
- Carte « Reprendre le match » sur l'Accueil.

**Fini quand** : préparer un match de 5 slots, les réordonner, placer 3 thèmes de la banque et 1 à la volée, fermer l'app, la rouvrir et tout retrouver.

## Phase 5 — Moteur chrono & vibrations (2 j) — *MVP jouable*

- Hook `useCountdown(timer)` (rafraîchissement 4 Hz + valeur partagée Reanimated pour l'anneau).
- `useAlertEngine` : consomme `dueAlerts`, appelle `services/vibration.ts` (patterns SPEC §6.2), marque `firedAlerts`.
- Écran live `[slotId]` : phase Caucus (anneau, auto-start, pause au tap, « Lancer le jeu », fin = vibration) → phase Jeu (chrono géant, couleurs, pause, terminer, dépassement `+0:12`, ajustement ±15 s).
- Temps global : start/pause dans le Pacing + bandeau « Match en cours » sur les écrans du flux.
- `expo-keep-awake` sur le flux match ; confirmation au bouton retour pendant un chrono.
- Bouton « Tester » des vibrations (utile au débogage, réutilisé phase 8).

**Fini quand** : sur téléphone réel, un thème de 2 min 30 vibre à 2:00, 1:00, 0:30, 0:10 puis longuement à 0 ; un thème de 1 min ne vibre ni à 2 min ni à 1 min ; mettre l'app en arrière-plan 30 s puis revenir affiche le bon temps ; aucun son n'est émis.

## Phase 6 — Équipes, fautes, points (1 j)

- Écran Équipes : roster (nom, couleur, joueurs + numéros par équipe), compteurs fautes/points du match courant.
- Pastilles de fautes sur l'écran Jeu (tap +1, appui long −1, haptique).
- Points en **saisie libre** (+/−) dans Équipes et dans l'en-tête du Pacing.
- `src/domain/scoring.ts` + tests : règle « N fautes = 1 point à l'adversaire » (désactivée par défaut, N = 3) ; retrait d'une faute sous le multiple = retrait du point ; choix du bénéficiaire si ≥ 3 équipes ; toast annulable.

**Fini quand** : avec la règle activée (N = 3), la 3ᵉ faute des Bleus donne +1 point aux Violets, et la retirer annule ce point ; sans la règle, les fautes restent un simple compteur.

## Phase 7 — Règles & gestes (1 j)

- Onglets Règles/Gestes ; édition inline des règles, réordonnancement, ajout.
- Gestes : grille, détail plein écran avec carrousel de photos, ajout via galerie/appareil photo, suppression.
- 3 illustrations originales (SVG) pour Faute / Avertissement / Arrêt.

**Fini quand** : ajouter une photo de geste depuis la galerie, la voir en plein écran, la retrouver après redémarrage.

## Phase 8 — Paramètres & apparence (1,5 j)

- Tous les réglages SPEC §5.12 branchés sur le store `settings` et effectivement utilisés (caucus, durées par défaut, alertes, auto-enchaînement, keep-awake).
- Gestion catégories / sous-catégories (renommer, icône, couleur, réordonner, supprimer avec réaffectation des thèmes vers Libre / aucune).
- Thème sombre (tokens dérivés) + mode Système.
- Export (expo-file-system + expo-sharing) / Import (expo-document-picker + validation zod) / Réinitialiser.

**Fini quand** : changer la durée du caucus à 30 s se reflète sur le carton et le caucus ; un export réimporté sur un téléphone vierge restitue la banque à l'identique.

## Phase 9 — Finitions & livraison (2 j)

- Animations (Reanimated) : entrées de cartes, layout transitions du pacing, pulsation ≤ 10 s, confettis de fin de match (Lottie ou Skia).
- Alertes en arrière-plan via notifications locales silencieuses (canal `timer-alerts` sans son, avec vibration) — programmées à la mise en arrière-plan, annulées au retour.
- Accessibilité : libellés, contrastes, tailles dynamiques ; test TalkBack rapide.
- Tests E2E Maestro sur 3 parcours : *créer un thème*, *match complet 2 impros*, *reprise après kill*.
- Icône d'app adaptative + splash définitifs ; livraison par `scriptsuild-android.bat` (APK dans `dist\`). AAB via EAS uniquement si publication Play Store.

**Fini quand** : APK installé sur 2 téléphones différents, un vrai match arbitré de bout en bout sans bug bloquant.

---

## Méthode de travail recommandée (avec Claude Code)

1. Une branche Git par phase (nom en anglais, ex. `feat/timer-engine`), commits petits et rédigés en anglais ; `git init` dès la phase 0.
2. **Code 100 % en anglais** (identifiants, commentaires, tests, commits, REM des .bat) ; **interface en français** via `src/i18n/fr.ts` uniquement — cf. SPEC §14.
3. Pour chaque phase : demander à Claude Code d'implémenter **une phase à la fois** en pointant `docs/SPEC.md` + la maquette concernée ; vérifier sur téléphone ; puis `/code-review` avant de fusionner.
4. Toute nouvelle règle métier → d'abord dans `src/domain/` avec son test.
5. Mettre à jour `SPEC.md` quand une décision change (les questions ouvertes §12 en premier).

## Risques & parades

| Risque | Impact | Parade |
|---|---|---|
| adb de Touch Portal dans le PATH (conflit de versions adb) | Moyen | `scripts\_env.bat` place l'adb du SDK en tête du PATH |
| Vibrations décalées/absentes en arrière-plan ou écran verrouillé | Élevé | Keep-awake par défaut ; repli notifications silencieuses ; test sur plusieurs marques (Samsung, Xiaomi = économies d'énergie agressives) |
| Incompatibilités de versions RN/Expo entre librairies | Moyen | Installer **uniquement** via `npx expo install` ; préférer les libs listées compatibles Expo |
| Glisser-déposer saccadé | Moyen | Lib basée Reanimated + Gesture Handler ; tester tôt (phase 4) |
| Droits sur les images de gestes | Moyen | Illustrations maison + import personnel, pas de scraping |
| Dérive de périmètre | Moyen | S'en tenir à la colonne *Must* (SPEC §11) jusqu'à la phase 9 |
