# FasoHoops progress

This file is the project source of truth. Statuses are: `✅ verified`, `written, not verified`, `in progress`, `⏳ to do`, and `⛔ blocked`. No item is ✅ without a command, date, and result recorded here. Do not move to the next phase without the owner's `OK`.

## Roadmap

| Phase | Scope | Status | Evidence / remaining work |
| --- | --- | --- | --- |
| A1 Stabilization | Docs, Git governance, CODEOWNERS, CI audit, mock E2E, backend verification | in progress | Frontend Next.js migration and ADR-003 are implemented locally on 2026-12-17; local tests/build recorded below. PR12 CI is still red on its remote head d2d5af3 and has not run against these uncommitted changes. Backend, review and merge gates remain. |
| A2 Auth security | Rate limits, trusted-proxy IP handling, progressive delay, production JWT validation, register MSW handler | ⏳ to do | Requires explicit A1 approval. |
| B Players | Paginated API, detail, `/me`, privacy rules, real frontend integration | ⏳ to do | No backend player controller. |
| C Clubs | Clubs, rosters, offers, applications, admin validations | ⏳ to do | Current club page is a prototype. |
| D Guardian | Consent, masking, messaging | ⏳ to do | No implementation. |
| E Events | Events and notifications | ⏳ to do | No implementation. |
| F Subscriptions | CinetPay redirect, status return, `Idempotency-Key` | ⏳ to do | Contract only. |
| G Statistics | Statistics APIs and UI | ⏳ to do | No implementation. |
| H Hardening | Docker, nginx headers, real-backend E2E, axe-core, tags, deployment, blocking scans | ⏳ to do | Not started. |

## Current truth

- Auth routes exist in `backend/src/main/java/bf/fasohoops/api/auth/AuthController.java`; owner-provided `mvn verify` is ✅ verified (2026-12-05, Temurin/OpenJDK 21.0.13.102, 20 tests, 0 failures).
- The home route renders the existing home page through Next App Router; product completion remains ⏳ to do.
- Player pages use MSW contracts, but no backend player controller exists; Phase B is ⏳ to do.
- Fonts are Instrument Serif and Plus Jakarta Sans, as declared in `frontend/package.json`.
- Active consolidation PR is **PR12** (`tranche-0/stack-alignment`). PR10 (`test/e2e-foundation`) was closed and its fixes are carried into PR12 (2026-12-15); no GitHub publication/commit/push performed by this documentation update.
- Backend target remains **Java 17 + Spring Boot 3.5.16** per ADR-001. Frontend target is now **Next.js 16 App Router + React 19** per ADR-003; Vite remains only for Vitest.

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

- Mock projects use port 4174 and run with `NEXT_PUBLIC_ENABLE_MOCKS=true`.
- Real projects use port 4173 and are included only when `E2E_REAL_BACKEND=1`.
- `reuseExistingServer=false` is configured.
- Native Playwright `webServer` commands are used; `check-port.mjs` only provides a clearer port-conflict message.
- Production build runs the MSW worker cleanup before `next build`; final check on 2026-12-17: `public/mockServiceWorker.js` absent and `grep` found no `msw/browser` or `setupWorker` in `.next/static/chunks` or `.next/server/app`.

## A1 remaining

- Add the validated mock E2E job to CI in a separate PR after the branch gates are prepared.
- Run a staged-content and full-history gitleaks gate before every push.
- Confirm repository visibility is `PRIVATE`; the supplied `gh` command was unavailable.
- Consolidation PR10 -> PR12: PR10 fermée, correctifs portés dans PR12 (décision utilisateur 2026-12-15, voir `docs/decisions/ADR-002-consolidation-pr.md`). Garder une seule PR ouverte pour cette tranche.
- PR12 pre-merge evidence still missing: CI verte sur PR12, revue/validation owner, et preuves de commandes datées pour les correctifs de stack/auth/e2e.
- Do not start A2 without the owner's `OK`.

## Journal de bord (suivi)

| Date | Statut | Élément | Preuve / note |
| --- | --- | --- | --- |
| 2026-12-15 | in progress | Consolidation PR10 -> PR12 | PR10 fermée; correctifs portés dans PR12. Décision de regroupement validée par l'utilisateur (2026-12-15). Aucune publication GitHub / commit / push effectué par cet agent. |
| 2026-12-15 | written, not verified | Alignement stack cible MVP Java 17 / Spring Boot 3.5.16 | Alignement documenté/ciblé dans PR12 selon ADR-001 et cahier des charges. Aucune commande de build/test CI enregistrée dans cette mise à jour doc. |
| 2026-12-15 | written, not verified | Intégration Sentry backend | Configuration portée dans PR12; exécution non vérifiée par commande enregistrée ici. |
| 2026-12-15 | written, not verified | Socle auth Argon2id + fondation auth/E2E frontend | Travaux de correctif/socle portés dans PR12 (auth, Argon2id, e2e frontend). Pas de `mvn verify`/`npm run test:e2e`/CI verte datés pour PR12 dans cette mise à jour; conserver le statut non vérifié. |
| 2026-12-15 | in progress | Nettoyage artefacts `frontend/dist-e2e-mock/**` | Suppression demandée dans le périmètre PR12; vérification finale CI/revue requise avant merge. |
| 2026-12-17 | in progress | Migration frontend vers Next.js 16 App Router | Implémentation avec routes App Router, React 19, retrait React Router, rewrite API et ADR-003. Node v24.22.3: `npm run lint` exit 0 (3 avertissements); `npm run typecheck` exit 0; `npm test` 11 fichiers / 22 tests passés; E2E mock 2 scénarios passés avec assertions que le contrôleur MSW est actif et toutes les réponses `/api` proviennent du Service Worker; aucun log proxy/ECONNREFUSED après correction; `npm run build` exit 0, 21 routes; `npm run size` exit 0, plus grosse route 234.0 KiB gzip, budget 250 KiB respecté; `npm audit --omit=dev` 0 vulnérabilité; worker absent de `public/` et aucun import worker trouvé dans bundles serveur/client; `git diff --check` exit 0. Le test renforcé a révélé le double appel `worker.start()` sous React Strict Mode; démarrage rendu idempotent et l'interface démo bloque maintenant si MSW échoue. PR12 distante reste sur l'ancien SHA d2d5af3; vérifier la nouvelle exécution CI GitHub après publication du commit.

## Phase gate

Phase A1 remains **in progress**. A2 is not started.
