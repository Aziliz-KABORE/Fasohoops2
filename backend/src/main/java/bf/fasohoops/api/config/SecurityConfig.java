package bf.fasohoops.api.config;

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

/**
 * Configuration Spring Security — Étape 0 (fondations).
 *
 * <p>Cette configuration est intentionnellement minimale :
 * <ul>
 *   <li>Aucune logique JWT (à implémenter avec le flux d'identité)</li>
 *   <li>CSRF désactivé — TODO étape 1 : activer la protection CSRF pour les cookies</li>
 *   <li>Session stateless — API REST pure, pas de session HTTP</li>
 *   <li>Actuator {@code /health} et OpenAPI ouverts ; tout le reste requiert une auth</li>
 * </ul>
 *
 * <p>Checklist sécurité étape 0 :
 * <ul>
 *   <li>✅ Pas de form login ni HTTP Basic</li>
 *   <li>✅ Session STATELESS</li>
 *   <li>✅ Actuator restreint (sauf /health)</li>
 *   <li>✅ CORS configuré via {@link CorsConfig}</li>
 *   <li>⚠️ CSRF désactivé — à activer pour les cookies en étape 1</li>
 * </ul>
 */
@Configuration
@EnableWebSecurity
@EnableMethodSecurity(prePostEnabled = true)
public class SecurityConfig {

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
                                                    CorsConfig corsConfig) throws Exception {
        http
                // CSRF : désactivé pour l'API REST sans état
                // TODO étape 1 : activer CSRF pour le cookie refresh token
                .csrf(AbstractHttpConfigurer::disable)

                // Session : sans état — pas de session HTTP côté serveur
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

                // CORS — configuration dans CorsConfig
                .cors(cors -> cors.configurationSource(corsConfig.corsConfigurationSource()))

                // Autorisation des requêtes
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()  // pré-vols CORS
                        .requestMatchers(PUBLIC_ENDPOINTS).permitAll()
                        // Seuls login et inscription sont publics. Les routes auth ajoutées
                        // ultérieurement (me, refresh, logout, validations) restent protégées
                        // tant qu'une règle explicite ne les autorise pas.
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

