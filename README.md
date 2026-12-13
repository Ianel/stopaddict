<p align="center">
  <img src="assets/images/icon.png" width="112" alt="Logo StopAddict : anneau de progression et pousse" />
</p>

<h1 align="center">StopAddict</h1>

<p align="center">Une app mobile pour arrêter une addiction, un jour après l'autre.<br/>
Sans compte, sans pub, sans suivi : tes données restent sur ton téléphone.</p>

---

## Fonctionnalités

**Suivi**
- Plusieurs addictions suivies en parallèle (tabac, alcool, réseaux sociaux, sucre, jeux, autre), chacune avec sa couleur.
- Compteur en temps réel dans un anneau de progression vers le prochain palier : 24 h, 3 jours, 1 semaine, 1, 3 et 6 mois, 1 an, puis chaque année.
- Une célébration à chaque palier atteint.
- Chiffres clés : argent économisé, record, cigarettes (ou verres, paris…) évitées, temps récupéré.

**Rechute, sans culpabiliser**
- Une rechute ne supprime rien : la série en cours est close et une nouvelle commence. Record, moyenne et calendrier gardent tout l'historique.

**SOS envie**
- Toujours accessible depuis la barre d'onglets.
- Respiration guidée, rappel de tes raisons d'arrêter, minuteur « attends 10 minutes », verre d'eau.
- Un bouton pour joindre ton contact de confiance par **téléphone, WhatsApp ou Messenger**.
- Numéros d'aide et d'écoute.

**Journal et progrès**
- Check-in du jour : humeur, intensité de l'envie, déclencheurs, note.
- Calendrier des jours clean, courbes humeur/envie, déclencheurs les plus fréquents, heures à risque.

**Réglages**
- Prénom, devise, contact de confiance, raisons d'arrêter.
- **Changer d'appareil** : export de toutes les données dans un fichier CSV, puis import sur le nouveau téléphone.
- Effacement complet des données.

## Respect de la vie privée

- Toutes les données sont stockées localement (SQLite). Il n'y a ni compte, ni serveur, ni publicité, ni outil d'analyse.
- Le fichier d'export CSV n'est **pas chiffré** : il contient ton journal, garde-le en lieu sûr.

## Lancer le projet

Il faut Node.js et l'app [Expo Go](https://expo.dev/go) pour le **SDK 58** sur ton téléphone.

```bash
npm install
npx expo start          # puis scanner le QR code avec Expo Go
npx expo start --web    # aperçu dans le navigateur
```

Après un changement de dépendances ou de polices, relancer avec le cache vidé : `npx expo start -c`.

Pour une version installable (icône et splash natifs, sans Expo Go), utiliser [EAS Build](https://docs.expo.dev/build/introduction/). Les profils sont définis dans `eas.json` :

```bash
npx eas-cli@latest build --platform android --profile preview      # APK à installer directement
npx eas-cli@latest build --platform android --profile production   # AAB pour le Play Store
```

## Vérifier

```bash
npm run typecheck
npm run lint
npm test                # logique pure : paliers, séries, calendrier, format CSV, liens de contact
```

## Technique

- [Expo](https://expo.dev) SDK 58, React Native 0.88, React 19 (React Compiler), TypeScript.
- Navigation : [expo-router](https://docs.expo.dev/router/introduction/).
- Données : expo-sqlite, avec des migrations versionnées.
- Partage du fichier d'export : expo-file-system, expo-sharing et expo-document-picker.
- Interface : react-native-svg ; polices Space Grotesk et Inter.

### Structure

| Dossier / fichier | Rôle |
| --- | --- |
| `src/app/` | Écrans (expo-router). `(tabs)/` : Accueil, Journal, Progrès, SOS. Autres écrans : `addiction/form` (ajout/édition), `addiction/[id]` (détails), `relapse`, `settings`, `reasons`, `help`. |
| `src/components/` | Composants d'interface (`ui.tsx`), icônes SVG, anneau de progression, splash animé, sélecteur de date. |
| `src/db/` | Schéma SQLite et migrations (`PRAGMA user_version`), accès aux données, sauvegarde et restauration (`backup.ts`), rafraîchissement automatique des écrans (`useQuery`). |
| `src/lib/` | Logique pure et testée : paliers et séries (`time.ts`), analyses (`analysis.ts`), format CSV de sauvegarde (`backup.ts`), liens de contact (`contact.ts`), formats de nombres et de dates. |
| `src/i18n/` | Textes de l'app. Pour ajouter une langue, créer `mg.ts` ou `en.ts` sur le modèle de `fr.ts`, puis l'enregistrer dans `index.ts`. |
| `src/theme.ts` | Couleurs, typographie et rayons, regroupés en un seul endroit. |
| `scripts/make-icons.py` | Génère le logo et les icônes : `python3 scripts/make-icons.py assets/images` (nécessite Pillow). |

### Modèle de données

Une rechute clôt la série en cours (`streaks.ended_at`) et en ouvre une nouvelle. Le record, la moyenne, l'argent économisé et le calendrier sont calculés à partir de toutes les séries.

Le fichier d'export est un seul CSV. Chaque ligne indique son type (`meta`, `addiction`, `streak`, `journal`, `reason`, `setting`), avec une version de format pour rester compatible avec les versions futures. Un fichier relu puis réenregistré par Excel (séparateur point-virgule) reste importable.

## Pistes pour la suite

- Rappel quotidien de check-in (notifications locales) et widget d'écran d'accueil.
- Traductions en malgache et en anglais.
- Code PIN ou biométrie pour ouvrir l'app.
- Export PDF des progrès.
- Raisons d'arrêter avec photos.
- Synchronisation chiffrée facultative, partenaire de soutien.

## Licence

[MIT](LICENSE) © 2026 Ianel Tombozafy
