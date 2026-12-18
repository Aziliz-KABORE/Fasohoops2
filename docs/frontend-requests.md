# Demandes Frontend — FasoHoops.BF

Ce document recense les évolutions frontend nécessaires qui dépassent le périmètre strict autorisé pour une verticale backend (routage global, composants partagés, nouvelles pages hors module `auth`).

## Demandes issues de l'Étape 1 (A2 — Identité & Authentification)

Le contrat TypeScript (`frontend/src/api/contract/auth.contract.ts`), les fonctions API (`frontend/src/features/auth/api/authApi.ts`), les mocks MSW (`register`, `mfaVerify`, `passwordForgot`, `emailResend`) et le parcours MFA sur `LoginPage` sont déjà en place.

Les éléments suivants nécessitent une modification du routage global (`src/app/routes.ts`, nouvelles pages App Router) ou des composants partagés (`RequireAuth`, bandeau de session) et sont donc laissés au propriétaire du frontend :

1. **Enrôlement MFA obligatoire (`mfaEnrollmentRequired === true`)**
   - Lorsqu'un compte `CLUB` ou `ADMIN` se connecte ou s'inscrit sans MFA activée, le backend délivre un `accessToken` restreint (`mfa_enrollment_required=true`, `mfa_verified=false`) et bloque tout endpoint hors `/api/v1/auth/mfa/*`, `/api/v1/auth/me`, `/api/v1/auth/logout`, `/api/v1/auth/csrf` avec `403 MFA_ENROLLMENT_REQUIRED`.
   - **À faire côté frontend** : ajouter une route dédiée (ex. `/parametres/securite` ou `/securite/mfa`) appelant `enrollMfaApi()` (affichage secret + URI `otpauth://` / QR code + 8 codes de secours) puis `confirmMfaApi({ code })`, et rediriger automatiquement les utilisateurs ayant `mfaEnrollmentRequired` vers cet écran depuis `RequireAuth` / `LoginPage` / `RegisterPage`.

2. **Vérification d'adresse e-mail**
   - **À faire côté frontend** : ajouter la page `/verifier-email` qui lit le jeton depuis le fragment d'URL (`#token=...`, jamais en query string), appelle `verifyEmailApi(token)` puis nettoie l'URL, et un bouton « Renvoyer l'e-mail de vérification » (`resendEmailVerificationApi(email)`) dans l'espace compte / bandeau `emailVerified === false`.

3. **Mot de passe oublié et réinitialisation**
   - **À faire côté frontend** : ajouter les pages `/mot-de-passe-oublie` (`forgotPasswordApi(email)`) et `/reinitialiser-mot-de-passe` (`resetPasswordApi({ token, newPassword })`, jeton lu depuis `#token=...`), ainsi qu'un lien « Mot de passe oublié ? » sur `LoginPage` et un formulaire de changement de mot de passe (`changePasswordApi`) dans `/parametres/securite`.

4. **Gestion des erreurs `429 RATE_LIMIT_EXCEEDED` et `403 ACCOUNT_REJECTED`**
   - **À faire côté frontend** : enrichir `mapToAppError` (`src/api/http/errorMapper.ts`) si un message personnalisé ou un affichage du délai `Retry-After` est souhaité dans les formulaires.
