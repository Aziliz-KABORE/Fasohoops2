# Avancement du projet — FasoHoops.BF

La feuille de route et les critères de sortie sont dans [`implementation-roadmap.md`](implementation-roadmap.md). Les statuts ci-dessous distinguent un prototype local d'une fonctionnalité intégrée, testée et livrable.

Légende : `✅` critères vérifiés · `🟡` prototype ou travail local à intégrer/compléter · `🔄` en cours · `⏳` à faire · `⛔` bloqué.

| Étape | Libellé | Statut | État observé |
| --- | --- | --- | --- |
| 0 | Reprise et vérité du dépôt | 🔄 | Feuille de route et CI préparées ; prototype et correctifs de sécurité publiés sur `docs/product-decisions` ; PR et protection GitHub de `dev` restent à vérifier. |
| 1 | Décisions produit et contrat | 🔄 | PWA, confidentialité des mineurs, contrat CinetPay, erreurs RFC 9457 et glossaire alignés ; périmètre MVP et critères FEBBA restent à valider. |
| 2 | Backend sécurité et identité | 🔄 | Accès resserré, Actuator dev limité et protections CSRF et Origin actives sur refresh/logout ; 7 tests ciblés passent. Flux d'identité/JWT et persistance utilisateur restent à implémenter. |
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

Terminer les décisions de l'étape 1 avec le responsable produit/FEBBA ; faire démarrer le service Docker pour réussir les tests d'intégration ; valider la CI GitHub et protéger `dev`. La progression reste basée sur des sorties réelles, pas sur l'intention d'architecture.

## Mise à jour contrat API — 2026-12-04

- Le contrat OpenAPI `postman/specs/fasohoops-auth.yaml` et la collection Postman v3 locale décrivent CSRF, inscription, connexion, refresh, déconnexion et identité.
- La collection récupère le token CSRF au bootstrap et ne modélise pas le refresh token HttpOnly comme un en-tête API key.
- Vérifications : lint Postman syntaxe OpenAPI sans rapport de gouvernance (CLI non connecté) ; lint collection v3 : 6 requêtes, 0 erreur, 0 avertissement ; `git diff --check` propre.
- Le contrat est documenté, mais les routes d'identité ne sont pas encore implémentées et les exemples ne constituent pas une preuve d'exécution backend.
- Commit `79feccb` créé localement. Push non réalisé : Git HTTPS a échoué faute d'identifiants Windows (`SEC_E_NO_CREDENTIALS`); le commit reste en avance sur `origin/docs/product-decisions`.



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
