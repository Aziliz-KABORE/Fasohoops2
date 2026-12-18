package bf.fasohoops.api.guardian;

import bf.fasohoops.api.PostgresTestContainerConfiguration;
import bf.fasohoops.api.auth.AuthService;
import bf.fasohoops.api.privacy.MinorAccessService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Verifies V4 schema, guardian invitation/consent/revocation, cardinality (max 2),
 * IDOR protection, unvalidated agent denial, and minor_access_logs in PostgreSQL.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.NONE)
@ActiveProfiles("test")
@Import({PostgresTestContainerConfiguration.class, GuardianConsentIntegrationTest.CaptureConfig.class})
class GuardianConsentIntegrationTest {

    @Autowired AuthService auth;
    @Autowired GuardianConsentService consentService;
    @Autowired MinorAccessService minorAccess;
    @Autowired JdbcTemplate jdbc;
    @Autowired CaptureGuardianNotificationPort capturedInvites;

    @Test
    void guardianConsentLifecycleEnforcesPrivacyCardinalityIdorAndAuditLog() {
        String playerEmail = "minor-" + UUID.randomUUID() + "@example.test";
        String g1Email = "g1-" + UUID.randomUUID() + "@example.test";
        String g2Email = "g2-" + UUID.randomUUID() + "@example.test";
        String g3Email = "g3-" + UUID.randomUUID() + "@example.test";
        String agentEmail = "agent-" + UUID.randomUUID() + "@example.test";

        UUID playerId = null;
        UUID g1Id = null;
        UUID g2Id = null;
        UUID g3Id = null;
        UUID agentId = null;

        try {
            playerId = auth.register(new AuthService.RegisterRequest(
                    playerEmail, "correct-horse-battery-42", "Boukary Compaore", "PLAYER", "Banfora"), "127.0.0.1").user().id();
            g1Id = auth.register(new AuthService.RegisterRequest(
                    g1Email, "correct-horse-battery-42", "Tuteur Un", "GUARDIAN", "Banfora"), "127.0.0.1").user().id();
            g2Id = auth.register(new AuthService.RegisterRequest(
                    g2Email, "correct-horse-battery-42", "Tuteur Deux", "GUARDIAN", "Banfora"), "127.0.0.1").user().id();
            g3Id = auth.register(new AuthService.RegisterRequest(
                    g3Email, "correct-horse-battery-42", "Tuteur Trois", "GUARDIAN", "Banfora"), "127.0.0.1").user().id();
            agentId = auth.register(new AuthService.RegisterRequest(
                    agentEmail, "correct-horse-battery-42", "Agent Sportif", "AGENT", "Ouagadougou"), "127.0.0.1").user().id();

            final UUID pId = playerId;
            final UUID agId = agentId;

            // 1. Minor profile is private by default (no consent yet)
            var deniedBeforeConsent = assertThrows(AuthService.AuthFailure.class,
                    () -> minorAccess.viewProfile(pId, agId, AuthService.UserRole.AGENT, AuthService.ValidationStatus.APPROVED, "127.0.0.1"));
            assertEquals(403, deniedBeforeConsent.status());

            // 2. Invite guardian 1 & accept via token (single-use)
            consentService.createInvitation(pId, g1Email, "127.0.0.1");
            String token1 = capturedInvites.tokens.get(g1Email);
            assertNotNull(token1);
            var consent1 = consentService.acceptInvitation(g1Id, token1, "v1.0", "PARENT", "127.0.0.1");
            assertEquals("GRANTED", consent1.status());
            assertEquals("v1.0", consent1.consentVersion());

            // Replaying same invitation token fails
            final UUID guardian1 = g1Id;
            assertThrows(AuthService.AuthFailure.class,
                    () -> consentService.acceptInvitation(guardian1, token1, "v1.0", "PARENT", "127.0.0.1"));

            // 3. Unvalidated agent is still denied even when consent exists
            var unvalidatedAgentErr = assertThrows(AuthService.AuthFailure.class,
                    () -> minorAccess.viewProfile(pId, agId, AuthService.UserRole.AGENT, AuthService.ValidationStatus.PENDING, "127.0.0.1"));
            assertEquals(403, unvalidatedAgentErr.status());

            // Validated agent is allowed and logged in minor_access_logs
            var view = minorAccess.viewProfile(pId, agId, AuthService.UserRole.AGENT, AuthService.ValidationStatus.APPROVED, "127.0.0.1");
            assertTrue(view.isMinor());
            assertTrue(view.discoverable());
            assertTrue(view.contactVisible());
            Integer logCount = jdbc.queryForObject(
                    "SELECT COUNT(*) FROM minor_access_logs WHERE player_account_id=? AND viewer_account_id=?",
                    Integer.class, pId, agId);
            assertEquals(1, logCount);

            // 4. Guardian 2 accepted, Guardian 3 blocked (max 2 guardians)
            consentService.createInvitation(pId, g2Email, "127.0.0.1");
            consentService.acceptInvitation(g2Id, capturedInvites.tokens.get(g2Email), "v1.0", "LEGAL_GUARDIAN", "127.0.0.1");
            var maxErr = assertThrows(AuthService.AuthFailure.class,
                    () -> consentService.createInvitation(pId, g3Email, "127.0.0.1"));
            assertEquals(409, maxErr.status());

            // 5. IDOR check: unlinked Guardian 3 cannot revoke player's consent
            final UUID guardian3 = g3Id;
            var idorErr = assertThrows(AuthService.AuthFailure.class,
                    () -> consentService.revokeConsent(guardian3, pId, "127.0.0.1"));
            assertEquals(403, idorErr.status());

            // 6. Revoking both active consents makes minor profile private again
            consentService.revokeConsent(g1Id, pId, "127.0.0.1");
            consentService.revokeConsent(g2Id, pId, "127.0.0.1");
            var deniedAfterRevoke = assertThrows(AuthService.AuthFailure.class,
                    () -> minorAccess.viewProfile(pId, agId, AuthService.UserRole.AGENT, AuthService.ValidationStatus.APPROVED, "127.0.0.1"));
            assertEquals(403, deniedAfterRevoke.status());
        } finally {
            if (playerId != null) jdbc.update("DELETE FROM accounts WHERE id=?", playerId);
            if (g1Id != null) jdbc.update("DELETE FROM accounts WHERE id=?", g1Id);
            if (g2Id != null) jdbc.update("DELETE FROM accounts WHERE id=?", g2Id);
            if (g3Id != null) jdbc.update("DELETE FROM accounts WHERE id=?", g3Id);
            if (agentId != null) jdbc.update("DELETE FROM accounts WHERE id=?", agentId);
        }
    }

    static class CaptureGuardianNotificationPort implements GuardianNotificationPort {
        final Map<String, String> tokens = new ConcurrentHashMap<>();

        @Override
        public void sendGuardianInvitation(UUID playerAccountId, String invitedEmail, String rawToken, Instant expiresAt) {
            tokens.put(invitedEmail, rawToken);
        }
    }

    @TestConfiguration
    static class CaptureConfig {
        @Bean @Primary CaptureGuardianNotificationPort captureGuardianNotificationPort() {
            return new CaptureGuardianNotificationPort();
        }
    }
}
