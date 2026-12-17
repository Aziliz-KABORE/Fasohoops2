# ADR-001 — Conservation de Java 17 + Spring Boot 3.5.x pour le MVP

- **Statut :** Supersédé par ADR-004 (2026-12-17)
- **Date :** 2026-12-12
- **Périmètre :** Backend FasoHoops.BF (`backend/`)

## Contexte

Le cahier des charges (section 7.2) spécifie explicitement **Java 17** et **Spring Boot 3** (Spring Security, Spring Data JPA, PostgreSQL, Flyway, OpenAPI, Testcontainers). Le MVP doit être livré en **8 semaines** (section 4.4) avec un budget contraint (43–69 M FCFA an 1) et des ressources limitées.

## Décision

Nous conservons **Java 17** et **Spring Boot 3.5.x** pour toute la durée du MVP. Aucune migration vers Spring Boot 4.x ni Java 21 n'est effectuée avant le lancement.

## Justification

1. **Conformité au cahier des charges :** la section 7.2 impose Java 17 + Spring Boot 3 ; le code s'adapte au document de référence.
2. **Fenêtre de support :** Spring Boot 3.5.x est supporté jusqu'en novembre 2026, couvrant largement le MVP et le lancement.
3. **Risque technique maîtrisé :** Spring Boot 4.x modifie profondément l'auto-configuration (47 modules), ce qui impose de revalider chaque starter (`Security`, `JPA`, `Flyway`, `WebSocket`) sans gain fonctionnel pour le MVP.
4. **Priorité réseau :** l'hébergement est à Paris (Cloudflare) pour des utilisateurs majoritairement en 3G au Burkina Faso (section 6.1). La latence réseau domine l'expérience utilisateur, et la cible initiale (« quelques centaines d'utilisateurs ») ne justifie pas les threads virtuels de Java 21.

## Évaluation post-MVP

Une migration vers Java 21 / Spring Boot 4.x pourra être réévaluée après le lancement en production, une fois les modules métier stabilisés.
