# Exigences Backend pour le Frontend — FasoHoops.BF

Ce document définit le contrat commun entre le frontend React et le backend Spring Boot (`backend/`). Une verticale full stack peut modifier le client, le contrôleur, le contrat et les tests dans le même jalon ; aucun contrat `PLAN` n'est présenté comme une API opérationnelle.

## 1. Préfixe, formats et contrat global

- **Préfixe** : `/api/v1` pour tous les endpoints REST.
- **Erreurs** : Problem Details JSON (`application/problem+json`, RFC 9457) avec extensions documentées (`code`, `timestamp`, `violations[]`). Le champ standard `detail` est mappé sans exposer d'information interne.
- **Pagination** : format `PageResponse` (`{ content, page, size, totalElements, totalPages }`).
- **OpenAPI** : exposition des contrôleurs métier sur `/v3/api-docs` afin de permettre la régénération des types front via `openapi-typescript`.

## 2. Authentification, cookies, CORS et CSRF

- **Access token** : JWT court (ex. 15 min) renvoyé dans le corps JSON du login/refresh, stocké uniquement en mémoire côté frontend, envoyé dans `Authorization: Bearer <token>`.
- **Refresh token** : cookie `HttpOnly`, `Secure` (en prod/HTTPS), `Path=/api/v1/auth`, **`SameSite=Strict`** (recommandé : l'application étant servie sur la même origine via proxy Vite en dev et nginx en prod, `SameSite=Strict` protège contre le CSRF tout en restant compatible avec le retour de CinetPay car le refresh est déclenché en XHR après chargement de la page).
- **CSRF** : `GET /api/v1/auth/csrf` initialise le cookie `XSRF-TOKEN` (lisible par le frontend) ; le client renvoie sa valeur dans `X-XSRF-TOKEN` sur les mutations. Spring valide le token sur toutes les méthodes non idempotentes. Refresh/logout vérifient aussi un `Origin` exact de la liste autorisée ; `SameSite` et CORS restent des couches complémentaires.
- **CORS** : en dev et en prod le trafic passe par la même origine (proxy Vite `/api` ou reverse proxy nginx). Si un accès cross-origin reste activé, maintenir une liste blanche explicite dans `CorsConfig` avec `allowCredentials(true)` (jamais `*`).
- **Statuts de compte** : l’inscription produit un compte `PENDING`. Un compte en attente peut se connecter aux parcours de compte et consulter son statut, mais aucune opération métier réservée à une structure validée ne doit lui être accordée; ces opérations exigent `ACCOUNT_APPROVED` côté serveur. Un compte `REJECTED` ne peut pas ouvrir ou renouveler une session. L’access token transporte le statut au moment de l’émission; sa révocation immédiate après changement de statut n’est pas garantie et doit rester dans la fenêtre courte du token (15 min maximum).

## 3. Règles d'autorisation et protection des mineurs

- Les gardes front (`RequireRole`, `RequireValidatedClub`) sont purement ergonomiques : **le backend reste l'autorité**.
- Pour les joueurs mineurs, le backend ne doit **jamais** renvoyer les coordonnées personnelles (`email`, `phone`, adresse) dans les réponses si l'appelant n'est pas autorisé ou si le consentement parental n'est pas accordé. Il doit exposer un champ explicite (ex. `contactVisible: boolean`) sur les DTO joueurs.
- Pour les clubs au statut `PENDING`, le backend doit rejeter (`403 ACCOUNT_NOT_VALIDATED`) toute création d'offre ou d'événement.

## 4. Paiement : parcours retenu

- **Décision de travail** : CinetPay par redirection, puis statut obtenu du backend. Le backend confirme le paiement à partir d'un webhook authentifié/signé et idempotent ; un retour navigateur ou un paramètre client ne constitue jamais une preuve de paiement. Le frontend ne collecte aucun OTP. Voir [`product-decisions.md`](product-decisions.md) pour les arbitrages à valider.

## 5. Endpoints attendus et niveau d'implémentation

La verticale Auth est présente dans le backend. Le parcours CSRF → register → login → me → refresh → logout et la persistance des comptes/tokens ont été exercés sur PostgreSQL local temporaire; rotation/rejeu, refus des identifiants et hachage Argon2id/compatibilité BCrypt sont testés. Le frontend réel utilise encore ses mocks et n'est pas encore validé contre ce backend. La CI complète et les scénarios d'abus/rate limiting restent à ajouter avant de déclarer le jalon d'identité achevé. Pour les joueurs, seul le profil privé du joueur connecté (`GET/PUT /api/v1/players/me`) est en cours d'implémentation; l'annuaire, les fiches publiques et les vues recruteur restent planifiés (`PLAN`).

| Domaine | Méthode & Chemin | Rôles | Remarques |
|---|---|---|---|
| Auth | `GET /api/v1/auth/csrf` | Public | Initialise le cookie CSRF avant les appels de mutation ; ne donne aucun accès métier |
| Auth | `POST /api/v1/auth/register` | Public | 3 étapes regroupées ou payload unique + rôle |
| Auth | `POST /api/v1/auth/login` | Public | Renvoie `accessToken` + `user` + pose cookie `refresh_token` |
| Auth | `POST /api/v1/auth/refresh` | Cookie | Lit cookie `refresh_token`, rotation, renvoie `accessToken` + `user` |
| Auth | `POST /api/v1/auth/logout` | Authentifié | Révoque la famille de refresh tokens et expire le cookie |
| Auth | `GET /api/v1/auth/me` | Authentifié | Profil utilisateur courant (`id`, `email`, `role`, `validationStatus`) |
| Joueurs | `GET /api/v1/players` | Public | Filtres `position`, `level`, `city`, `q`, `page`, `size` -> `PageResponse` |
| Joueurs | `GET /api/v1/players/{id}` | Public / Auth | Inclut `contactVisible`, masque coordonnées mineurs si `false` |
| Joueurs | `GET/PUT /api/v1/players/me` | `PLAYER` | Profil privé éditable du joueur connecté; implémentation en cours, non encore validée par CI |
| Clubs | `GET/POST /api/v1/clubs`, `GET/PUT/DELETE /api/v1/clubs/{id}` | `CLUB` / Public | Fiche club + statut FEBBA |
| Équipes | `GET/POST /api/v1/clubs/{id}/teams` | `CLUB` / Public | Équipes par catégorie/saison |
| Roster | `POST/PUT/DELETE /api/v1/teams/{teamId}/roster/{playerId?}` | `CLUB` | Ajout, bascule `STARTER`/`SUBSTITUTE`, retrait |
| Offres | `GET/POST /api/v1/offers`, `GET/PUT/DELETE /api/v1/offers/{id}` | Public / `CLUB` validé | Rejette `PENDING` à la création |
| Candidatures | `POST /api/v1/offers/{id}/apply`, `GET /api/v1/my/applications`, `GET /api/v1/offers/{id}/applications`, `PUT /api/v1/applications/{id}/status` | `PLAYER` / `CLUB` | Suivi et changement de statut |
| Tuteur | `POST /api/v1/consent/invite`, `POST /api/v1/consent/accept`, `PUT /api/v1/consent/{id}/revoke`, `GET /api/v1/my/consents` | `PLAYER` / Public(token) / `GUARDIAN` | Token envoyé en corps `POST`, jamais en query string |
| Messagerie | `GET/POST /api/v1/conversations`, `GET/POST /api/v1/conversations/{id}/messages`, `GET /api/v1/members` | Authentifié | Recherche membres pour nouveau message |
| Notifications | `GET /api/v1/notifications`, `PUT /api/v1/notifications/{id}/read` | Authentifié | Cloche de notifications |
| Événements | `GET/POST /api/v1/events`, `GET /api/v1/events/{id}`, `POST /api/v1/events/{id}/register` | Public / `CLUB` / `COACH` / `PLAYER` | Création bloquée si club `PENDING` |
| Stats | `GET /api/v1/stats/overview`, `GET /api/v1/stats/players/{id}` | Public / Auth | Lecture seule phase 2 |
| Abonnements | `GET /api/v1/subscriptions/plans` | Authentifié (sauf `ADMIN`) | Plans dynamiques en FCFA (XOF) |
| Paiement | `POST /api/v1/payments/initiate`, `GET /api/v1/payments/{txId}/status`, `GET /api/v1/payments/{txId}/receipt` | Authentifié (sauf `ADMIN`) | En-tête `Idempotency-Key` obligatoire sur `/initiate` ; aucun OTP collecté par l'application |
| Admin | `GET /api/v1/admin/validations`, `PUT /api/v1/admin/validations/{id}/approve`, `PUT /api/v1/admin/validations/{id}/reject` | `ADMIN` | File FEBBA avec motif de rejet |

## 6. Mandatory requirements for Phase B and later vertical slices

- **Protected contact data:** the backend must never send protected contact details in a public player DTO. The public DTO must not contain private email, phone, address, or equivalent fields. `contactVisible` is computed server-side from authorization, consent, and the applicable minor-privacy rules; the frontend must not infer it from age.
- **Minor minimization:** public responses must not contain a full date of birth. Use an age bracket or a defined category instead.
- **Bounded lists:** every list endpoint must cap page size. Sort and filter fields must be explicit allowlists; arbitrary field names must be rejected.
- **Deny by default:** every endpoint is protected by default and explicitly opens only the required public operations. Use `@PreAuthorize` or an equivalent backend authorization rule. Each endpoint requires tests for 401, 403, and the nominal authorized/public case.
- **Schema migrations:** Flyway is already configured and must remain the schema authority. Production must never use `ddl-auto=update`; use validated migrations instead.
- **Vertical-slice gate:** a frontend feature is not complete until its migration, persistence model, controller, authorization, backend tests, VERIFIED contract, real frontend API integration, aligned MSW handlers, frontend tests, and documentation are present.
