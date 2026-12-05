# Avancement du projet — FasoHoops.BF

La feuille de route et les critères de sortie sont dans [`implementation-roadmap.md`](implementation-roadmap.md). Les statuts ci-dessous distinguent un prototype local d'une fonctionnalité intégrée, testée et livrable.

Légende : `✅` critères vérifiés · `🟡` prototype ou travail local à intégrer/compléter · `🔄` en cours · `⏳` à faire · `⛔` bloqué.

| Étape | Libellé | Statut | État observé |
| --- | --- | --- | --- |
| 0 | Reprise et vérité du dépôt | 🔄 | Feuille de route et CI préparées ; prototype et correctifs de sécurité publiés sur `docs/product-decisions` ; PR et protection GitHub de `dev` restent à vérifier. |
| 1 | Décisions produit et contrat | 🔄 | PWA, confidentialité des mineurs, contrat CinetPay, erreurs RFC 9457 et glossaire alignés ; périmètre MVP et critères FEBBA restent à valider. |
| 2 | Backend sécurité et identité | 🔄 | Comptes, JWT HS256, Argon2id/BCrypt12, rotation/révocation de refresh tokens et routes d'auth implémentés. Tests réels PostgreSQL et HTTP réussis sur base jetable; connexion du frontend réel, limitation de débit et suite CI complète restent à faire. |
| 3 | Verticale joueurs full stack | 🟡 | Annuaire et fiches frontend avec mocks ; API métier absente. |
| 4 | Recrutement et rôles | 🟡 | Inscription et tableau club en prototype ; la publication est locale. |
| 5 | Consentement, messagerie, événements | ⏳ | Non implémentés. |
| 6 | Statistiques et paiements | ⏳ | Contrats PLAN uniquement ; intégration absente. |
| 7 | Expérience et accessibilité | 🔄 | Base responsive ; audit UX/accessibilité complet à faire. |
| 8 | Livraison et exploitation | ⏳ | Docker backend seulement ; CI frontend, proxy de prod, staging et exploitation à faire. |
| 9 | Préproduction et pilote | ⏳ | Dépend des étapes précédentes. |

## Contrôles exécutés le 2026-12-04

| Contrôle | Résultat |
| --- | --- |
| `npm.cmd run typecheck` (frontend) | ✅ Réussi. |
| `npm.cmd run lint` (frontend) | 🟡 0 erreur, 3 avertissements (Fast Refresh et `watch()` React Hook Form). |
| `npm.cmd run test` (frontend) | ✅ 7 fichiers, 12 tests réussis. |
| `npm.cmd run build` (frontend) | ✅ Réussi ; worker MSW absent du build de production. |
| `npm.cmd run size` | ✅ 160,94 kB gzip, limite 200 kB. |
| `npm.cmd run build:e2e` | 🟡 Réussi ; chunk E2E de 539 kB avec avertissement de taille. |
| `npm.cmd run test:e2e -- --list` | ⛔ Aucun test E2E trouvé. |
| `mvnw.cmd -B clean verify` (backend) | ⛔ Compilation main/tests réussie ; les 3 tests d'intégration échouent car le service Docker est arrêté/inaccessible. JaCoCo 0.8.16 fonctionne avec le JDK 25 local. |
| `mvnw.cmd -B -Dtest=ApiErrorContractTest test` | ✅ 1 test unitaire réussi ; le JSON utilise `detail` et ne sérialise aucune valeur rejetée. |
| `mvnw.cmd -B clean package -DskipTests` (backend) | ✅ Build du JAR Spring Boot réussi ; compilation des sources principales et de test réussie. Les tests sont explicitement ignorés dans cette commande. |
| `npm audit` (frontend) | ✅ 0 vulnérabilité après migration de React Router 6 → 7.18.7 et Zod 3 → 4.6.7 (résolveur 5.2.2). |
| GitHub | 🟡 Push de `docs/product-decisions` réussi ; `gh auth status` signale un token invalide ; règles de protection `dev` et PR non vérifiées. |

## Écarts documentaires à traiter

- Le cahier des charges prévoit une PWA ; l'architecture est maintenant alignée, mais l'implémentation du service worker/cache sûr reste à faire.
- Les sections §2.1 et §5.6 du cahier des charges diffèrent sur paiement/statistiques ; arbitrage produit encore requis.
- Le cahier des charges inclut de nombreux modules absents ; le frontend actuel utilise des données simulées.
- Les exigences backend doivent être autorisées à évoluer avec les fonctionnalités full stack, les contrats `PLAN` devenant `VERIFIED` après tests d'intégration.
- Les branches configurées dans l'ancien workflow ne correspondent pas à la branche réelle `dev` et le frontend n'y est pas vérifié.
- La charte graphique demande Poppins/Inter, tandis que le prototype utilise Instrument Serif/Plus Jakarta Sans ; à harmoniser avant validation visuelle.

