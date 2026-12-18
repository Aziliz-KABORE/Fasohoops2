package bf.fasohoops.api.auth;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.UUID;

/**
 * Placeholder adapter until the transactional e-mail provider is wired.
 * Never logs raw tokens or e-mail addresses.
 */
@Component
public class LoggingAuthTokenNotificationAdapter implements AuthTokenNotificationPort {

    private static final Logger log = LoggerFactory.getLogger(LoggingAuthTokenNotificationAdapter.class);

    @Override
    public void sendEmailVerification(UUID accountId, String email, String rawToken, Instant expiresAt) {
        log.info("Email verification token queued for accountId={} expiresAt={}", accountId, expiresAt);
    }

    @Override
    public void sendPasswordReset(UUID accountId, String email, String rawToken, Instant expiresAt) {
        log.info("Password reset token queued for accountId={} expiresAt={}", accountId, expiresAt);
    }
}
