# Librairies React Native recommandées

> **Retenu dans la v1** (voir SPEC §15) : expo-router, react-native-reanimated, react-native-gesture-handler, react-native-svg, expo-linear-gradient, expo-image, expo-haptics, expo-keep-awake, expo-notifications, expo-image-picker, expo-file-system, expo-sharing, expo-document-picker, react-native-reorderable-list, zustand, react-native-mmkv (v4, nécessite react-native-nitro-modules), zod, lucide-react-native, polices Inter / Space Grotesk. La feuille du bas et les toasts sont faits maison (`src/ui`).

> Toujours installer avec `npx expo install <paquet>` : Expo choisit la version compatible avec le SDK du projet.
> ★ = recommandé pour Le Carton d'Impro · ○ = alternative.
> L'app doit aussi tourner **dans le navigateur du PC** (aperçu via `start.bat`, cf. SPEC §13) : la section « Compatibilité web » en fin de document liste les replis nécessaires.

## ⚠️ À propos de GSAP

**GSAP ne fonctionne pas en React Native natif** : il anime le DOM et le CSS d'un navigateur, qui n'existent pas dans une app Android React Native (il ne marcherait que dans une WebView, ce qui est lent et peu pratique). L'équivalent en React Native est **Reanimated** (ci-dessous), complété par Moti, Lottie ou Skia selon l'effet voulu.

| Ce que tu ferais avec GSAP | En React Native |
|---|---|
| Tweens, timelines, easing | Reanimated (`withTiming`, `withSpring`, `withSequence`, `withDelay`) |
| Animations déclaratives simples | Moti |
| ScrollTrigger / parallax | Reanimated `useAnimatedScrollHandler` |
| Animation de listes (ajout, retrait, réordre) | Reanimated Layout Animations (`entering`, `exiting`, `LinearTransition`) |
| Animations After Effects / illustrations animées | Lottie |
| Dessins, dégradés, effets visuels avancés | Skia |

---

## 1. Animations & effets

