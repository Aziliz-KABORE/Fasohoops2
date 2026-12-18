package bf.fasohoops.api.auth;

import java.time.Instant;
import java.util.UUID;

/**
 * Outbound port for delivering single-use identity tokens (e-mail verification, password reset).
 * Implementations must never persist or log raw tokens in production logs.
 */
public interface AuthTokenNotificationPort {

    void sendEmailVerification(UUID accountId, String email, String rawToken, Instant expiresAt);

    void sendPasswordReset(UUID accountId, String email, String rawToken, Instant expiresAt);
}
