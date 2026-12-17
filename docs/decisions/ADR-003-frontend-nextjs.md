# ADR-003 — Adoption de Next.js pour le frontend

- **Statut :** Accepté
- **Date :** 2026-12-17
- **Périmètre :** frontend (`frontend/`)

## Contexte

Le frontend utilisait Vite avec React Router. Une branche parallèle annonçait une migration Next.js, mais son patch ne contenait pas l'App Router complet et supprimait le routeur sans fournir les pages nécessaires. Garder deux approches rendait la cible et les validations ambiguës.

## Décision

Le frontend adopte Next.js 16 App Router avec React 19. Les routes sont des fichiers `page.tsx` et les layouts partagés sont des fichiers `layout.tsx`. Les composants interactifs utilisent les frontières client React; les pages sans interaction restent des Server Components. React Router est retiré. Vite est conservé seulement comme outil sous-jacent à Vitest.

Les dépendances de validation sont alignées sur Zod 4 et `@hookform/resolvers` 4. Les API existantes doivent être validées par typecheck, tests et build avant fusion. Les API backend gardent leur préfixe `/api/v1` et sont relayées par un rewrite Next configurable via `API_PROXY_TARGET`.

## Conséquences

- Le déploiement et les contrôles CI doivent utiliser `next build` et `next start`.
- Playwright valide l'application Next en mode mock et contre le backend réel quand il est disponible.
- MSW est limité au développement et aux démonstrations; son worker généré est retiré avant le build de production et son entrée navigateur est exclue du bundle serveur.
- Le budget de bundle par route est fixé à 250 KiB gzip pour le build Next moderne; `npm run size` en fournit la mesure reproductible.
- La migration ne rend pas les écrans placeholder ni les routes sans backend fonctionnels. Le statut d'achèvement dépend des validations locales et CI consignées dans `docs/PROGRESS.md`.
