package bf.fasohoops.api.config;

import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

import java.util.Locale;
import java.util.Set;

/**
 * Enforces strict production security invariants at startup.
 */
@Configuration
@Profile("prod")
public class ProdSecurityConfigValidator {

    private static final Set<String> FORBIDDEN_PLACEHOLDERS = Set.of(
            "change-me",
            "changeme",
            "dev-secret",
            "test-jwt-secret-key-at-least-32-bytes-long",
            "local-dev-only-jwt-secret-key-at-least-32-bytes-long"
    );

    private final String jwtSecret;
    private final boolean secureCookies;
    private final String guardianEmailHmacKey;

    public ProdSecurityConfigValidator(
            @Value("${app.security.jwt.secret:}") String jwtSecret,
            @Value("${app.security.cookie.secure:false}") boolean secureCookies,
            @Value("${app.guardian.email-hmac-key:}") String guardianEmailHmacKey) {
        this.jwtSecret = jwtSecret;
        this.secureCookies = secureCookies;
        this.guardianEmailHmacKey = guardianEmailHmacKey;
    }

    @PostConstruct
    void validate() {
        String lower = jwtSecret == null ? "" : jwtSecret.trim().toLowerCase(Locale.ROOT);
        if (lower.isEmpty() || FORBIDDEN_PLACEHOLDERS.stream().anyMatch(lower::contains)) {
            throw new IllegalStateException("JWT_SECRET de production invalide ou valeur par défaut interdite.");
        }
        if (!secureCookies) {
            throw new IllegalStateException("app.security.cookie.secure doit être true en production.");
        }
        if (guardianEmailHmacKey == null || guardianEmailHmacKey.isBlank()) {
            throw new IllegalStateException("GUARDIAN_EMAIL_HMAC_KEY est obligatoire en production.");
        }
    }
}
