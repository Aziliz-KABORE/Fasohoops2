package bf.fasohoops.api.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfFilter;
import org.springframework.security.web.csrf.CsrfTokenRepository;

/**
 * Stateless API security baseline with exact public routes and cookie-backed CSRF.
 * The SPA obtains the CSRF cookie from GET /api/v1/auth/csrf before sending mutations.
 */
@Configuration
@EnableWebSecurity
@EnableMethodSecurity(prePostEnabled = true)
public class SecurityConfig {

    @Value("${app.security.cookie.secure:false}")
    private boolean secureCookies;

    /** Endpoints publics — aucune authentification requise. */
    private static final String[] PUBLIC_ENDPOINTS = {
            "/actuator/health",
            "/actuator/info",
            "/v3/api-docs/**",
            "/swagger-ui/**",
            "/swagger-ui.html",
    };

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http,
                                                    CorsConfig corsConfig,
                                                    ObjectMapper objectMapper) throws Exception {
        http
                // Les routes POST restent protégées contre le CSRF, y compris login/register.
                // Le frontend initialise le cookie via GET /api/v1/auth/csrf.
                .csrf(csrf -> csrf
                        .csrfTokenRepository(csrfTokenRepository())
                        .csrfTokenRequestHandler(new SpaCsrfTokenRequestHandler()))

                // Cookie credentials are accepted only from the configured browser origins.
                .addFilterBefore(new CookieAuthOriginFilter(corsConfig.allowedOrigins(), objectMapper),
                        CsrfFilter.class)

                .exceptionHandling(errors -> errors
                        .authenticationEntryPoint(
                                SecurityProblemResponses.authenticationEntryPoint(objectMapper))
                        .accessDeniedHandler(
                                SecurityProblemResponses.accessDeniedHandler(objectMapper)))

                // Session : sans état — pas de session HTTP côté serveur
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

                // CORS — configuration dans CorsConfig
                .cors(cors -> cors.configurationSource(corsConfig.corsConfigurationSource()))

                // Autorisation des requêtes
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()  // pré-vols CORS
                        .requestMatchers(PUBLIC_ENDPOINTS).permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/v1/auth/csrf").permitAll()
                        // Refresh is cookie-authenticated and remains protected by CSRF.
                        .requestMatchers(HttpMethod.POST, "/api/v1/auth/refresh").permitAll()
                        // Registration and login are public. Identity, logout and all other
                        // auth routes require authenticated access.
                        .requestMatchers(HttpMethod.POST,
                                "/api/v1/auth/register",
                                "/api/v1/auth/login").permitAll()
                        .anyRequest().authenticated()
                )

                // Désactiver les mécanismes d'auth par défaut (non adaptés à une API JWT)
                .formLogin(AbstractHttpConfigurer::disable)
                .httpBasic(AbstractHttpConfigurer::disable)

                // Pas de page de logout par défaut
                .logout(AbstractHttpConfigurer::disable);

        return http.build();
    }

    @Bean
    CsrfTokenRepository csrfTokenRepository() {
        CookieCsrfTokenRepository repository = CookieCsrfTokenRepository.withHttpOnlyFalse();
        repository.setCookiePath("/");
        repository.setCookieCustomizer(cookie -> cookie
                .sameSite("Strict")
                .secure(secureCookies)
                .path("/"));
        return repository;
    }

    /**
     * Encodeur de mots de passe — DelegatingPasswordEncoder.
     *
     * <p>L'encodeur par défaut est Bcrypt (étape 0).
     * À l'étape 1, Argon2id sera configuré comme encodeur principal
     * via {@code PasswordEncoderFactories} ou une configuration explicite.
     * Le préfixe dans la valeur hachée ({@code {bcrypt}...}, {@code {argon2}...})
     * permet la migration transparente des mots de passe existants.
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        // DelegatingPasswordEncoder avec {bcrypt} comme défaut pour l'étape 0.
        // Remplacé par Argon2id à l'étape 1.
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }
}

