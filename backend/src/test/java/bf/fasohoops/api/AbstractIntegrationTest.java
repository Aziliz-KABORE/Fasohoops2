package bf.fasohoops.api;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.testcontainers.junit.jupiter.Testcontainers;

/**
 * Classe de base pour tous les tests d'intégration.
 *
 * <p>Fournit un conteneur PostgreSQL partagé via Testcontainers.
 * La connexion est injectée automatiquement dans le contexte Spring
 * grâce à l'annotation {@code @ServiceConnection} (Spring Boot 3.1+).
 *
 * <p>Toutes les migrations Flyway sont exécutées depuis une base vide
 * à chaque démarrage du conteneur.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@Testcontainers
public abstract class AbstractIntegrationTest {

    @org.testcontainers.junit.jupiter.Container
    @org.springframework.boot.testcontainers.service.connections.ServiceConnection
    static final org.testcontainers.containers.PostgreSQLContainer<?> POSTGRES =
            new org.testcontainers.containers.PostgreSQLContainer<>("postgres:16-alpine")
                    .withDatabaseName("fasohoops_test")
                    .withUsername("test_user")
                    .withPassword("test_password");
}

