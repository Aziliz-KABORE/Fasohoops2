# Plan de reprise et d'implémentation — FasoHoops.BF

Ce plan transforme le cahier des charges en jalons livrables. Une étape n'est terminée que lorsque son périmètre est implémenté, les contrôles passent, la documentation et `PROGRESS.md` sont à jour, et le commit correspondant existe. Chaque jalon donne lieu à un bilan des livrables, des contrôles et du travail restant.

## Principes de livraison

- Travailler sur `dev`, créer une branche courte `feat/...`, `fix/...` ou `docs/...` pour chaque jalon, puis fusionner par Pull Request après CI verte.
- Ne jamais considérer MSW, les données de démonstration ou une garde React comme une intégration ou une autorisation de sécurité réelle.
- Garder un contrat API commun documenté et versionné ; implémenter le backend et son consommateur frontend dans le même jalon fonctionnel.
- Donner priorité à la protection des mineurs, à l'autorisation par ressource, à l'accessibilité mobile et au fonctionnement sur réseau lent.
- À chaque fin de jalon : contrôles reproductibles, bilan clair, mise à jour de la progression, commit Conventional Commit, push de la branche, puis PR. Si GitHub n'est pas accessible, conserver le commit local et signaler le blocage sans prétendre que le push a eu lieu.

## Étapes

| Étape | Objectif | Critères de sortie |
| --- | --- | --- |
| 0. Reprise et vérité du dépôt | Corriger les erreurs immédiates, aligner progression, CI, dépendances et instructions de démarrage ; créer cette feuille de route. | Build backend et frontend reproductibles ; CI déclenchée sur `dev` et PR vers `dev` ; état local expliqué ; branche distante et paramètres GitHub vérifiés quand les accès sont disponibles. |
| 1. Décisions produit et contrat | Arbitrer PWA/hors-ligne, périmètre MVP, paiements, catégories de niveaux, règles de visibilité et définition des validations FEBBA. Spécifier les contrats OpenAPI et les menaces. | Cahier des charges, glossaire, `backend-requirements.md` et contrats alignés ; aucune donnée personnelle de mineur exposée par défaut. |
| 2. Backend sécurité et identité | Modèle de comptes et profils, migration DB, inscription/connexion/déconnexion/refresh, hachage fort, rotation/révocation refresh, gestion des rôles, validation des entrées et audit. | Tests d'intégration sur PostgreSQL ; CSRF/Origin vérifiés ; refus par défaut ; tests 401/403/IDOR ; aucun secret dans Git ; documentation OpenAPI à jour. |
| 3. Verticale joueurs full stack | CRUD profil autorisé, annuaire et recherche/pagination, fiche joueur, médias contrôlés et consentement tuteur ; UI connectée à l'API réelle. | Tests backend et frontend ; tests de confidentialité mineur et contrôle d'appartenance ; parcours Playwright mobile/desktop ; MSW réservé aux tests explicitement identifiés. |
| 4. Recrutement et rôles club/coach/agent | Validation FEBBA, équipes et effectifs, offres, candidatures et statuts ; règles exactes par rôle. | Tests de permissions par objet et rôle ; parcours de bout en bout et erreurs de validation ; aucune fausse publication locale. |
| 5. Consentement, messagerie et événements | Invitations de tuteur à usage unique, consentement révocable, conversations protégées, notifications et événements/inscriptions. | Tests de sécurité et d'accès, expiration/anti-rejeu, tests E2E et règles de modération documentées. |
| 6. Statistiques et paiements | Selon le périmètre validé : indicateurs utiles au recrutement ; abonnement payant en version 2 selon la priorisation actuelle. Si CinetPay est livré, webhook signé, idempotence et rapprochement serveur. | Indicateurs définis et testés ; pour tout paiement, tests de signature/rejeu et vérification serveur du statut et du montant. |
| 7. Expérience, accessibilité et PWA | Système visuel conforme à la charte, mobile-first, PWA installable, mode hors ligne partiel sans cache de données privées, navigation clavier, contrastes et contenus français. | Audit axe et revue clavier ; tests petit écran/réseau simulé ; vérification du service worker et des caches ; cohérence terminologique. |
| 8. Livraison et exploitation | Docker multi-stage non-root, reverse proxy/TLS/headers, secrets externes, sauvegardes/restauration, métriques et journaux sans PII, déploiement staging. | CI complète et bloquante, scans dépendances/images traités, smoke tests staging, procédure rollback et sauvegarde testée. |
| 9. Préproduction et pilote | Recette FEBBA/clubs/joueurs/tuteurs, correction des écarts, plan d'incident, validation données et support. | Critères d'acceptation signés, revue de sécurité indépendante, restauration éprouvée, accord de mise en pilote. |

## Sécuriser la branche `dev` sur GitHub

La configuration GitHub ne se sécurise pas par un commit : elle se règle dans **Settings → Rules → Rulesets** (ou **Branches → Branch protection rules**, selon l'interface). Pour `dev` :

1. Créer une règle ciblant exactement `dev` et activer l'application sans contournement ordinaire.
2. Exiger une Pull Request avant fusion, au moins une approbation (deux pour les changements de sécurité/production si l'équipe le permet), et invalider les approbations lorsqu'un nouveau commit est poussé.
3. Exiger les checks CI précis de ce dépôt : backend `Build & Test`, frontend `Frontend CI` ; les ajouter après un premier run réussi pour qu'ils apparaissent dans la liste.
4. Exiger la résolution des conversations, bloquer les push forcés et la suppression de la branche. Restreindre les bypass aux administrateurs responsables uniquement si une procédure d'urgence existe.
5. Activer la détection des secrets, Dependabot alerts/security updates et la revue des alertes. Utiliser des environnements protégés pour le déploiement, jamais des secrets dans `dev`.
6. Garder les permissions `GITHUB_TOKEN` minimales dans les workflows ; épingler les actions tierces à des SHA vérifiés avant d'ajouter des workflows de publication.
7. Vérifier la règle avec un PR de test : fusion impossible avant checks/approbation, fusion permise après validation. La règle `dev` ne remplace pas une protection équivalente de `main`.

Le statut effectif de cette règle doit être vérifié dans GitHub avec un compte ayant les droits de lecture du dépôt. Le code local seul ne peut pas prouver que la règle est activée.

## État initial de reprise

Le dépôt est sur `dev` au commit `e3fb2b8` (`step-2`) et contient des modifications locales des étapes frontend 3–4. L'audit a établi que ce frontend est un prototype avec MSW, que les routes métier Spring ne sont pas encore implémentées, qu'aucun test Playwright n'existe, et que `mvnw clean verify` échoue à la compilation de test sur l'import `ServiceConnection`. Le token GitHub configuré localement est invalide : commits locaux possibles, push à retenter après reconnexion GitHub.

