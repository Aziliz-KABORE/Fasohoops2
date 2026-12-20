package bf.fasohoops.api.auth;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Timestamp;
import java.time.Duration;
import java.time.Instant;

/**
 * Periodically purges expired or long-revoked auth tokens so auth tables stay bounded.
 */
@Component
public class RefreshTokenCleanupJob {

    private static final Logger log = LoggerFactory.getLogger(RefreshTokenCleanupJob.class);
    private static final Duration RETENTION = Duration.ofDays(7);

    private final JdbcTemplate jdbc;

    public RefreshTokenCleanupJob(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Scheduled(cron = "0 30 3 * * *")
    @Transactional
    public int purgeExpiredAndRevoked() {
        Timestamp cutoff = Timestamp.from(Instant.now().minus(RETENTION));
        int refreshDeleted = jdbc.update(
                "DELETE FROM refresh_tokens WHERE expires_at < ? OR (revoked_at IS NOT NULL AND revoked_at < ?)",
                cutoff, cutoff);
        int verifyDeleted = jdbc.update(
                "DELETE FROM email_verification_tokens WHERE expires_at < ? OR (used_at IS NOT NULL AND used_at < ?)",
                cutoff, cutoff);
        int resetDeleted = jdbc.update(
                "DELETE FROM password_reset_tokens WHERE expires_at < ? OR (used_at IS NOT NULL AND used_at < ?)",
                cutoff, cutoff);
        int challengeDeleted = jdbc.update(
                "DELETE FROM mfa_challenges WHERE expires_at < ? OR (consumed_at IS NOT NULL AND consumed_at < ?)",
                cutoff, cutoff);
        int total = refreshDeleted + verifyDeleted + resetDeleted + challengeDeleted;
        if (total > 0) {
            log.info("Purged {} expired/revoked auth token rows", total);
        }
        return total;
    }
}
