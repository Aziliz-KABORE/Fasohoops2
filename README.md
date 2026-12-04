# FasoHoops.BF

Plateforme nationale de détection, de recrutement et de suivi du basketball burkinabè, en partenariat avec la **FEBBA** (Fédération Burkinabè de Basketball).

## Prérequis

- **Node.js** : `24.11.1` (voir `frontend/.nvmrc`) et **npm** (`>= 11`)
- **Java** : JDK 21 (ciblé en `--release 21`) et Maven Wrapper (`backend/mvnw.cmd`)
- **Docker** & **Docker Compose** (PostgreSQL + Testcontainers)
- **Git** (dépôt à la racine ; hooks Husky configurés via `frontend/.husky`)

## Démarrage rapide

### Backend (`backend/`)

```powershell
cd backend
.\mvnw.cmd -B clean verify
docker compose up -d --build
```

### Frontend (`frontend/`)

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

Application disponible sur `http://localhost:3000` (proxy `/api` -> `http://localhost:8080`).

## État des étapes (résumé)

| Étape | Périmètre | Statut |
|---|---|---|
| 0 | Cadrage, backend fondations & compréhension produit | ✅ |
| 1 | Arborescence frontend & documentation d'architecture | ✅ |
| 2 | Configuration outillage, Vite/TS/ESLint/Vitest/Husky | 🟡 |
| 3 | Couche fondation (axios, intercepteurs, auth mémoire, UI, layout) | ⏳ |
| 4 | Fonctionnalité verticale : annuaire & fiches joueurs | ⏳ |
| 5 | Autres fonctionnalités métier (auth, clubs, guardian, paiement, messages, admin…) | ⏳ |
| 6 | Docker, nginx, CI/CD | ⏳ |

> Détail complet et vérifications dans [`docs/PROGRESS.md`](docs/PROGRESS.md).

## Carte de la documentation

| Document | À lire quand… |
|---|---|
| [`docs/PROGRESS.md`](docs/PROGRESS.md) | Au début de chaque session pour connaître l'état exact, les blocages et la prochaine action. |
| [`docs/frontend-architecture.md`](docs/frontend-architecture.md) | Avant de créer un module, une route, un composant UI ou une règle de sécurité front. |
| [`docs/backend-requirements.md`](docs/backend-requirements.md) | Avant de modifier `src/api/contract/` ou d'implémenter un contrôleur Spring Boot côté backend. |
| [`docs/Cahier des charges — FasoHoops.BF.md`](docs/Cahier%20des%20charges%20—%20FasoHoops.BF.md) | Pour vérifier une règle métier produit, un rôle ou un cas d'usage FEBBA. |

## Conventions

- **Commits** : Conventional Commits (`feat(players): ...`, `chore(frontend): ...`, `docs: ...`), validés par `commitlint`.
- **Branches** : `main` protégée, développement par étape avec tag `step-N` après validation.
- **Contrat API** : préfixe `/api/v1`, erreurs RFC 7807 (`ApiError`), pagination `PageResponse`.

## Problèmes fréquents

- **`ERESOLVE` avec `@eslint/js`** : installer explicitement `@eslint/js@9` pour rester compatible avec `eslint@9`.
- **Husky hors racine Git** : `prepare` exécute `cd .. && husky frontend/.husky` depuis `frontend/` pour enregistrer `core.hooksPath=frontend/.husky` à la racine du dépôt.
- **PowerShell et scripts locaux** : utiliser `.\mvnw.cmd` dans `backend/`.
