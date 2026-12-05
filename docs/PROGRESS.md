# FasoHoops progress

This file is the project source of truth. Statuses are: `✅ verified`, `written, not verified`, `in progress`, `⏳ to do`, and `⛔ blocked`. No item is ✅ without a command, date, and result recorded here. Do not move to the next phase without the owner's `OK`.

## Roadmap

| Phase | Scope | Status | Evidence / remaining work |
| --- | --- | --- | --- |
| A1 Stabilization | Docs, Git governance, CODEOWNERS, CI audit, mock E2E, backend verification | in progress | Owner-provided backend, mock E2E, audit, Docker, and gitleaks checks pass. Separate PRs, visibility gate, and CI admission remain. |
| A2 Auth security | Rate limits, trusted-proxy IP handling, progressive delay, production JWT validation, register MSW handler | ⏳ to do | Requires explicit A1 approval. |
| B Players | Paginated API, detail, `/me`, privacy rules, real frontend integration | ⏳ to do | No backend player controller. |
| C Clubs | Clubs, rosters, offers, applications, admin validations | ⏳ to do | Current club page is a prototype. |
| D Guardian | Consent, masking, messaging | ⏳ to do | No implementation. |
| E Events | Events and notifications | ⏳ to do | No implementation. |
| F Subscriptions | CinetPay redirect, status return, `Idempotency-Key` | ⏳ to do | Contract only. |
| G Statistics | Statistics APIs and UI | ⏳ to do | No implementation. |
| H Hardening | Docker, nginx headers, real-backend E2E, axe-core, tags, deployment, blocking scans | ⏳ to do | Not started. |

## Current truth

- Auth routes exist in `backend/src/main/java/bf/fasohoops/api/auth/AuthController.java`; owner-provided `mvn verify` is ✅ verified.
- The home route still renders `SportHomePlaceholder` in `frontend/src/app/router.tsx`; it is ⏳ to do as a finished product page.
- Player pages use MSW contracts, but no backend player controller exists; Phase B is ⏳ to do.
- Fonts are Instrument Serif and Plus Jakarta Sans, as declared in `frontend/package.json`.
- The current branch is `test/e2e-foundation`. It is stacked on the auth commits from `docs/product-decisions`.

## Owner-provided evidence — 2026-12-05

| Command | Result |
| --- | --- |
| `java -version` | ✅ verified — Temurin/OpenJDK 21.0.13.102. |
| `docker version`, `docker ps` | ✅ verified — Docker Desktop 4.96.3, Engine 29.9.2, API 1.56; daemon available. |
| `./mvnw.cmd -B verify` from `backend/` | ✅ verified — 20 tests, 0 failures, 0 errors, 0 skipped; `BUILD SUCCESS`. |
| `npm run test:e2e` from `frontend/` | ✅ verified — `E2E_EXIT=0`; 2 mock tests passed. |
| `npm audit --omit=dev` from `frontend/` | ✅ verified — `AUDIT_EXIT=0`; found 0 vulnerabilities. |
| `gitleaks detect --source . --log-opts="--all" --redact` | ✅ verified — 26 commits scanned; no leaks found. |
| `git config core.autocrlf` | ✅ verified — `true`. |
| `gh repo view Aziliz-KABORE/Fasohoops2 --json visibility -q .visibility` | ⛔ blocked — `gh` was not recognized; visibility remains unknown. |
| `git branch -vv`, merge-base, and graph commands | ✅ verified — `dev` is 3 commits ahead of origin; `docs/product-decisions` is 5 commits ahead of origin; `test/e2e-foundation` contains the auth and E2E commits. |

## Test database topology

`ApplicationContextTest`, `FlywayMigrationIntegrationTest`, and `HealthCheckIntegrationTest` use the shared static PostgreSQL 16 Testcontainer through `@ServiceConnection`. `AuthPersistenceIntegrationTest` imports the same configuration directly. The test profile does not depend on an external datasource variable. The owner-provided 20-test `mvn verify` result verifies this wiring.

Docker is mandatory for these Testcontainers tests. A standalone PostgreSQL service is not a substitute for the Testcontainers runtime.

Testcontainers 1.21.4 is in `backend/pom.xml`. The Docker 29 compatibility conclusion is based on the Testcontainers release notes and the owner-provided `mvn verify` success, not memory. The isolated bump did not change Spring Boot or springdoc.

## E2E topology

- Mock projects use port 4174 and build with `VITE_ENABLE_MOCKS=true`.
- Real projects use port 4173 and are included only when `E2E_REAL_BACKEND=1`.
- `reuseExistingServer=false` is configured.
- Native Playwright `webServer` commands are used; `check-port.mjs` only provides a clearer port-conflict message.
- The production build check reported `MOCK_SERVICE_WORKER_PRESENT=False`; an `rg -n -i "msw|setupWorker" frontend/dist --glob '*.js'` scan returned `NO_MATCHES`.

## A1 remaining

- Add the validated mock E2E job to CI in a separate PR after the branch gates are prepared.
- Run a staged-content and full-history gitleaks gate before every push.
- Confirm repository visibility is `PRIVATE`; the supplied `gh` command was unavailable.
- Create separate branches and PRs from pushed `dev`.
- Do not start A2 without the owner's `OK`.

## Phase gate

Phase A1 remains **in progress**. A2 is not started.