## Prochaine action

Finir la revue de sécurité de l'auth et relier le frontend réel aux endpoints validés; ajouter les contrôles de limitation des tentatives et finaliser les cas de tests. Ensuite lancer la suite complète Testcontainers/CI, traiter ses écarts et poursuivre vers la verticale joueurs. Les arbitrages produit FEBBA et la protection GitHub de `dev` restent à confirmer.

## Mise à jour contrat API — 2026-12-04

- Le contrat OpenAPI `postman/specs/fasohoops-auth.yaml` et la collection Postman v3 locale décrivent CSRF, inscription, connexion, refresh, déconnexion et identité.
- La collection récupère le token CSRF au bootstrap et ne modélise pas le refresh token HttpOnly comme un en-tête API key.
- Vérifications : lint Postman syntaxe OpenAPI sans rapport de gouvernance (CLI non connecté) ; lint collection v3 : 6 requêtes, 0 erreur, 0 avertissement ; `git diff --check` propre.
- Le contrat est documenté, mais les routes d'identité ne sont pas encore implémentées et les exemples ne constituent pas une preuve d'exécution backend.
- Commit `79feccb` créé localement. Push non réalisé : Git HTTPS a échoué faute d'identifiants Windows (`SEC_E_NO_CREDENTIALS`); le commit reste en avance sur `origin/docs/product-decisions`.

## Mise à jour identité backend — 2026-12-05

- Migration Flyway V2 ajoute `accounts` et `refresh_tokens`; email normalisé, hash de mot de passe Argon2id (BCrypt coût 12 en repli), refresh aléatoire stocké en SHA-256, famille révoquée lors du rejeu.
- Routes CSRF, register, login, refresh, logout et me sont implémentées; JWT HS256 vérifie signature, expiration et issuer; le secret prod doit venir de `JWT_SECRET` (minimum 32 octets).
- Vérification PostgreSQL réelle sur base temporaire : V1/V2 migrées, inscription PENDING, Argon2id et fallback BCrypt coût 12 vérifiés, doublon 409, identifiants incorrects 401, rotation, rejeu/révocation de famille et logout passent. Parcours HTTP réel CSRF → register → login → me → refresh → logout passe aussi, avec cookie `HttpOnly`, `SameSite=Strict`, path auth et Origin exact.
- Suite ciblée recompilée proprement : 13 tests réussis (contrôleur, PostgreSQL + HTTP local, sécurité, RFC 9457). Le parcours HTTP comprend maintenant aussi le login. Collection Postman v3 et syntaxe OpenAPI : 0 erreur / 0 avertissement.
- La base temporaire a été supprimée après vérification `accounts=0`, `refresh_tokens=0`. La suite CI/Testcontainers complète n'a pas été lancée; aucune protection contre la force brute/limitation de débit n'est encore configurée.
- L'authentification est désormais implémentée et testée localement, mais l'étape 2 reste en cours jusqu'à l'intégration du client frontend réel (il utilise encore les mocks), l'ajout du rate limiting, la suite complète CI et les décisions de récupération/validation de compte.
- Commit du jalon backend : `328fdf1` (`feat(auth): add secure account and session lifecycle`). Push non abouti : `SEC_E_NO_CREDENTIALS` sur le remote HTTPS; les trois commits locaux sont en avance sur `origin/docs/product-decisions`.



## Mise à jour sécurité — 2026-12-04

- `SecurityConfigTest` : 7 tests réussis ; inscription/connexion sont publiques ; refresh exige le cookie et CSRF, identité/logout restent authentifiés, et les mutations sans token sont refusées.
- Le profil `dev` n'expose plus tous les endpoints Actuator et ne révèle plus systématiquement les détails du healthcheck.
- `npm ci` a échoué une fois avec `ENOTEMPTY` sous OneDrive ; `npm install` a restauré les dépendances et les vérifications frontend isolées passent de nouveau.
- Le jeton `gh` est invalide, mais le push Git a réussi avec les identifiants configurés pour le remote. La règle GitHub `dev` et l'ouverture d'une PR restent à vérifier.

## Mise à jour CSRF — 2026-12-04

