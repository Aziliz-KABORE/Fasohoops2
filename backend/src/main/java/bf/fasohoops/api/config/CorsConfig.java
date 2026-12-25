package bf.fasohoops.api.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

/**
 * Configuration CORS — liste blanche explicite des origines autorisées.
 *
 * <p>Origines contrôlées par la variable d'environnement {@code CORS_ALLOWED_ORIGINS}
 * (séparées par des virgules). Valeur par défaut en développement local.
 *
 * <p>En production, fixer à l'origin exacte du frontend (ex : {@code https://app.fasohoops.bf}).
 *
 * <p>Credentials activés pour permettre l'envoi du cookie refresh token
 * ({@code credentials: include} côté frontend).
 */
@Configuration
public class CorsConfig {

    @Value("${app.cors.allowed-origins:http://localhost:3000,http://127.0.0.1:3000,http://localhost:4173,http://127.0.0.1:4173}")
    private String allowedOriginsRaw;

    public List<String> allowedOrigins() {
        return Arrays.stream(allowedOriginsRaw.split(","))
                .map(String::trim)
                .filter(origin -> !origin.isBlank())
                .toList();
    }

    /**
     * Source de configuration CORS utilisée par Spring Security et Spring MVC.
     *
     * @return configuration CORS appliquée à tous les endpoints {@code /**}
     */
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();

        // Origines en liste blanche (jamais "*" avec credentials)
        config.setAllowedOrigins(allowedOrigins());

        // Méthodes HTTP autorisées
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));

        // En-têtes autorisés
        config.setAllowedHeaders(List.of(
                "Authorization",
                "Content-Type",
                "Accept",
                "X-Requested-With",
                "X-XSRF-TOKEN",
                "Idempotency-Key",
                "Cache-Control"
        ));

        // En-têtes exposés au frontend
        config.setExposedHeaders(List.of("Authorization", "Content-Disposition"));

        // Credentials (cookies, auth headers) — obligatoire pour le cookie refresh token
        config.setAllowCredentials(true);

        // Cache du résultat de la pré-vols (preflight) : 1 heure
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}