| | Librairie | Usage dans l'app |
|---|---|---|
| ★ | **react-native-reanimated** | Moteur d'animation à 60 fps sur le thread UI : anneau du caucus, pulsation du chrono ≤ 10 s, transitions des cartes, réordonnancement du pacing. Indispensable. |
| ★ | **react-native-gesture-handler** | Gestes natifs (glisser, appui long, swipe-supprimer). Requis par plusieurs libs ci-dessous. |
| ★ | **lottie-react-native** | Animations vectorielles prêtes à l'emploi (LottieFiles) : confettis de fin de match, masques animés sur l'accueil, états vides. |
| ○ | **@shopify/react-native-skia** | Dessin GPU : vague décorative animée, confettis/particules maison. **Pas pour l'anneau du chrono** (sur le web, Skia exige CanvasKit) : l'anneau est fait en react-native-svg + Reanimated. |
| ★ | **react-native-svg** | Icônes et illustrations SVG (logo, gestes d'arbitre, vagues) **et anneau du chrono** (cercle `strokeDashoffset` animé par Reanimated). |
| ★ | **expo-linear-gradient** | Dégradés des boutons (`#7C5CFF → #5B3DF5`) et du fond d'écran. |
| ○ | **moti** | Syntaxe très simple (`<MotiView from={{opacity:0}} animate={{opacity:1}} />`) au-dessus de Reanimated — vérifier la compatibilité avec la version de Reanimated du SDK. |
| ○ | **rive-react-native** | Animations interactives à états (ex. masque qui réagit au tap) — plus puissant que Lottie, nécessite l'éditeur Rive. |
| ○ | **expo-blur** | Flou derrière les feuilles du bas / barre de navigation (effet « verre »). |
| ○ | **react-native-confetti-cannon** | Confettis en une ligne (plus simple que Skia/Lottie, moins personnalisable). |

## 2. Icônes

| | Librairie / pack | Usage |
|---|---|---|
| ★ | **lucide-react-native** | Icônes d'interface (retour, chrono, réglages, +, crayon…) : trait fin arrondi, proche des maquettes. Nécessite `react-native-svg`. |
| ★ | **Microsoft Fluent Emoji (3D / Color)** — licence MIT | Icônes colorées « 3D » des catégories et thèmes (chapeau de cow-boy, fusée, cœur, ballon, dragon, toque…) exactement dans le style de la maquette. Embarquer une sélection de PNG dans `assets/icons/` + un index JSON pour la recherche dans l'IconPicker. |
| ○ | **phosphor-react-native** | Alternative à Lucide avec 6 graisses dont *duotone* et *fill* — joli pour la barre du bas. |
| ○ | **@expo/vector-icons** | Déjà inclus avec Expo (Ionicons, MaterialCommunityIcons, FontAwesome…) : zéro installation, énorme choix. |
| ○ | **OpenMoji** (CC BY-SA) / **Twemoji** (CC BY) | Autres packs d'emojis libres, style plat — citer la licence dans « À propos ». |
| ★ | **expo-image** | Affichage performant des icônes PNG et photos (cache, transitions). |
| ★ | **expo-image-picker** | Ajouter ses propres icônes / photos de gestes depuis la galerie ou l'appareil photo. |

## 3. Composants d'interface

| | Librairie | Usage |
|---|---|---|
| ★ | **@gorhom/bottom-sheet** | Feuille « Placer un thème », sélecteur d'icônes, choix de l'équipe bénéficiaire d'un point de pénalité. |
| ★ | **react-native-reorderable-list** | Pacing réordonnable par glisser, basé sur Reanimated, compatible FlatList. |
| ○ | **react-native-draggable-flatlist** | Alternative historique pour le glisser-déposer, très utilisée. |
| ★ | **@shopify/flash-list** | Listes longues de la banque de thèmes (milliers d'éléments fluides). |
| ★ | **react-native-safe-area-context** | Marges encoche / barre système (inclus avec expo-router). |
| ★ | **sonner-native** | Toasts élégants (« Thème supprimé — Annuler »). ○ **burnt** : toasts natifs système. |
| ○ | **react-native-keyboard-controller** | Gestion propre du clavier dans les formulaires (éditeur de thème, règles). |
| ○ | **react-native-pager-view** | Carrousel de photos de gestes / onglets avec swipe. |

## 4. Navigation

| | Librairie | Usage |
|---|---|---|
| ★ | **expo-router** | Navigation par fichiers (`app/…`) : l'arborescence des dossiers = la carte des écrans → architecture facile à comprendre. Basé sur React Navigation. |

## 5. Données & état

| | Librairie | Usage |
|---|---|---|
| ★ | **zustand** | Stores simples par domaine (réglages, banque, équipes, règles, match). |
| ★ | **react-native-mmkv** | Stockage clé-valeur ultra rapide pour la persistance Zustand. Nécessite un dev build (pas Expo Go). |
| ○ | **@react-native-async-storage/async-storage** | Alternative plus lente mais compatible Expo Go. |
| ○ | **expo-sqlite** + **drizzle-orm** | Si la banque devient très grosse ou si on veut des requêtes complexes (v2). |
| ★ | **zod** | Validation des fichiers importés (export/import de banque). |
| ★ | **nanoid** (ou `expo-crypto.randomUUID`) | Identifiants uniques. |

## 6. Fonctions du téléphone

| | Librairie | Usage |
|---|---|---|
| ★ | **Vibration** (React Native, intégré) | Patterns de vibration des alertes 2 min / 1 min / 30 s / 10 s / fin. |
| ★ | **expo-haptics** | Petits retours tactiles (faute +1, stepper, glisser). |
| ★ | **expo-keep-awake** | Écran toujours allumé pendant caucus et jeu. |
| ★ | **expo-notifications** | Repli : vibrations programmées si l'app passe en arrière-plan (canal silencieux). |
| ★ | **expo-file-system**, **expo-sharing**, **expo-document-picker** | Stockage des images, export/import de la banque de thèmes. |
| ○ | **expo-screen-orientation** | Carton en paysage pour le montrer au public. |

## 7. Style & polices

| | Librairie | Usage |
|---|---|---|
| ★ | **@expo-google-fonts/inter**, **@expo-google-fonts/space-grotesk** + **expo-font** | Polices des maquettes. |
| ★ | `StyleSheet` + `src/ui/tokens.ts` | Approche la plus simple et lisible pour ce projet. |
| ○ | **react-native-unistyles** | Thèmes clair/sombre et styles responsives performants. |
| ○ | **nativewind** | Classes Tailwind en React Native, si tu connais déjà Tailwind. |

## 8. Qualité & tests

| | Librairie | Usage |
|---|---|---|
| ★ | **jest** + **jest-expo** | Tests unitaires de `src/domain` (chrono, alertes, pacing). |
| ★ | **@testing-library/react-native** | Tests de composants. |
| ★ | **Maestro** | Tests de bout en bout sur téléphone/émulateur (YAML très lisible). |
| ★ | **eslint** + **prettier** + **typescript** | Qualité du code. |
| ★ | **Gradle local via `expo run:android`** | Compilation et installation sur le téléphone branché (`start.bat` → option 4). Utilise le SDK Android déjà installé. |
| ○ | **EAS Build** | Seulement pour un AAB Play Store / build dans le cloud. |

---

## Installation type (phase 0 → 5)

```bash
npx create-expo-app@latest   # dans un dossier temporaire, puis déplacé à la racine (cf. PLAN phase 0)
npx expo install react-native-web react-dom @expo/metro-runtime
npx expo install react-native-reanimated react-native-gesture-handler react-native-svg \
  expo-linear-gradient expo-haptics expo-keep-awake expo-image expo-image-picker \
  @gorhom/bottom-sheet react-native-reorderable-list @shopify/flash-list \
  zustand react-native-mmkv zod lucide-react-native sonner-native \
  @expo-google-fonts/inter @expo-google-fonts/space-grotesk expo-font
# plus tard (phases 8–9)
npx expo install lottie-react-native @shopify/react-native-skia expo-notifications \
  expo-file-system expo-sharing expo-document-picker expo-screen-orientation
```

---

## Compatibilité web (aperçu PC)

| Librairie | Web ? | Conduite à tenir |
|---|---|---|
| react-native-reanimated, gesture-handler, svg, expo-linear-gradient, expo-image, expo-haptics (no-op) | ✔ | Rien |
| expo-keep-awake | ✔ (Wake Lock API) | Rien |
| react-native-mmkv | ⚠ | Passer par `src/services/storage.ts` avec repli `storage.web.ts` (`localStorage`) |
| Vibration (RN) | ⚠ | `vibration.web.ts` : `navigator.vibrate` si dispo + toast d'alerte |
| expo-notifications | ✘ | `backgroundAlerts.web.ts` no-op |
| @shopify/react-native-skia | ⚠ (CanvasKit à charger) | Réservé aux effets décoratifs, masqués sur le web |
| @gorhom/bottom-sheet, react-native-reorderable-list | ◐ partiel | Acceptable pour un aperçu ; tester les vrais gestes sur téléphone |
| lottie-react-native | ◐ (nécessite `@lottiefiles/dotlottie-react` sur le web) | Optionnel, fallback image statique |
