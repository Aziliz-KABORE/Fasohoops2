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
import org.springframework.security.crypto.argon2.Argon2PasswordEncoder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.DelegatingPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.server.resource.web.authentication.BearerTokenAuthenticationFilter;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfFilter;
import org.springframework.security.web.csrf.CsrfTokenRepository;

import java.util.Map;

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
            "/actuator/health/**",
            "/actuator/info",
            "/v3/api-docs/**",
    };

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http,
                                                    CorsConfig corsConfig,
                                                    ObjectMapper objectMapper) throws Exception {
        http
                // Les routes POST restent protégées contre le CSRF, y compris login/register.
                // Le frontend initialise le cookie via GET /api/v1/auth/csrf.
                .csrf(csrf -> csrf
                        .ignoringRequestMatchers("/api/v1/payments/webhook")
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
                        .requestMatchers(HttpMethod.GET, "/api/v1/players/me").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/v1/events", "/api/v1/events/*", "/api/v1/clubs/offers", "/api/v1/stats/**", "/api/v1/players", "/api/v1/players/*", "/api/v1/media/*").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/v1/payments/webhook").permitAll()
                        // Refresh is cookie-authenticated and remains protected by CSRF.
                        .requestMatchers(HttpMethod.POST, "/api/v1/auth/refresh").permitAll()
                        // Registration and login are public. Identity, logout and all other
                        // auth routes require authenticated access.
                        .requestMatchers(HttpMethod.POST,
                                "/api/v1/auth/register",
                                "/api/v1/auth/login",
                                "/api/v1/auth/email/verify",
                                "/api/v1/auth/email/resend",
                                "/api/v1/auth/password/forgot",
                                "/api/v1/auth/password/reset",
                                "/api/v1/auth/mfa/verify").permitAll()
                        .requestMatchers("/api/v1/admin/**").hasAuthority("MFA_AUTHENTICATED")
                        .anyRequest().authenticated()
                )
                .oauth2ResourceServer(resource -> resource.jwt(jwt -> jwt.jwtAuthenticationConverter(jwtAuthenticationConverter())))
                .addFilterAfter(new MfaEnforcementFilter(objectMapper), BearerTokenAuthenticationFilter.class)

                // Désactiver les mécanismes d'auth par défaut (non adaptés à une API JWT)
                .formLogin(AbstractHttpConfigurer::disable)
                .httpBasic(AbstractHttpConfigurer::disable)

                // Pas de page de logout par défaut
                .logout(AbstractHttpConfigurer::disable);

        return http.build();
    }

    @Bean
    org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter jwtAuthenticationConverter() {
        var converter = new org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(jwt -> {
            var authorities = new java.util.ArrayList<org.springframework.security.core.GrantedAuthority>();
            String role = jwt.getClaimAsString("role");
            if (role != null) authorities.add(new org.springframework.security.core.authority.SimpleGrantedAuthority("ROLE_" + role));
            if ("APPROVED".equals(jwt.getClaimAsString("validation_status"))) {
                authorities.add(new org.springframework.security.core.authority.SimpleGrantedAuthority("ACCOUNT_APPROVED"));
            }
            if (Boolean.TRUE.equals(jwt.getClaimAsBoolean("mfa_verified"))) {
                authorities.add(new org.springframework.security.core.authority.SimpleGrantedAuthority("MFA_AUTHENTICATED"));
            }
            return authorities;
        });
        return converter;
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

    /** Delegating encoder stores an algorithm prefix so hashes can be migrated later. */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new DelegatingPasswordEncoder("argon2", Map.of(
                "argon2", new Argon2PasswordEncoder(16, 32, 1, 19 * 1024, 2),
                "bcrypt", new BCryptPasswordEncoder(12)));
    }
}

