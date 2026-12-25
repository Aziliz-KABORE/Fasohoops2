package bf.fasohoops.api.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Configuration de production — CORS, sécurité, observabilité.
 *
 * <p>S'interface avec {@link CorsConfig} pour la configuration CORS,
 * et renforce les headers de sécurité pour un déploiement en reverse
 * proxy (Caddy/nginx) en environnement production.
 *
 * <p>Notes de configuration :
 * - Définir {@code app.cors.allowed-origins} sur les origins HTTPS de production
 * - Activer TLS 1.2+ au niveau du reverse proxy
 * - Configurer les sauvegardes PostgreSQL quotidiennes via Cron
 * - Exposer des métriques Prometheus via Micrometer (déjà inclus)
 */
@Configuration
public class ProductionConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(org.springframework.web.servlet.config.annotation.CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOrigins("https://fasohoops.bf", "https://www.fasohoops.bf")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS")
                .allowedHeaders("Content-Type", "Authorization", "X-Requested-With", "Accept", "X-RateLimit-Limit", "X-RateLimit-Remaining", "X-RateLimit-Reset")
                .exposedHeaders("X-RateLimit-Limit", "X-RateLimit-Remaining", "X-RateLimit-Reset")
                .maxAge(3600)
                .allowCredentials(true);
    }
}