package bf.fasohoops.api.guardian;

import bf.fasohoops.api.AbstractIntegrationTest;
import bf.fasohoops.api.auth.AuthService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.NONE)
@ActiveProfiles("test")
@TestPropertySource(properties = "app.guardian.invitations.enabled=false")
class GuardianInvitationDisabledIntegrationTest extends AbstractIntegrationTest {

    @Autowired AuthService auth;
    @Autowired GuardianConsentService consentService;
    @Autowired JdbcTemplate jdbc;

    @Test
    void disabledInvitationFailsBeforeInsertingARow() {
        UUID playerId = auth.register(new AuthService.RegisterRequest(
                "disabled-invite-" + UUID.randomUUID() + "@example.test",
                "correct-horse-battery-42", "Player", "PLAYER", "Ouagadougou"), "127.0.0.1").user().id();
        try {
            int before = countInvitations(playerId);
            AuthService.AuthFailure failure = assertThrows(AuthService.AuthFailure.class,
                    () -> consentService.createInvitation(playerId, "parent@example.test", "127.0.0.1"));
            assertEquals(503, failure.status());
            assertEquals("GUARDIAN_INVITATIONS_DISABLED", failure.code());
            assertEquals(before, countInvitations(playerId));
        } finally {
            jdbc.update("DELETE FROM accounts WHERE id=?", playerId);
        }
    }

    private int countInvitations(UUID playerId) {
        Integer count = jdbc.queryForObject(
                "SELECT COUNT(*) FROM guardian_invitations WHERE player_account_id=?", Integer.class, playerId);
        return count == null ? 0 : count;
    }
}
