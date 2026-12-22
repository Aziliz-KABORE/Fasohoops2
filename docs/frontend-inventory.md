# FasoHoops.BF — frontend inventory (local draft)

Status: Step 1 read-only inventory. This file is a local draft and is intentionally not committed.

The repository is currently on `dev`. PR #34 is still open, so this inventory describes the
checked-out `dev` tree, not the unmerged Step 0 branch. No generated `/v3/api-docs` JSON/YAML
artifact was found in the clone. API comparisons below use the backend controllers, DTO records,
`docs/backend-requirements.md`, and `OpenApiConfig.java`; a live `/v3/api-docs` request was **NOT RUN**.

## 1. Route map

The route groups `(public)` and `(app)` are Next route groups and do not appear in URLs. The
`(app)` layout wraps every page in `RequireAuth`; `RequireRole` and `RequireValidatedClub` are
additional UI guards only. Backend authorization remains authoritative.

| Route | UI role requirement | Current page / role |
|---|---|---|
| `/` | Public | Home / platform introduction |
| `/connexion` | Public | Login and MFA challenge; this is the login route, not `/login` |
| `/inscription` | Public | Three-step registration for player, club, coach, agent, guardian |
| `/acces-refuse` | Public | Forbidden/access-denied screen |
| `/consentement/accepter` | Public | Guardian consent acceptance from an invitation token |
| `/joueurs` | Public | Player directory, filters, pagination |
| `/joueurs/[id]` | Public | Player detail; current UI shows contact conditionally on `contactVisible` |
| `/recrutement` | Public | Recruitment offers placeholder |
| `/evenements` | Public | Events and detections placeholder |
| `/statistiques` | Public | National statistics placeholder |
| `/abonnements` | Public | Subscription plans placeholder |
| `/paiement/retour` | Public | Payment return placeholder |
| `/tableau-de-bord` | Authenticated: PLAYER, COACH, AGENT land here by role router | Generic dashboard placeholder |
| `/profil` | Authenticated | Current profile placeholder; no explicit role guard |
| `/messages` | Authenticated | Messaging placeholder |
| `/tuteur/consentements` | Authenticated in layout; no explicit UI role guard | Guardian consents placeholder |
| `/club/tableau-de-bord` | `CLUB` and displayed as blocked until validation is `APPROVED` | Club dashboard with recruitment-offer form |
| `/club/equipes` | Authenticated in layout; no explicit role guard | Club teams placeholder |
| `/club/offres` | Authenticated in layout; no explicit role guard | Club offers placeholder |
| `/admin/validations` | `ADMIN` via `RequireRole` | FEBBA validation placeholder |

Role landing logic in `src/app/routes.ts` sends `ADMIN` to `/admin/validations`, `CLUB` to
`/club/tableau-de-bord`, `GUARDIAN` to `/tuteur/consentements`, and `PLAYER`, `COACH`, `AGENT`
to `/tableau-de-bord`.

## 2. Components, tokens, and fonts

### Application structure

- `src/app/layout.tsx`: root metadata, French document language, global CSS, theme-init script,
  and `AppProviders`.
- `src/app/(public)/layout.tsx`: `PublicLayout`.
- `src/app/(app)/layout.tsx`: `RequireAuth` plus `AppLayout`.
- `src/app/providers.tsx`: React Query, session context, CSRF/refresh bootstrap, mock worker
  bootstrap.
- `src/app/routes.ts`: route constants and role landing map.
- `src/app/guards/`: `RequireAuth`, `RequireRole`, and `RequireValidatedClub`.
- `src/app/HomePage.tsx` and `SectionPlaceholder.tsx`: home and fallback page composition.

### Shared UI

Defined in `src/shared/ui/`:

- `Button.tsx`: primary, secondary, outline, ghost variants; loading state and focus styles.
- `Input.tsx`: labelled input, error text, 44px minimum height.
- `Card.tsx`: surface card with border, radius, and shadow.
- `Badge.tsx`: neutral, orange, gold, success, danger tones.
- `Skeleton.tsx`: loading placeholder with pulse animation.
- `EmptyState.tsx` and `ErrorState.tsx`: empty and retryable error states.
- `ErrorBoundary.tsx`, `OfflineBanner.tsx`, `Pagination.tsx`.
- `FasoHoopsLogo.tsx`: current text/mark logo treatment; no vector direction system yet.

