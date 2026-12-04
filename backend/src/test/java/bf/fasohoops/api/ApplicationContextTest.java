package bf.fasohoops.api;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/**
 * AC-0-1 — Vérifie que le contexte Spring Boot se charge sans erreur.
 *
 * <p>Given : le projet est cloné et les dépendances sont disponibles.
 * When  : Spring Boot démarre avec le profil {@code test}.
 * Then  : le contexte se charge entièrement sans exception.
 */
@DisplayName("AC-0-1 : Application context loads successfully")
class ApplicationContextTest extends AbstractIntegrationTest {

    @Test
    @DisplayName("Le contexte Spring Boot doit démarrer sans erreur")
    void contextLoads() {
        // Si ce test s'exécute sans exception, le contexte est chargé correctement.
        // Testcontainers PostgreSQL + Flyway + Spring Security + OpenAPI sont tous actifs.
    }
}

