# Architecture Frontend — FasoHoops.BF

Ce document consigne les décisions d'architecture, les règles de sécurité et les conventions d'ingénierie du frontend React de **FasoHoops.BF**.

## 1. Arborescence retenue

- `src/app/` : noyau applicatif (`App.tsx`, `providers.tsx`, `router.tsx` avec `React.lazy`, `routes.ts`, `featureFlags.ts`, `guards/`, `layouts/`).
- `src/api/` :
  - `contract/` : contrat API isolé (`API_BASE = '/api/v1'`), types et endpoints par domaine, avec en-tête `@status PLAN` ou `@status VERIFIED` sur chaque fichier.
  - `http/` : instance `axios` unique (`withCredentials: true`), intercepteurs (access token en mémoire + file d'attente 401 -> `/auth/refresh`), normalisation `ApiError` (RFC 7807) et `PageResponse` vers `AppError`.
  - `mocks/` : serveur et worker MSW typés depuis `contract/`.
- `src/shared/` :
  - `i18n/fr.ts` : dictionnaire plat français (pas d'`i18next` pour limiter le poids du bundle).
  - `lib/` : `cn.ts`, `formatters.ts` (FCFA, dates UTC -> FR, masquage `+226`), `validators.ts`, `minorPrivacy.ts` (présentation uniquement), `idempotency.ts`.
  - `hooks/` : `useOnlineStatus.ts`, `useDebounce.ts`, `useTheme.ts`.
  - `ui/` : composants accessibles Radix + Tailwind 3.4 (zones tactiles >= 44 px).
- `src/features/` : modules verticaux (`home`, `auth`, `players`, `clubs`, `coaches`, `agents`, `guardian`, `payments`, `messages`, `applications`, `events`, `stats`, `notifications`, `admin`).
- `e2e/` : tests Playwright + `axe-core` exécutés contre `vite preview` avec MSW activé.

## 2. Règles de sécurité et d'ingénierie (non négociables)

1. **Protection des mineurs** : l'API n'envoie jamais les coordonnées protégées. Le frontend ne déduit jamais la visibilité à partir de l'âge : il lit un booléen fourni par l'API (ex. `contactVisible`) et affiche l'état correspondant. `minorPrivacy.ts` ne contient que de la logique de présentation. `RequireRole` et `RequireValidatedClub` sont uniquement de l'UX : le backend reste l'autorité.
2. **Isolation stricte de MSW** : MSW ne part jamais en production. Activation uniquement via `VITE_ENABLE_MOCKS=true` et import dynamique dans `main.tsx`. `public/mockServiceWorker.js` est supprimé de `dist/` lors du build de production, et la CI échoue si `dist/` contient la chaîne `msw`.
3. **Token d'invitation du tuteur** : usage unique, courte durée, transmis dans le fragment d'URL (`#token=...`), jamais en query string (évite les fuites dans les logs nginx et `Referer`). Le frontend le lit, l'envoie immédiatement en `POST`, puis nettoie l'URL via `history.replaceState`. En-tête `Referrer-Policy: no-referrer` configuré dans `nginx.conf`.
4. **Thème sombre sans flash sous CSP stricte** : géré par le script externe `public/theme-init.js` (aucun script inline). Polices auto-hébergées via `@fontsource` (sous-ensemble `latin`, 2 familles maximum), sans Google Fonts.
5. **Démarrage de session** : un refresh silencieux (`/api/v1/auth/refresh`) est tenté au démarrage avant de rendre les routes protégées, avec un état « chargement de session » pour éviter toute redirection parasite vers `/connexion`.
6. **Budget de performance (3G)** : `size-limit` en CI impose un chunk initial **< 200 Ko gzip**, complété par `manualChunks` pour les vendors et un rapport `rollup-plugin-visualizer`.
7. **Couverture de tests (80 %)** : seuil appliqué uniquement sur les couches critiques (`src/api/http/**`, `src/shared/lib/**`, `src/features/*/schemas/**`, `src/app/guards/**`, `src/features/payments/hooks/**`). Les pages, wrappers UI et mocks sont exclus.
8. **Isolation inter-features** : la règle ESLint `no-restricted-imports` interdit à une feature d'importer une autre feature ; le partage passe uniquement par `src/shared/` et `src/api/`.
9. **Tests E2E** : exécutés contre `vite preview` avec `VITE_ENABLE_MOCKS=true` tant que les contrôleurs métier du backend ne sont pas déployés.
10. **Traçabilité du contrat** : chaque `*.contract.ts` porte un en-tête `@status PLAN` ou `@status VERIFIED`. Dès que `/v3/api-docs` expose les contrôleurs métier, les types sont régénérés via `openapi-typescript`.

## 3. Mapping des rôles, statuts et routes

- **Rôles** : `PLAYER` = Joueur, `COACH` = Entraîneur, `GUARDIAN` = Tuteur, `CLUB` = Club, `AGENT` = Agent, `ADMIN` = Administrateur FEBBA.
- **Statut compte** : `PENDING` = « En attente de validation FEBBA ».
- **Routes navigateur (FR)** : `/`, `/connexion`, `/inscription`, `/joueurs`, `/joueurs/:id`, `/recrutement`, `/evenements`, `/statistiques`, `/abonnements`, `/paiement/retour`, `/consentement/accepter`, `/tuteur/consentements`, `/profil`, `/tableau-de-bord`, `/club/tableau-de-bord`, `/club/equipes`, `/club/offres`, `/messages`, `/admin/validations`, `/acces-refuse`, `*` (404).