Feature components and pages are in `features/auth`, `features/players`, `features/clubs`, and
`features/guardian`. Player-specific reusable pieces are `PlayerCard.tsx`, `PlayerFilters.tsx`,
`usePlayersSearch.ts`, and the player schemas/API modules.

### Current style tokens

Defined in `src/index.css` as CSS variables:

- Light: `--fh-bg #f8fafc`, `--fh-surface #ffffff`, `--fh-text #16192b`,
  `--fh-muted #475569`, `--fh-accent #e8590c`, `--fh-gold #f2a93b`,
  `--fh-border #e2e8f0`.
- Dark: `--fh-bg #0f1220`, `--fh-surface #1e2238`, `--fh-text #f1f5f9`,
  `--fh-muted #94a3b8`, `--fh-accent #e8590c`, `--fh-gold #f2a93b`,
  `--fh-border #2e3454`.

Defined in `tailwind.config.ts`:

- Brand colors: navy `#16192B`, orange `#E8590C`, gold `#F2A93B`.
- Surfaces: light `#F8FAFC`, dark `#0F1220`, light card `#FFFFFF`, dark card `#1E2238`.
- Fonts: `serif` = Instrument Serif; `sans` = Plus Jakarta Sans.
- Radii: `card 0.875rem`, `pill 9999px`.
- Shadows: `card` and `elevated`.
- Motion: `duration-ui 200ms`.

There is no formal spacing scale, typography scale, motion token set, z-index scale, or contrast
test record yet. Reduced motion is handled globally in `src/index.css` with a
`prefers-reduced-motion: reduce` media query. The theme is class-based (`darkMode: 'class'`),
initialized in `public/theme-init.js` from `localStorage` or `prefers-color-scheme`, and toggled
by `src/shared/hooks/useTheme.ts`. A night theme already exists; it is not yet a complete design
system or audited for WCAG AA.

### Fonts currently used

- Instrument Serif, local package `@fontsource/instrument-serif`, imported in `src/index.css`.
- Plus Jakarta Sans, local package `@fontsource/plus-jakarta-sans`, weights 400/500/600/700,
  imported in `src/index.css`.
- These are not loaded through `next/font`; the requested condensed sports display font is not
  present yet.

## 3. API client and MSW comparison

### Client architecture

- `src/api/http/axiosClient.ts`: same-origin Axios client, credentials and XSRF enabled, 15s
  timeout.
- `src/api/http/interceptors.ts`: in-memory access token bridge, bearer injection, one-flight
  refresh queue, session-expiry callback.
- `src/api/http/errorMapper.ts` and `types.ts`: maps Problem Details-like responses into UI
  errors and field errors.
- `src/features/*/api/`: auth, player, and consent API functions.
- `src/api/contract/`: handwritten auth, player, consent, and payment endpoint/types. The index
  explicitly says these are `PLAN` contracts pending generated OpenAPI types.

### Mocked endpoints

| MSW handler | Expected backend endpoint | Comparison / mismatch |
|---|---|---|
| `GET /api/v1/auth/csrf` | `GET /api/v1/auth/csrf` | Shape `{ token }` matches `CsrfResponse` in backend source. Cookie behavior is simplified in the mock. |
| `POST /api/v1/auth/register` | `POST /api/v1/auth/register` | Response shape is broadly `LoginResponse`; mock accepts duplicate email and returns a simplified error. Backend validates password min 10, field lengths, role pattern, and returns Problem Details. |
| `POST /api/v1/auth/login` | `POST /api/v1/auth/login` | Success shape matches the session response. Mock only checks password length `>= 6`; backend validates non-blank/max 128 and applies rate limiting and account rules. |
| `POST /api/v1/auth/mfa/verify` | `POST /api/v1/auth/mfa/verify` | Success shape matches. Mock accepts fixed `123456` or any backup code length `>= 8`; backend applies exact validation and real challenge state. |
| `POST /api/v1/auth/password/forgot` | `POST /api/v1/auth/password/forgot` | Message/status is represented, but mock omits Problem Details/rate-limit behavior. |
| `POST /api/v1/auth/email/resend` | `POST /api/v1/auth/email/resend` | Same status-message intent; mock does not validate the email payload or rate limiting. |
| `POST /api/v1/auth/refresh` | `POST /api/v1/auth/refresh` | Success shape matches; mock accepts any cookie matching a regex and returns a fixed player, while backend rotates/revokes refresh-token families. |
| `POST /api/v1/auth/logout` | `POST /api/v1/auth/logout` | Both return 204; backend requires bearer auth and expires the cookie, while mock does neither. |
| `GET /api/v1/auth/me` | `GET /api/v1/auth/me` | Mock returns the first user regardless of bearer identity; backend derives the account from JWT. |
| `GET /api/v1/players` | No player controller is present in the checked-out backend; documented as PLAN | Mock provides a full `PageResponse` and filters. This is ahead of the backend source. |
| `GET /api/v1/players/{id}` | No player detail controller is present; only privacy preview exists | Mock returns `PlayerDetail`, including private contact fields when `contactVisible`; backend privacy contract instead exposes a minimized `MinorSafeProfileView`. |

