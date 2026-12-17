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

## Réglages de revue recommandés

- Conserver `Build & Test` comme check requis, les PR, les branches à jour et la résolution des conversations.
- Diviser le ruleset si `main` doit exiger au moins une approbation alors que `dev` reste fluide. Avant d'activer l'approbation obligatoire, ajouter un mainteneur indépendant : le fichier CODEOWNERS actuel attribue tous les fichiers au propriétaire du dépôt, qui ne peut pas approuver sa propre PR.
- Rendre la revue CODEOWNERS obligatoire seulement après avoir configuré une équipe ou des propriétaires distincts de l'auteur de la PR.
- Garder le bypass à `never` pour `main`; ne l'ouvrir que pour les comptes d'urgence documentés.

La connexion GitHub utilisée pour cette revue autorise la lecture des rulesets mais pas leur modification. Les réglages d'approbation doivent donc être changés dans **Settings → Rules → Rulesets** par un administrateur du dépôt. L'endpoint de protection de branche classique renvoie aussi 403 pour cette connexion.

## Limite de la configuration

OWASP dépend du service de données NVD. Le workflow transmet `NVD_API_KEY` s'il est configuré dans les secrets Actions; sans cette clé, le quota public NVD peut ralentir ou bloquer le job. Une erreur NVD bloque le check requis. Configurer ce secret si la première exécution le nécessite, sans assouplir le seuil CVSS pour masquer l'échec.
