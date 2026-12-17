package bf.fasohoops.api;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.resttestclient.autoconfigure.AutoConfigureTestRestTemplate;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;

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
@AutoConfigureTestRestTemplate
@ActiveProfiles("test")
@Import(PostgresTestContainerConfiguration.class)
public abstract class AbstractIntegrationTest {
}