### Missing mocks and contract gaps

- Auth API functions exist but have no MSW handlers for email verification, password reset,
  password change, MFA enrollment, MFA confirmation, or MFA disable.
- `POST /api/v1/consent/accept` is called by the frontend but has no MSW handler. The frontend
  sends only `{ token }`; backend accepts optional `consentVersion` and `relationship`, so the
  client contract is incomplete.
- Guardian invite, revoke, and list endpoints have no frontend API or MSW handlers. The backend
  controller currently exposes `/guardian/invitations`, `/guardian/consents/{playerId}/revoke`,
  and `/guardian/consents`; `docs/backend-requirements.md` describes different planned paths
  (`/consent/invite`, `/consent/{id}/revoke`, `/my/consents`). This is a backend-doc/source
  mismatch that must be settled before integration.
- Payment endpoint types exist, but there is no payment API implementation or MSW handler.
- `PLAYER_ENDPOINTS.me` exists, but no matching backend controller is present in this checkout.
- The frontend `PlayerSummary`/`PlayerDetail` shapes include `age`, `heightCm`, `weightKg`,
  `nationality`, `bio`, video, and contact fields. The only privacy DTO visible in backend source
  is `MinorSafeProfileView` (`playerId`, `fullName`, `city`, `position`, `level`, `ageBand`,
  `isMinor`, `discoverable`, `contactVisible`). The shapes are not aligned and the frontend must
  not infer or display protected minor data.
- Mock errors use `{ status, code, detail/message }` and omit the backend RFC 9457 fields
  `type`, `title`, `instance`, `timestamp`, and `violations`. Error handlers also return
  `message` in some 404 mock cases where the backend standard uses `detail`.
- No OpenAPI artifact was found, and no live `/v3/api-docs` fetch was executed, so exact schema
  generation and operation-level validation remain **NOT RUN**.

## 4. Current pages: strengths and redesign needs

### Relatively strong foundations

- Home: clear mission statement, three value cards, and a recognizable Burkina/FEBBA accent
  direction; needs a stronger hero and proof points but provides a useful base.
- Player directory: real filters, debounced search, pagination, loading, empty, error, and retry
  states; it is the most complete product surface.
- Player detail: clear identity, FEBBA badge, measurements, biography, and a visible privacy/
  contact branch; it needs the requested richer profile and stricter API-driven privacy.
- Login and registration: form validation, role selection, MFA branch, and consistent shared
  `Button`, `Card`, and `Input` components.
- Public layout: working light/dark toggle, keyboard-visible focus outline, 44px theme control,
  responsive mobile bottom navigation, and a footer on desktop.

### Pages that need redesign

- `/recrutement`, `/evenements`, `/statistiques`, `/abonnements`, `/paiement/retour`: generic
  `SectionPlaceholder`; no product content or states.
- `/tableau-de-bord`, `/profil`, `/messages`, `/tuteur/consentements`, `/club/equipes`,
  `/club/offres`: placeholders; no role-specific workflows, data, or responsive information
  hierarchy.
- `/admin/validations`: only an access guard plus placeholder; no FEBBA review queue.
- `/club/tableau-de-bord`: the form is functional-looking but has no API integration and repeats
  the offer surface without a complete club information architecture.
- Header/navigation: no fixed compact-on-scroll behavior, search, notifications, role navigation,
  or mobile menu; public and authenticated shells are inconsistent.
