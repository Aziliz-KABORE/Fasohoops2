# FasoHoops.BF

Plateforme nationale de détection, de recrutement et de suivi du basketball burkinabè, en partenariat avec la FEBBA.

## Prerequisites

- Node.js `24.11.1` and npm `>= 11` (`frontend/.nvmrc`)
- JDK 17 and Maven Wrapper (`backend/mvnw.cmd`)
- Docker and Docker Compose for PostgreSQL and Testcontainers
- Git and the repository hooks configured through `frontend/.husky`

## Quick start

### Backend

```powershell
cd backend
Copy-Item .env.example .env
docker compose up -d --build
.\mvnw.cmd -B clean verify
```

The verification suite uses Testcontainers, so Docker must be running. See `docs/PROGRESS.md` for the evidence ledger.

### Frontend

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

The application is available at `http://localhost:3000`; `/api` is proxied to Spring Boot on port 8080.

## Roadmap

The single roadmap is recorded in [`docs/PROGRESS.md`](docs/PROGRESS.md). Work proceeds through lettered phases and does not move to the next phase without explicit approval.

| Phase | Scope | Status |
| --- | --- | --- |
| A1 | Stabilization | in progress |
| A2 | Auth security | ⏳ to do |
| B | Players | ⏳ to do |
| C | Clubs, recruitment, applications, admin | ⏳ to do |
| D | Guardian and messaging | ⏳ to do |
| E | Events and notifications | ⏳ to do |
| F | Subscriptions and payments | ⏳ to do |
| G | Statistics | ⏳ to do |
| H | Hardening and delivery | ⏳ to do |

Phase A1 is not closed. The current evidence includes a backend `mvn verify` BUILD FAILURE with 5 errors and a mock E2E command that does not yet exit cleanly. The mock E2E CI job must remain out of `ci.yml` until it passes locally with a clean exit. See the evidence ledger in [`docs/PROGRESS.md`](docs/PROGRESS.md).

## Engineering rules

- Every feature is a complete vertical slice: migration, persistence, controller, authorization, backend tests, VERIFIED contract, real frontend integration, aligned MSW mocks, tests, and documentation.
- The source-of-truth fonts are Instrument Serif and Plus Jakarta Sans.
- Commits use Conventional Commits.
- Each phase uses a branch from `dev`, a PR into `dev`, and a tag only after verification.
- Never force-push.
- Never commit secrets, `.env` files, or build artifacts.

## Documentation

- [`docs/PROGRESS.md`](docs/PROGRESS.md) — source of truth and verification ledger.
- [`docs/frontend-architecture.md`](docs/frontend-architecture.md) — frontend architecture and security rules.
- [`docs/backend-requirements.md`](docs/backend-requirements.md) — backend contract and vertical-slice requirements.
- [`docs/product-decisions.md`](docs/product-decisions.md) — product vocabulary and decisions.
- [`docs/Cahier des charges — FasoHoops.BF.md`](docs/Cahier%20des%20charges%20%E2%80%94%20FasoHoops.BF.md) — product requirements.