- `GET /api/v1/auth/csrf` émet un cookie `XSRF-TOKEN` avec `SameSite=Strict` ; il est `Secure` en profil production.
- Le frontend demande ce token avant le refresh de session et Axios envoie `X-XSRF-TOKEN` sur les mutations ; CORS autorise cet en-tête.
- `SecurityConfigTest` : 7 tests passent, couvrant le cookie, CSRF, Origin exact sur refresh/logout et le pré-vol CORS depuis Vite avec `X-XSRF-TOKEN`.
- Frontend après restauration : typecheck, 12 tests et build passent ; bundle 160,96 kB gzip sous la limite de 200 kB ; audit npm : 0 vulnérabilité ; lint : 0 erreur et 3 avertissements.
- Les protections CSRF/Origin sont en place ; l'authentification métier/JWT, les comptes et la persistance des refresh tokens restent à implémenter.
- Les filtres Spring renvoient désormais `401 UNAUTHORIZED` et `403 ACCESS_DENIED` en Problem Details RFC 9457 ; le compte mémoire généré automatiquement est exclu de l'application principale.

## Mise à jour intégration frontend/backend — 2026-12-05

- Cause du faux raccord local identifiée : `frontend/.env` activait MSW (`VITE_ENABLE_MOCKS=true`), interceptant les appels d'authentification. Le réglage local est maintenant `false`; ce fichier est ignoré par Git.
- `frontend/.env.example` utilise désormais `false` par défaut. Le proxy Vite `/api` cible Spring sur `http://localhost:8080`; `.env.e2e` conserve MSW pour les scénarios isolés.
- Vérification : typecheck réussi, 7 fichiers/12 tests frontend réussis, build production réussi. Le client Axios garde les cookies et ajoute le token CSRF; backend et frontend partagent les chemins `/api/v1/auth`.
- Limite restante : cela vérifie la configuration et les tests du frontend, pas un parcours navigateur contre un backend démarré. Il manque encore des tests E2E réels; le handler MSW de démonstration ne couvre pas encore l'inscription.
- Prochaine étape : démarrer la pile locale et ajouter un parcours navigateur contre le backend; finaliser le traitement des comptes `PENDING`, puis limitation des tentatives et CI complète.
## Mise à jour E2E auth réel — 2026-12-05

- Découverte d'un écart : `vite preview` n'héritait pas du proxy `/api` de Vite dev. Le proxy Spring est maintenant partagé par les deux serveurs.
- La configuration Playwright force MSW à désactivé; un test Playwright couvre l'inscription par l'interface puis le refresh de session après rechargement, sur mobile et desktop.
- Vérifications : typecheck, build E2E et découverte Playwright réussis (2 exécutions, mobile + desktop). Le test navigateur n'a pas été exécuté : Docker est inaccessible et aucun PostgreSQL/backend local actif n'est disponible dans cette session.
- Pour exécuter ce scénario, démarrer Spring sur 8080 avec une base PostgreSQL jetable, puis lancer `npm run test:e2e` dans `frontend`. L'inscription laisse un compte `PENDING` dans cette base; ne pas le diriger vers une base de production.
- Suite : exécuter le scénario sur la pile locale, ajouter une stratégie de nettoyage de données de test, traiter visuellement l'état `PENDING`, puis compléter rate limiting et CI complète.
## Résultat E2E navigateur — 2026-12-05

- Docker n'était pas disponible, mais PostgreSQL local fonctionnait. Une base jetable `fasohoops_e2e_codex` a été créée; Spring a démarré avec migrations V1/V2, et les parcours ont utilisé le proxy de `vite preview` vers le backend réel.
- Playwright : `npm run test:e2e -- --workers=1` passe, 2/2 scénarios réussis (390 px mobile et desktop Chrome). Chaque scénario a créé un compte, reçu HTTP 201, atteint le tableau de bord et récupéré sa session par refresh HTTP 200 après rechargement.
- Le mode parallèle a dépassé le délai de 30 s sous la charge du hash Argon2id. La matrice passe séquentiellement; le réglage CI peut être fixé à un worker pour cette suite backend.
- La base isolée (4 comptes de test, 8 refresh tokens) a été supprimée après l'arrêt de l'API; vérification faite qu'elle n'existe plus. Le service PostgreSQL local n'a pas été modifié.
- Prochaine étape : ajouter une stratégie de nettoyage réutilisable des comptes E2E, clarifier l'état visuel `PENDING`, intégrer le rate limiting puis exécuter les contrôles backend/CI complets.