- Profile detail: no seasons, videos, shot chart, achievements, timeline, recommendations,
  sharing, owner edit mode, or API-driven minor/visitor field policy.
- Typography and copy: current files contain visible mojibake in several French strings, and the
  serif font is editorial rather than condensed sports display. This should be corrected before
  art-direction work.
- Tooling: the Next app coexists with Vite leftovers (`index.html`, `src/main.tsx`, `vite.config.ts`,
  `vite-env.d.ts`, and Vite-oriented Vitest setup). The checked-out `dev` package scripts still
  force Webpack; the accepted Step 0 PR is not merged into this clone yet.

## 5. Redesign plan for Steps 2–6

| Step | Size | Scope | Main risks / controls |
|---|---:|---|---|
| 2 — design system | L | CSS-variable token system, day/night themes, local `next/font`, AA contrast audit, base components, SVG logo directions | Keep first-load bundles under 250 KiB gzip; avoid adding a large icon/font package; validate contrast in both themes and preserve no-flash initialization. |
| 3 — animations | M | court-line hero, ball, counters, scroll reveal, transitions, shot chart | Budget all animation assets under 60 KiB combined; CSS-first and lazy-load chart code; disable or simplify everything under `prefers-reduced-motion`; test 3G before/after. |
| 4 — header/footer | M | fixed compacting header, role-display navigation, search, notifications, theme toggle, mobile menu, accessible footer | Keep authorization server-side; avoid layout shift and keyboard traps; touch targets >=44px; keep mobile navigation usable at 360px. |
| 5 — player profile | L | cover/identity, verified state, measurements, season stats, videos, shot chart, achievements, timeline, recommendations, sharing, owner edit mode | API privacy is the hard gate: render only fields returned by the API for minors/visitors; no hard-coded contact/DOB/photos; lazy-load media and charts. |
| 6 — consistency | L | shared shells/components/states across auth, MFA, guardian, search, offers, dashboards; site map; OpenAPI/MSW alignment | Contract drift is currently high; settle backend paths and generate types before broad UI integration; preserve RFC 9457 errors and loading semantics. |

Global constraints: maintain the 250 KiB gzip first-load budget, keep critical paths usable on 3G,
avoid blocking access on font/media/animation work, and test reduced-motion behavior in every
animated surface.

## 6. Screenshot inventory

A night theme already exists (`.dark`, `theme-init.js`, `useTheme`). Actual screenshot capture was
**NOT RUN** in this read-only inventory, so no screenshot files are claimed here. The required
capture matrix for the next visual review is:

| Key page | 360 day | 360 night | 768 day | 768 night | 1280 day | 1280 night |
|---|---|---|---|---|---|---|
| Home `/` | NOT RUN | NOT RUN | NOT RUN | NOT RUN | NOT RUN | NOT RUN |
| Login `/connexion` | NOT RUN | NOT RUN | NOT RUN | NOT RUN | NOT RUN | NOT RUN |
| Registration `/inscription` | NOT RUN | NOT RUN | NOT RUN | NOT RUN | NOT RUN | NOT RUN |
| Player directory `/joueurs` | NOT RUN | NOT RUN | NOT RUN | NOT RUN | NOT RUN | NOT RUN |
| Player detail `/joueurs/plr-1` | NOT RUN | NOT RUN | NOT RUN | NOT RUN | NOT RUN | NOT RUN |
| Club dashboard `/club/tableau-de-bord` | NOT RUN | NOT RUN | NOT RUN | NOT RUN | NOT RUN | NOT RUN |
| Authenticated dashboard `/tableau-de-bord` | NOT RUN | NOT RUN | NOT RUN | NOT RUN | NOT RUN | NOT RUN |
| Consent `/consentement/accepter` | NOT RUN | NOT RUN | NOT RUN | NOT RUN | NOT RUN | NOT RUN |

## Follow-ups before Step 2

1. Merge PR #34 and refresh this clone to the merged `dev` state.
2. Obtain or generate the authoritative `/v3/api-docs` artifact and settle the guardian path
   discrepancy.
3. Remove or formally exclude Vite leftovers in a separate approved change; do not mix that with
   the design-system PR.
4. Approve a visual direction and the screenshot capture matrix.
