package bf.fasohoops.api.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

/**
 * Configuration OpenAPI 3.1 (springdoc).
 *
 * <p>Le contrat d'API est la source de vérité pour le frontend Next.js.
 * Le frontend génère ses types TypeScript via {@code openapi-typescript} :
 * <pre>  curl http://localhost:8080/v3/api-docs -o openapi.json</pre>
 *
 * <p>Schéma de sécurité :
 * <ul>
 *   <li><b>bearerAuth</b> — JWT d'accès (15 min) dans l'en-tête {@code Authorization: Bearer}</li>
 *   <li>Le refresh token rotatif est un cookie {@code HttpOnly/Secure/SameSite} non visible ici.</li>
 * </ul>
 */
@Configuration
public class OpenApiConfig {

    @Value("${server.port:8080}")
    private String serverPort;

    @Bean
    public OpenAPI openAPI() {
        return new OpenAPI()
                .info(apiInfo())
                .servers(List.of(
                        new Server().url("http://localhost:" + serverPort).description("Développement local"),
                        new Server().url("https://api.fasohoops.bf").description("Production")
                ))
                .addSecurityItem(new SecurityRequirement().addList("bearerAuth"))
                .components(new Components()
                        .addSecuritySchemes("bearerAuth", bearerAuthScheme()));
    }

    private Info apiInfo() {
        return new Info()
                .title("FasoHoops API")
                .description("""
                        **FasoHoops.BF** — Plateforme nationale de recrutement de basketteurs au Burkina Faso.

                        Réalisée avec la Fédération Burkinabè de Basketball (FEBBA).

                        ### Contrat d'API
                        - Préfixe : `/api/v1`
                        - JSON `camelCase`, dates ISO-8601 UTC
                        - Erreurs Problem Details RFC 9457 (`application/problem+json`)
                        - Pagination : `{ content, page, size, totalElements, totalPages }`

                        ### Authentification
                        - **Access token** : JWT 15 min — `Authorization: Bearer <token>`
                        - **Refresh token** : cookie `HttpOnly/Secure/SameSite` — envoyé via `credentials: include`
                        """)
                .version("1.0.0")
                .contact(new Contact()
                        .name("FasoHoops")
                        .url("https://fasohoops.bf")
                        .email("contact@fasohoops.bf"))
                .license(new License()
                        .name("Propriétaire — FEBBA / FasoHoops")
                        .url("https://fasohoops.bf/terms"));
    }

    private SecurityScheme bearerAuthScheme() {
        return new SecurityScheme()
                .type(SecurityScheme.Type.HTTP)
                .scheme("bearer")
                .bearerFormat("JWT")
                .description("""
                        JWT d'accès (durée de vie : 15 minutes).
                        Obtenu via `POST /api/v1/auth/login`.
                        Le refresh token est un cookie `HttpOnly` géré automatiquement par le navigateur.
                        """);
    }
}

