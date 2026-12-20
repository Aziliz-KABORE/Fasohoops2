package bf.fasohoops.api.guardian;

import java.time.Instant;
import java.util.UUID;

/**
 * Outbound port for delivering single-use guardian invitation tokens.
 * Implementations must never log raw tokens.
 */
public interface GuardianNotificationPort {
    void sendGuardianInvitation(UUID playerAccountId, String invitedEmail, String rawToken, Instant expiresAt);
}
