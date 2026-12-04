# Avancement du projet — FasoHoops.BF

La feuille de route et les critères de sortie sont dans [`implementation-roadmap.md`](implementation-roadmap.md). Les statuts ci-dessous distinguent un prototype local d'une fonctionnalité intégrée, testée et livrable.

Légende : `✅` critères vérifiés · `🟡` prototype ou travail local à intégrer/compléter · `🔄` en cours · `⏳` à faire · `⛔` bloqué.

| Étape | Libellé | Statut | État observé |
| --- | --- | --- | --- |
| 0 | Reprise et vérité du dépôt | 🔄 | Feuille de route écrite ; compilation de test corrigée ; JaCoCo mis à niveau pour le JDK local ; Docker daemon et protection GitHub restent à vérifier. |
| 1 | Décisions produit et contrat | ⏳ | MVP, PWA, rôles, données mineurs et paiement à arbitrer. |
| 2 | Backend sécurité et identité | ⏳ | Fondations seulement ; aucun flux JWT/métier implémenté. |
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
| `npm.cmd run test` (frontend) | ✅ 6 fichiers, 9 tests réussis. |
| `npm.cmd run build` (frontend) | ✅ Réussi ; worker MSW absent du build de production. |
| `npm.cmd run size` | ✅ 142,06 kB gzip, limite 200 kB. |
| `npm.cmd run build:e2e` | 🟡 Réussi ; chunk E2E de 539 kB avec avertissement de taille. |
| `npm.cmd run test:e2e -- --list` | ⛔ Aucun test E2E trouvé. |
| `mvnw.cmd -B clean verify` (backend) | ⛔ Compilation main/tests réussie ; les 3 tests d'intégration échouent car le service Docker est arrêté/inaccessible. JaCoCo est passé de 0.8.12 à 0.8.16 pour prendre en charge le JDK 25 local. |
| `mvnw.cmd -B clean package -DskipTests` (backend) | ✅ Build du JAR Spring Boot réussi ; compilation des sources principales et de test réussie. Les tests sont explicitement ignorés dans cette commande. |
| `npm audit --omit=dev` | ⛔ Non conclu : erreur de certificat TLS vers le registre npm, même après tentative réseau autorisée. |
| Accès distant GitHub | ⛔ `gh` détient un token invalide ; push/règles de branche non vérifiés. |

## Écarts documentaires à traiter

- Le cahier des charges prévoit une PWA pour l'usage mobile/hors ligne ; l'architecture indique « pas de PWA ».
- Le cahier des charges inclut de nombreux modules absents ; le frontend actuel utilise des données simulées.
- Les exigences backend doivent être autorisées à évoluer avec les fonctionnalités full stack, les contrats `PLAN` devenant `VERIFIED` après tests d'intégration.
- Les branches configurées dans l'ancien workflow ne correspondent pas à la branche réelle `dev` et le frontend n'y est pas vérifié.

## Prochaine action

Terminer l'étape 0 de la feuille de route : faire démarrer le service Docker pour réussir les tests d'intégration, valider la CI dans GitHub, vérifier la règle de protection de `dev`, puis clôturer l'étape. La progression doit rester basée sur des sorties réelles, pas sur l'intention d'architecture.

\n
