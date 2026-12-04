package bf.fasohoops.api;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * AC-0-2 — Vérifie que l'endpoint {@code GET /actuator/health} renvoie {@code {"status":"UP"}}.
 *
 * <p>Given : l'application est démarrée avec Testcontainers PostgreSQL.
 * When  : on appelle {@code GET /actuator/health} sans authentification.
 * Then  : réponse HTTP 200 avec {@code {"status":"UP"}}.
 */
@DisplayName("AC-0-2 : GET /actuator/health → 200 UP")
class HealthCheckIntegrationTest extends AbstractIntegrationTest {

    @Autowired
    private TestRestTemplate restTemplate;

    @Test
    @DisplayName("Le healthcheck doit répondre 200 sans authentification")
    void healthEndpointShouldReturnUp() {
        ResponseEntity<Map> response = restTemplate.getForEntity("/actuator/health", Map.class);

        assertThat(response.getStatusCode())
                .as("Le code HTTP doit être 200")
                .isEqualTo(HttpStatus.OK);

        assertThat(response.getBody())
                .as("Le corps doit contenir status=UP")
                .isNotNull()
                .containsEntry("status", "UP");
    }

    @Test
    @DisplayName("Le healthcheck doit être accessible sans token d'authentification")
    void healthEndpointShouldBePublic() {
        // Appel sans aucun en-tête Authorization
        ResponseEntity<String> response = restTemplate.getForEntity("/actuator/health", String.class);

        assertThat(response.getStatusCode())
                .as("401 ou 403 ne doivent PAS être renvoyés pour /actuator/health")
                .isNotIn(HttpStatus.UNAUTHORIZED, HttpStatus.FORBIDDEN);
    }
}

