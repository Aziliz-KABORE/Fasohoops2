# Avancement du projet — FasoHoops.BF

> Seule source de vérité de l'avancement. À lire en début de chaque session.
>
> Légende : `✅` vérifié (sortie réelle collée) · `🟡` écrit non vérifié · `🔄` en cours · `⏳` à faire · `⛔` bloqué

## Tableau récapitulatif des étapes

| Étape | Libellé | Statut | Date | Commit | Tag |
|---|---|---|---|---|---|
| 0 | Compréhension & cadrage | ✅ | 2026-12-04 | — | — |
| 1 | Arborescence frontend & docs | ✅ | 2026-12-04 | — | — |
| 2 | Configuration, outillage & test de fumée | 🟡 | 2026-12-04 | — | — |
| 3 | Couche fondation (HTTP, auth mémoire, UI, layout) | ⏳ | — | — | — |
| 4 | Verticale joueurs (annuaire, filtres, fiche) | ⏳ | — | — | — |
| 5 | Autres fonctionnalités métier | ⏳ | — | — | — |
| 6 | Docker, nginx & CI/CD | ⏳ | — | — | — |

---

## Détail par étape

### Étape 0 — Compréhension & cadrage (`✅`)
- [x] Audit du dépôt (`backend/` à l'étape 0, `frontend/` vierge, `docs/`).
- [x] Validation des 10 décisions d'architecture (préfixe `/api/v1`, contrat EN, URLs FR, auth mémoire + cookie, CinetPay, TS strict, React Router v6).

### Étape 1 — Arborescence frontend & docs (`✅`)
- [x] Arborescence complète définie (`src/app`, `src/api/{contract,http,mocks}`, `src/shared/{ui,lib,hooks,i18n}`, `src/features/*`).
- [x] [`docs/frontend-architecture.md`](frontend-architecture.md) rédigé (règles sécurité mineurs, MSW, token `#token=`, CSP, budget < 200 Ko, couverture 80 %).
- [x] [`docs/backend-requirements.md`](backend-requirements.md) rédigé (CORS/CSRF `SameSite=Strict`, endpoints `@status PLAN`, divergence CinetPay vs LigdiCash).

### Étape 2 — Configuration, outillage & test de fumée (`🟡`)
- [x] Dépendances runtime (84 paquets) et devDependencies (514 paquets) installées avec `@eslint/js@9` et `@types/node`.
- [x] Worker MSW initialisé dans `frontend/public/mockServiceWorker.js`.
- [x] Fichiers corrigés (2 bis) : `tsconfig.json` / `tsconfig.node.json` sans `references` ni `baseUrl`, `vite.config.ts` Vite 8 (`rolldownOptions` + `codeSplitting` + `stripMswFromDist` prod only + mode `e2e`), `.size-limit.json` (somme des chunks initiaux), `.env.e2e`, `src/index.css` (`latin-400..700.css`, `font-weight: 400`), Husky hors racine Git.
- [ ] Vérification des commandes après corrections 2 bis (`npm run typecheck`, `lint`, `test`, `build`, `size`, `build:e2e`, `git config core.hooksPath`, test hooks).

### Étape 3 à 6 (`⏳`)
- [ ] Étape 3 : `src/api/http/*`, `src/api/contract/*`, `src/api/mocks/*`, `src/shared/*`, `src/app/*`.
- [ ] Étape 4 : `features/players` complète + tests RTL/MSW.
- [ ] Étape 5 : `home`, `auth`, `clubs`, `coaches`, `agents`, `guardian`, `applications`, `events`, `stats`, `payments`, `messages`, `notifications`, `admin`.
- [ ] Étape 6 : `frontend/Dockerfile`, `frontend/nginx.conf`, `docker-compose.yml` racine, `.github/workflows/ci.yml` racine.

---

## Décisions figées

- Préfixe `/api/v1` (`API_BASE = '/api/v1'`), proxy Vite `/api -> http://localhost:8080`.
- Contrat API en anglais, URLs navigateur et UI en français (`src/shared/i18n/fr.ts`).
- Auth : access token en mémoire uniquement + cookie `refresh_token` `HttpOnly; Secure; SameSite=Strict` + file d'attente 401.
- Paiement : redirection CinetPay + `/paiement/retour` (polling API + `Idempotency-Key`), `cinetpayRedirect = true`, `otpDirect = false`.
- TypeScript strict + `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes = false`, couple `zod@3` + `@hookform/resolvers@3`.
- React Router v6, Tailwind 3.4, ESLint 9 flat config (`@eslint/js@9`), pas de PWA.
- Détails complets : [`docs/frontend-architecture.md`](frontend-architecture.md) et [`docs/backend-requirements.md`](backend-requirements.md).

---

## Problèmes rencontrés et correctifs

| Date | Problème | Cause | Correctif appliqué |
|---|---|---|---|
| 2026-12-04 | `ERESOLVE` sur `@eslint/js` | `@eslint/js@10.0.1` requiert `eslint@^10` alors que `eslint@9` est imposé | Installation explicite de `@eslint/js@9` (`9.39.5`) |
| 2026-12-04 | `TS6305`, `TS6306`, `TS6310`, `TS5101` | `references` vers `tsconfig.node.json` sans `composite`, configs incluses dans `tsconfig.json`, `baseUrl` déprécié en TS 6 | Séparation nette `tsconfig.json` (`src/` uniquement, sans `baseUrl` ni `references`) et `tsconfig.node.json` (`configs` + `e2e/`) |
| 2026-12-04 | ESLint `@typescript-eslint/no-deprecated` sur `vite.config.ts` | Vite 8 utilise `rolldownOptions.output.codeSplitting` au lieu de `rollupOptions.output.manualChunks` | Migration vers `rolldownOptions.output.codeSplitting.groups` |

---

## Dernières vérifications réelles

| Commande | Date | Résultat |
|---|---|---|
| `npm ls eslint @eslint/js` | 2026-12-04 | ✅ `eslint@9.39.5` et `@eslint/js@9.39.5` (une seule version 9.x) |
| `npm run typecheck` | 2026-12-04 | ✅ `0` erreur (`tsconfig.json` + `tsconfig.node.json`) |
| `npm run lint` | 2026-12-04 | ✅ `0` erreur, `0` avertissement |
| `npm run test` | 2026-12-04 | ✅ `1 passed (1)` (`src/main.test.tsx`) |
| `npm run build` | 2026-12-04 | ✅ `dist/` généré sans `mockServiceWorker.js` |
| `npm run size` | 2026-12-04 | ✅ `45.38 kB gzipped` (< 200 kB) |
| `npm run build:e2e` | 2026-12-04 | ✅ `dist-e2e/` généré avec `mockServiceWorker.js` |
| `npm audit --omit=dev` | 2026-12-04 | ⚠️ 3 vulnérabilités (`react-router` / `zod`) analysées — aucune mise à jour breaking sans accord |
| `npm run prepare` + test hooks Husky | 2026-12-04 | 🟡 À valider par le développeur (hooks hors racine Git) |

---

## Prochaine action

Exécuter la batterie de vérifications de l'Étape 2 bis (typecheck, lint, test, build, size, build:e2e, prepare Husky + test des hooks), coller les sorties pour passer l'Étape 2 à `✅`, puis démarrer l'Étape 3.
