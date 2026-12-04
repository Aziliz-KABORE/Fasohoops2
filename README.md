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
Copy-Item .env.example .env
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
| 0 | Reprise et vérité du dépôt | 🔄 |
| 1 | Décisions produit et contrat API | ⏳ |
| 2 | Backend sécurité et identité | ⏳ |
| 3 | Verticale joueurs full stack | 🟡 Frontend prototype avec mocks |
| 4 | Recrutement et rôles | 🟡 Prototype partiel, API absente |
| 5 | Consentement, messagerie et événements | ⏳ |
| 6 | Statistiques et paiements | ⏳ |
| 7 | Expérience et accessibilité | 🔄 |
| 8 | Livraison et exploitation | ⏳ |
| 9 | Préproduction et pilote | ⏳ |

> Détail complet et vérifications dans [`docs/PROGRESS.md`](docs/PROGRESS.md).
> Plan de reprise, critères de sortie et sécurisation de la branche `dev` : [`docs/implementation-roadmap.md`](docs/implementation-roadmap.md).

> Le frontend utilise des données simulées en développement lorsque `VITE_ENABLE_MOCKS=true`. Les parcours métier ne sont pas encore intégrés au backend ; consultez la progression avant toute démonstration avec des données réelles.

## Carte de la documentation

| Document | À lire quand… |
|---|---|
| [`docs/PROGRESS.md`](docs/PROGRESS.md) | Au début de chaque session pour connaître l'état exact, les blocages et la prochaine action. |
| [`docs/frontend-architecture.md`](docs/frontend-architecture.md) | Avant de créer un module, une route, un composant UI ou une règle de sécurité front. |
| [`docs/backend-requirements.md`](docs/backend-requirements.md) | Avant de modifier `src/api/contract/` ou d'implémenter un contrôleur Spring Boot côté backend. |
| [`docs/product-decisions.md`](docs/product-decisions.md) | Pour le vocabulaire, les règles de visibilité, les décisions de travail et les arbitrages MVP à valider. |
| [`docs/Cahier des charges — FasoHoops.BF.md`](docs/Cahier%20des%20charges%20—%20FasoHoops.BF.md) | Pour vérifier une règle métier produit, un rôle ou un cas d'usage FEBBA. |

## Conventions

- **Commits** : Conventional Commits (`feat(players): ...`, `chore(frontend): ...`, `docs: ...`), validés par `commitlint`.
- **Branches** : `main` protégée, développement par étape avec tag `step-N` après validation.
- **Contrat API** : préfixe `/api/v1`, erreurs RFC 9457 (`ApiError`), pagination `PageResponse`.

## Problèmes fréquents

- **`ERESOLVE` avec `@eslint/js`** : installer explicitement `@eslint/js@9` pour rester compatible avec `eslint@9`.
- **Husky hors racine Git** : `prepare` exécute `cd .. && husky frontend/.husky` depuis `frontend/` pour enregistrer `core.hooksPath=frontend/.husky` à la racine du dépôt.
- **PowerShell et scripts locaux** : utiliser `.\mvnw.cmd` dans `backend/`.
