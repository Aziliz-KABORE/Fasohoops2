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
import org.springframework.test.context.TestPropertySource;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Verifies V4 schema, guardian invitation/consent/revocation, cardinality (max 2),
 * IDOR protection, unvalidated agent denial, and minor_access_logs in PostgreSQL.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.NONE)
@ActiveProfiles("test")
@TestPropertySource(properties = "app.guardian.invitations.enabled=true")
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
        String clubEmail = "club-" + UUID.randomUUID() + "@example.test";

        UUID playerId = null;
        UUID g1Id = null;
        UUID g2Id = null;
        UUID g3Id = null;
        UUID agentId = null;
        UUID clubId = null;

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
            clubId = auth.register(new AuthService.RegisterRequest(
                    clubEmail, "correct-horse-battery-42", "Club Validé", "CLUB", "Banfora"), "127.0.0.1").user().id();

            jdbc.update("UPDATE accounts SET email_verified=TRUE, email_verified_at=NOW() WHERE id IN (?,?,?,?,?,?)",
                    playerId, g1Id, g2Id, g3Id, agentId, clubId);
            jdbc.update("UPDATE accounts SET validation_status='APPROVED' WHERE id=?", clubId);

            final UUID pId = playerId;
            final UUID agId = agentId;
            final UUID clId = clubId;

            // 1. Minor profile is private by default (no consent yet)
            var deniedBeforeConsent = assertThrows(AuthService.AuthFailure.class,
                    () -> minorAccess.viewProfile(pId, agId, AuthService.UserRole.AGENT, AuthService.ValidationStatus.APPROVED, "127.0.0.1"));
            assertEquals(403, deniedBeforeConsent.status());

            // 2. Invite guardian 1 & accept via token (single-use)
            consentService.createInvitation(pId, g1Email, "127.0.0.1");
            String token1 = capturedInvites.tokens.get(g1Email);
            assertNotNull(token1);
            final UUID guardian2 = g2Id;
            var wrongGuardian = assertThrows(AuthService.AuthFailure.class,
                    () -> consentService.acceptInvitation(guardian2, token1, "v1.0", "PARENT", "127.0.0.1"));
            assertEquals("INVALID_OR_EXPIRED_INVITATION", wrongGuardian.code());
            var consent1 = consentService.acceptInvitation(g1Id, token1, "v1.0", "PARENT", "127.0.0.1");
            assertEquals("GRANTED", consent1.status());
            assertEquals("v1.0", consent1.consentVersion());
            String textHash = jdbc.queryForObject(
                    "SELECT consent_text_hash FROM guardian_consents WHERE id=?", String.class, consent1.id());
            assertNotNull(textHash);
            assertEquals(64, textHash.length());

            // Replaying same invitation token fails
            final UUID guardian1 = g1Id;
            assertThrows(AuthService.AuthFailure.class,
                    () -> consentService.acceptInvitation(guardian1, token1, "v1.0", "PARENT", "127.0.0.1"));

            // 3. Agents are denied by default even with an active consent; an
            // unvalidated club is also denied, while a validated club is logged.
            var validatedAgentErr = assertThrows(AuthService.AuthFailure.class,
                    () -> minorAccess.viewProfile(pId, agId, AuthService.UserRole.AGENT, AuthService.ValidationStatus.APPROVED, "127.0.0.1"));
            assertEquals(403, validatedAgentErr.status());
            var unvalidatedClubErr = assertThrows(AuthService.AuthFailure.class,
                    () -> minorAccess.viewProfile(pId, clId, AuthService.UserRole.CLUB, AuthService.ValidationStatus.PENDING, "127.0.0.1"));
            assertEquals(403, unvalidatedClubErr.status());

            var view = minorAccess.viewProfile(pId, clId, AuthService.UserRole.CLUB, AuthService.ValidationStatus.APPROVED, "127.0.0.1");
            assertTrue(view.isMinor());
            assertTrue(view.discoverable());
            assertTrue(view.contactVisible());
            assertEquals("Boukary C.", view.displayName());
            var guardianView = minorAccess.viewProfile(pId, guardian1, AuthService.UserRole.GUARDIAN, AuthService.ValidationStatus.NOT_APPLICABLE, "127.0.0.1");
            assertEquals("Boukary Compaore", guardianView.displayName());
            Integer logCount = jdbc.queryForObject(
                    "SELECT COUNT(*) FROM minor_access_logs WHERE player_account_id=? AND viewer_account_id=?",
                    Integer.class, pId, clId);
            assertEquals(1, logCount);

            // 4. Guardian 2 accepted, Guardian 3 blocked (max 2 guardians)
            consentService.createInvitation(pId, g2Email, "127.0.0.1");
            String token2 = capturedInvites.tokens.get(g2Email);
            var versionErr = assertThrows(AuthService.AuthFailure.class,
                    () -> consentService.acceptInvitation(guardian2, token2, "v0.9", "PARENT", "127.0.0.1"));
            assertEquals(409, versionErr.status());
            consentService.acceptInvitation(guardian2, token2, "v1.0", "LEGAL_GUARDIAN", "127.0.0.1");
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
                    () -> minorAccess.viewProfile(pId, clId, AuthService.UserRole.CLUB, AuthService.ValidationStatus.APPROVED, "127.0.0.1"));
            assertEquals(403, deniedAfterRevoke.status());
        } finally {
            if (playerId != null) jdbc.update("DELETE FROM accounts WHERE id=?", playerId);
            if (g1Id != null) jdbc.update("DELETE FROM accounts WHERE id=?", g1Id);
            if (g2Id != null) jdbc.update("DELETE FROM accounts WHERE id=?", g2Id);
            if (g3Id != null) jdbc.update("DELETE FROM accounts WHERE id=?", g3Id);
            if (agentId != null) jdbc.update("DELETE FROM accounts WHERE id=?", agentId);
            if (clubId != null) jdbc.update("DELETE FROM accounts WHERE id=?", clubId);
        }
    }

    @Test
    void concurrentAcceptancesNeverCreateMoreThanTwoActiveLinks() throws Exception {
        String suffix = UUID.randomUUID().toString();
        UUID playerId = auth.register(new AuthService.RegisterRequest(
                "concurrent-player-" + suffix + "@example.test", "correct-horse-battery-42", "Joueur Concurrent", "PLAYER", "Banfora"), "127.0.0.1").user().id();
        UUID g1 = auth.register(new AuthService.RegisterRequest(
                "concurrent-g1-" + suffix + "@example.test", "correct-horse-battery-42", "Tuteur Concurrent 1", "GUARDIAN", "Banfora"), "127.0.0.1").user().id();
        UUID g2 = auth.register(new AuthService.RegisterRequest(
                "concurrent-g2-" + suffix + "@example.test", "correct-horse-battery-42", "Tuteur Concurrent 2", "GUARDIAN", "Banfora"), "127.0.0.1").user().id();
        UUID g3 = auth.register(new AuthService.RegisterRequest(
                "concurrent-g3-" + suffix + "@example.test", "correct-horse-battery-42", "Tuteur Concurrent 3", "GUARDIAN", "Banfora"), "127.0.0.1").user().id();
        try {
            jdbc.update("UPDATE accounts SET email_verified=TRUE, email_verified_at=NOW() WHERE id IN (?,?,?,?)", playerId, g1, g2, g3);
            String e1 = "concurrent-g1-" + suffix + "@example.test";
            String e2 = "concurrent-g2-" + suffix + "@example.test";
            String e3 = "concurrent-g3-" + suffix + "@example.test";
            consentService.createInvitation(playerId, e1, "127.0.0.1");
            consentService.createInvitation(playerId, e2, "127.0.0.1");
            consentService.createInvitation(playerId, e3, "127.0.0.1");
            CountDownLatch start = new CountDownLatch(1);
            ExecutorService pool = Executors.newFixedThreadPool(3);
            List<Future<?>> futures = new ArrayList<>();
            for (UUID guardian : List.of(g1, g2, g3)) {
                String email = guardian.equals(g1) ? e1 : guardian.equals(g2) ? e2 : e3;
                futures.add(pool.submit(() -> {
                    start.await();
                    try {
                        consentService.acceptInvitation(guardian, capturedInvites.tokens.get(email), "v1.0", "PARENT", "127.0.0.1");
                    } catch (AuthService.AuthFailure ignored) {
                        // The third acceptance is expected to be rejected by the max-two rule.
                    }
                    return null;
                }));
            }
            start.countDown();
            for (Future<?> future : futures) future.get();
            pool.shutdown();
            Integer active = jdbc.queryForObject(
                    "SELECT COUNT(*) FROM guardian_links WHERE player_account_id=? AND status='ACTIVE'", Integer.class, playerId);
            assertNotNull(active);
            assertTrue(active <= 2, "concurrent acceptance must never create more than two active links");
        } finally {
            jdbc.update("DELETE FROM accounts WHERE id=?", playerId);
            jdbc.update("DELETE FROM accounts WHERE id=?", g1);
            jdbc.update("DELETE FROM accounts WHERE id=?", g2);
            jdbc.update("DELETE FROM accounts WHERE id=?", g3);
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
