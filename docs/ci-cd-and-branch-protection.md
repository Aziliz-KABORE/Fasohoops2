# CI/CD et protection des branches

## Contrôles des PR

`.github/workflows/ci.yml` est exécuté pour les PR et les pushes vers `dev` et `main`.

- `Frontend CI` : installation reproductible, audit npm de production, ESLint, tests Vitest, E2E Playwright mock sur Chromium, build Next.js et budget gzip.
- `Backend CI` : `./mvnw -B clean verify` avec Testcontainers.
- `OWASP Dependency Check` : bloque sur CVSS 9 ou plus.
- `Docker Build & Trivy Scan` : construit l'image et bloque sur les vulnérabilités HIGH/CRITICAL corrigibles.
- `Build & Test` : check de synthèse requis par le ruleset. Il échoue si l'un des quatre contrôles précédents échoue ou est ignoré. Garder exactement ce nom tant qu'il est le statut requis dans GitHub.

Les actions tierces sont épinglées à des SHA complets. `permissions: contents: read`, la concurrence par PR/branche et des limites de durée réduisent les privilèges et les exécutions obsolètes.

## État observé du ruleset GitHub

Lecture GitHub du 2026-12-17 : le ruleset actif `dev-rules` cible `dev` et `main`, exige une PR, exige que la branche soit à jour, interdit les mises à jour non-fast-forward et exige la résolution des conversations. Il exige le statut `Build & Test`, n'exige aucune approbation, ne requiert pas de revue CODEOWNERS et ne permet aucun bypass.

Le nouveau workflow conserve `Build & Test` comme check de synthèse requis; les jobs frontend, backend et sécurité sont donc couverts par ce seul contexte stable.

Premier run complet, `50066721141` : frontend (lint, unitaires, E2E mock, build) et backend passés; OWASP a signalé Swagger UI vulnérable et reçu HTTP 429 du NVD sans clé API; Trivy a trouvé des dépendances vulnérables sur l'image Boot 3.5.16. Après migration Boot 4.0.10, le run `50073152350` a passé frontend, backend/Testcontainers et Trivy. Le propriétaire a ensuite ajouté `NVD_API_KEY`; l'analyse a confirmé des CVE dans les ressources statiques Swagger UI. La correction retire l'interface et conserve le contrat Springdoc `/v3/api-docs`. Le build Docker inclut trois tentatives espacées contre les HTTP 429 temporaires de Maven Central. Ces changements restent à vérifier en CI; les seuils OWASP/Trivy restent bloquants.

## Réglages de revue recommandés

- Conserver `Build & Test` comme check requis, les PR, les branches à jour et la résolution des conversations.
- Diviser le ruleset si `main` doit exiger au moins une approbation alors que `dev` reste fluide. Avant d'activer l'approbation obligatoire, ajouter un mainteneur indépendant : le fichier CODEOWNERS actuel attribue tous les fichiers au propriétaire du dépôt, qui ne peut pas approuver sa propre PR.
- Rendre la revue CODEOWNERS obligatoire seulement après avoir configuré une équipe ou des propriétaires distincts de l'auteur de la PR.
- Garder le bypass à `never` pour `main`; ne l'ouvrir que pour les comptes d'urgence documentés.

La connexion GitHub utilisée pour cette revue autorise la lecture des rulesets mais pas leur modification. Les réglages d'approbation doivent donc être changés dans **Settings → Rules → Rulesets** par un administrateur du dépôt. L'endpoint de protection de branche classique renvoie aussi 403 pour cette connexion.

## Limite de la configuration

OWASP dépend du service de données NVD. Demander gratuitement une clé sur [le formulaire officiel NVD](https://nvd.nist.gov/developers/request-an-api-key), puis l'ajouter au dépôt sous **Settings → Secrets and variables → Actions → New repository secret**, nom `NVD_API_KEY`, valeur de la clé. Le workflow la transmet à Dependency Check et échoue rapidement avec un lien d'aide si elle manque. Sans cette clé, le quota public NVD peut ralentir ou bloquer le job; le premier run `50066721141` a reçu HTTP 429. Ne jamais partager la clé dans un chat ni l'enregistrer dans Git. Une erreur NVD bloque le check requis; ne pas assouplir le seuil CVSS pour masquer l'échec.
