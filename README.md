# StopAddict

App de suivi de sobriété (Expo SDK 58 + React Native + expo-router). Tout reste sur le téléphone (SQLite), sans compte.

## Lancer

```bash
npm install
npx expo start          # puis scanner le QR code avec Expo Go
npx expo start --web    # aperçu navigateur
```

## Vérifier

```bash
npm run typecheck
npm run lint
npm test                # logique pure : paliers, séries, calendrier
```

## Structure

- `src/app/` — écrans (expo-router) : `(tabs)/` Accueil, Journal, Progrès, SOS ; `addiction/form` (ajout/édition), `addiction/[id]` (détails), `relapse`, `settings`, `reasons`, `help`.
- `src/db/` — schéma SQLite avec migrations (`PRAGMA user_version`), accès aux données, rafraîchissement auto (`useQuery`).
- `src/lib/time.ts`, `src/lib/analysis.ts` — logique pure testée (paliers, séries, jours clean, déclencheurs, heures à risque).
- `src/i18n/` — textes ; ajouter `mg.ts` / `en.ts` sur le modèle de `fr.ts` puis les enregistrer dans `index.ts`.
- `src/theme.ts` — couleurs.

## Modèle de données

Une rechute ne supprime rien : elle clôt la série en cours (`streaks.ended_at`) et en ouvre une nouvelle. Le record, la moyenne, l'argent économisé et le calendrier se calculent à partir de toutes les séries.
