# Architecture Frontend — FasoHoops.BF

Ce document décrit l'architecture cible du frontend après l'adoption de Next.js. Les décisions s'appliquent au code sous `frontend/`.

## 1. Stack et structure

- Next.js 16 App Router, React 19 et TypeScript. Le routage est défini par `src/app/**/page.tsx`, avec layouts imbriqués; les routes dynamiques utilisent les segments `[id]`.
- `src/app/` contient le root layout, les providers client, les layouts publics/app et les pages routées. Les composants interactifs déclarent explicitement la frontière `'use client'`; les pages/layouts restent Server Components par défaut quand elles n'ont pas besoin d'état navigateur.
- `src/api/` contient le contrat (`API_BASE = '/api/v1'`), Axios, les intercepteurs et MSW. Le rewrite Next `/api/:path*` relaie les appels à `API_PROXY_TARGET` (par défaut `http://localhost:8080`).
- `src/shared/` contient les composants Radix/Tailwind, utilitaires et dictionnaire français. `src/features/` contient les domaines verticaux.
- React Hook Form utilise `@hookform/resolvers` 4 et Zod 4. Ne pas réintroduire React Router : Next gère le routage navigateur.
- Vitest conserve Vite comme outil de test uniquement; Vite n'est pas le serveur ni le bundler de production.

## 2. Règles de sécurité et d'ingénierie

1. **Protection des mineurs** : l'API n'envoie jamais les coordonnées protégées. Le frontend ne déduit pas la visibilité à partir de l'âge; il lit le booléen fourni par l'API. Les guards client ne sont qu'une aide d'interface : le backend reste l'autorité.
2. **Isolation de MSW** : MSW ne s'exécute qu'en développement/démonstration avec `NEXT_PUBLIC_ENABLE_MOCKS=true`. Son worker est préparé dans `public/` pour `next dev` et supprimé avant le build de production. L'entrée `msw/browser` est exclue du bundle serveur. Les mocks ne sont jamais activés en production.
3. **Token d'invitation du tuteur** : usage unique, courte durée, transmis dans le fragment (`#token=...`), jamais dans la query string. Le frontend le poste immédiatement puis nettoie l'URL. `Referrer-Policy: no-referrer` doit rester configuré au niveau du serveur web.
4. **Thème sombre et CSP** : thème initialisé via script externe `public/theme-init.js`, sans script inline. Polices auto-hébergées avec `@fontsource`, sans Google Fonts.
5. **Démarrage de session** : le client demande `/api/v1/auth/csrf`, puis tente `/api/v1/auth/refresh` avant d'afficher les routes protégées. Le chargement de session évite les redirections prématurées. La protection serveur et l'autorisation API sont obligatoires pour toute donnée privée.
6. **Budget de performance** : `npm run size` mesure les bundles de routes Next compilés pour navigateurs modernes, compressés gzip, avec budget maximal de **250 KiB par route**. Toute modification du budget doit être justifiée et validée par les résultats de build.
7. **Couverture** : cible 80 % uniquement sur les couches critiques (`src/api/http/**`, `src/shared/lib/**`, schémas, guards et hooks paiements); pages, wrappers UI et mocks exclus.
8. **Isolation inter-features** : ESLint interdit l'import direct d'une feature vers une autre; le partage passe par `src/shared/` et `src/api/`.
9. **Tests E2E** : Playwright démarre Next sur les ports 4173 (backend réel) et 4174 (MSW). Les mocks ne remplacent pas l'intégration API et ne doivent pas présenter des comptes ou licences fictifs comme réels.
10. **Traçabilité API** : chaque `*.contract.ts` porte `@status PLAN` ou `@status VERIFIED`. Lorsque `/v3/api-docs` expose les contrôleurs métier, les types sont régénérés depuis OpenAPI.

## 3. Rôles, routes et limites fonctionnelles

- **Rôles** : `PLAYER` = Joueur, `COACH` = Entraîneur, `GUARDIAN` = Tuteur, `CLUB` = Club, `AGENT` = Agent, `ADMIN` = Administrateur FEBBA.
- **Statut compte** : `PENDING` = « En attente de validation FEBBA ».
- **Routes navigateur** : `/`, `/connexion`, `/inscription`, `/joueurs`, `/joueurs/[id]`, `/recrutement`, `/evenements`, `/statistiques`, `/abonnements`, `/paiement/retour`, `/consentement/accepter`, `/tuteur/consentements`, `/profil`, `/tableau-de-bord`, `/club/tableau-de-bord`, `/club/equipes`, `/club/offres`, `/messages`, `/admin/validations`, `/acces-refuse`.
- **PWA** : prévue pour le lancement. Seul l'app shell et les ressources publiques peuvent être mis en cache; aucune réponse API privée, donnée de mineur, conversation ou donnée d'authentification n'est stockée par le service worker.
- Les routes métier sans backend restent des placeholders et ne constituent pas des fonctionnalités terminées.
