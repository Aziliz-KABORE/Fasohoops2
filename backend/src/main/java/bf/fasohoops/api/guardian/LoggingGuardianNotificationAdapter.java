package bf.fasohoops.api.guardian;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.UUID;

@Component
public class LoggingGuardianNotificationAdapter implements GuardianNotificationPort {

    private static final Logger log = LoggerFactory.getLogger(LoggingGuardianNotificationAdapter.class);

    @Override
    public void sendGuardianInvitation(UUID playerAccountId, String invitedEmail, String rawToken, Instant expiresAt) {
        log.info("Guardian invitation queued for playerId={} expiresAt={}", playerAccountId, expiresAt);
    }
}
