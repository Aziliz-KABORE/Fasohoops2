# Exigences Backend pour le Frontend — FasoHoops.BF

Ce document liste tout ce dont le frontend React a besoin de la part du backend Spring Boot (`backend/`). **Le frontend ne modifie pas le backend.**

## 1. Préfixe, formats et contrat global

- **Préfixe** : `/api/v1` pour tous les endpoints REST.
- **Erreurs** : format RFC 7807 (`application/problem+json`) conforme à `ApiError` (`type`, `title`, `status`, `code`, `message`, `instance`, `timestamp`, `violations[]`).
- **Pagination** : format `PageResponse` (`{ content, page, size, totalElements, totalPages }`).
- **OpenAPI** : exposition des contrôleurs métier sur `/v3/api-docs` afin de permettre la régénération des types front via `openapi-typescript`.

## 2. Authentification, cookies, CORS et CSRF

- **Access token** : JWT court (ex. 15 min) renvoyé dans le corps JSON du login/refresh, stocké uniquement en mémoire côté frontend, envoyé dans `Authorization: Bearer <token>`.
- **Refresh token** : cookie `HttpOnly`, `Secure` (en prod/HTTPS), `Path=/api/v1/auth`, **`SameSite=Strict`** (recommandé : l'application étant servie sur la même origine via proxy Vite en dev et nginx en prod, `SameSite=Strict` protège contre le CSRF tout en restant compatible avec le retour de CinetPay car le refresh est déclenché en XHR après chargement de la page).
- **CSRF** : même avec `SameSite=Strict`, vérifier côté backend soit l'en-tête `Origin`/`Referer`, soit un en-tête personnalisé (ex. `X-Requested-With: XMLHttpRequest`) ou un cookie CSRF `XSRF-TOKEN` lisible pour les requêtes mutantes utilisant des cookies (`/auth/refresh`, `/auth/logout`).
- **CORS** : en dev et en prod le trafic passe par la même origine (proxy Vite `/api` ou reverse proxy nginx). Si un accès cross-origin reste activé, maintenir une liste blanche explicite dans `CorsConfig` avec `allowCredentials(true)` (jamais `*`).

## 3. Règles d'autorisation et protection des mineurs

- Les gardes front (`RequireRole`, `RequireValidatedClub`) sont purement ergonomiques : **le backend reste l'autorité**.
- Pour les joueurs mineurs, le backend ne doit **jamais** renvoyer les coordonnées personnelles (`email`, `phone`, adresse) dans les réponses si l'appelant n'est pas autorisé ou si le consentement parental n'est pas accordé. Il doit exposer un champ explicite (ex. `contactVisible: boolean`) sur les DTO joueurs.
- Pour les clubs au statut `PENDING`, le backend doit rejeter (`403 ACCOUNT_NOT_VALIDATED`) toute création d'offre ou d'événement.

## 4. Divergence paiement : CinetPay vs LigdiCash / OTP

- **Cahier des charges** : prévoit **CinetPay** (Orange Money, Moov Money, cartes) par redirection + webhook signé.
- **Prompt initial front** : mentionne Orange Money, Moov Money et **LigdiCash** avec saisie OTP directe.
- **Décision MVP** : le frontend implémente d'abord la **redirection vers passerelle (CinetPay)** puis le retour sur `/paiement/retour` avec polling API (`GET /api/v1/payments/{txId}/status`) et en-tête `Idempotency-Key` (UUID). Le modèle OTP direct est défini dans `payments.contract.ts` mais désactivé (`featureFlags.otpDirect = false`).

## 5. Endpoints attendus (`@status PLAN` — absents du backend actuel)

| Domaine | Méthode & Chemin | Rôles | Remarques |
|---|---|---|---|
| Auth | `POST /api/v1/auth/register` | Public | 3 étapes regroupées ou payload unique + rôle |
| Auth | `POST /api/v1/auth/login` | Public | Renvoie `accessToken` + `user` + pose cookie `refresh_token` |
| Auth | `POST /api/v1/auth/refresh` | Cookie | Lit cookie `refresh_token`, rotation, renvoie `accessToken` + `user` |
| Auth | `POST /api/v1/auth/logout` | Authentifié | Révoque la famille de refresh tokens et expire le cookie |
| Auth | `GET /api/v1/auth/me` | Authentifié | Profil utilisateur courant (`id`, `email`, `role`, `validationStatus`) |
| Joueurs | `GET /api/v1/players` | Public | Filtres `position`, `level`, `city`, `q`, `page`, `size` -> `PageResponse` |
| Joueurs | `GET /api/v1/players/{id}` | Public / Auth | Inclut `contactVisible`, masque coordonnées mineurs si `false` |
| Joueurs | `GET/PUT /api/v1/players/me` | `PLAYER` | Profil éditable du joueur connecté |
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
| Paiement | `POST /api/v1/payments/initiate`, `GET /api/v1/payments/{txId}/status`, `GET /api/v1/payments/{txId}/receipt`, `POST /api/v1/payments/confirm-otp` (planifié) | Authentifié (sauf `ADMIN`) | En-tête `Idempotency-Key` obligatoire sur `/initiate` |
| Admin | `GET /api/v1/admin/validations`, `PUT /api/v1/admin/validations/{id}/approve`, `PUT /api/v1/admin/validations/{id}/reject` | `ADMIN` | File FEBBA avec motif de rejet |
