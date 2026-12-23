# ADR-004 — Migration du backend vers Spring Boot 4

- **Statut :** Accepté
- **Date :** 2026-12-17
- **Périmètre :** Backend FasoHoops.BF (`backend/`)
- **Supersède :** ADR-001 pour la version Spring Boot

## Contexte

Le scan Trivy du 2026-12-17 sur l'image produite par la PR12 a trouvé des vulnérabilités HIGH/CRITICAL dans Spring Framework 6.2.19, Tomcat 10.1.55, Jackson 2.21.4 et le pilote PostgreSQL 42.7.11. Spring Boot 3.5.16 est la dernière version communautaire de la ligne 3.5 et ne fournit pas de mise à jour communautaire couvrant ces correctifs. Le contrôle OWASP a également relevé Swagger UI 5.32.2 via springdoc 2.8.17.

## Décision

Migrer le backend vers **Spring Boot 4.0.11**, en gardant la cible Java 17, utiliser springdoc 3.3.0 et le starter Sentry spécifique à Boot 4. Mettre à jour les starters modulaires Boot 4, les tests associés, et actualiser les paquets Alpine de l'image runtime lors de sa construction. Après détection des CVE dans Swagger UI 5.36.0/DOMPurify, retirer l'interface web Swagger UI et garder uniquement le starter API pour préserver `/v3/api-docs`, utilisé par la génération des types frontend. La mise à jour 4.0.11 apporte Tomcat 11.0.30 et corrige la CVE-2026-118028 détectée sur 4.0.10.

## Conséquences

- Les dépendances Spring Framework, Tomcat, Jackson et PostgreSQL sont désormais gérées par le BOM Boot 4.0.11; Tomcat est géré en 11.0.30.
- Le code utilise les nouveaux packages Boot Security et Spring Security 7; les routes protégées utilisent `PathPatternRequestMatcher` avec la méthode HTTP POST.
- Les tests utilisent les starters Boot 4 dédiés à MVC, sécurité, Jackson 2 de compatibilité et `TestRestTemplate`.
- Jackson 2 est gardé temporairement pour maintenir la compatibilité des DTO/API existants; une migration Jackson 3 est un travail séparé.
- L'interface interactive Swagger UI n'est plus livrée; l'OpenAPI JSON reste disponible dans les profils autorisés.
- La migration suit le guide officiel Boot 4. Les tests d'intégration Testcontainers doivent être validés dans CI, où le daemon Docker est disponible.
- La configuration prescrite dans le cahier des charges pour Spring Boot 3 est dépassée pour le backend; Java 17 et les autres choix de ce cahier restent inchangés.

## Références

- [Spring Boot 4.0 Migration Guide](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- [springdoc compatibility](https://springdoc.org/index.html)
- `docs/decisions/ADR-001-stack.md`
- `docs/PROGRESS.md`
