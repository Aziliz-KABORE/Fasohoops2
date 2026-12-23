package bf.fasohoops.api.players;

import bf.fasohoops.api.AbstractIntegrationTest;
import bf.fasohoops.api.auth.AuthService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@Transactional
class PlayerModerationIntegrationTest extends AbstractIntegrationTest {
    @Autowired AuthService auth;
    @Autowired PlayerProfileService profiles;
    @Autowired PlayerModerationService moderation;
    @Autowired JdbcTemplate jdbc;

    @Test
    void moderationWorkflowRequiresDistinctReviewerAndAuditsEveryTransition() {
        UUID playerId = register("PLAYER", "Joueur Modéré");
        UUID admin1 = register("ADMIN", "Admin Un");
        UUID admin2 = register("ADMIN", "Admin Deux");
        profiles.getOwnProfile(playerId);

        var hidden = moderation.hide(playerId, admin1, "Signalement grave");
        assertEquals("HIDDEN", hidden.moderationStatus());
        var owner = profiles.getOwnProfile(playerId);
        assertEquals("HIDDEN", owner.moderationStatus());
        assertEquals("Signalement grave", owner.rejectionReason());
        assertTrue(owner.reviewRequestAllowed());
        assertThrows(PlayerProfileService.ProfileFailure.class, () -> profiles.updateOwnProfile(playerId,
                new PlayerProfileService.UpdateProfile(null, "CENTER", "DEBUTANT", null,
                        null, null, true, null)));

        var appeal = moderation.requestAppeal(playerId, playerId, "Je conteste le masquage");
        assertEquals("APPEAL_REQUESTED", appeal.moderationStatus());
        var sameReviewer = assertThrows(PlayerProfileService.ProfileFailure.class,
                () -> moderation.beginAppealReview(playerId, admin1, "Auto-réexamen"));
        assertEquals("APPEAL_REVIEWER_MUST_DIFFER", sameReviewer.code());

        assertEquals("UNDER_REVIEW", moderation.beginAppealReview(playerId, admin2, "Prise en charge").moderationStatus());
        assertEquals("REINSTATED", moderation.decideAppeal(playerId, admin2,
                PlayerModerationService.AppealDecision.REINSTATE, "Rejet infirmé").moderationStatus());
        var restored = profiles.getOwnProfile(playerId);
        assertEquals("REINSTATED", restored.moderationStatus());
        assertNull(restored.rejectionReason());
        assertFalse(restored.reviewRequestAllowed());

        assertEquals(4, jdbc.queryForObject(
                "SELECT COUNT(*) FROM player_moderation_audit WHERE player_account_id = ?",
                Integer.class, playerId));
    }

    private UUID register(String role, String fullName) {
        return auth.register(new AuthService.RegisterRequest(
                role.toLowerCase() + "-" + UUID.randomUUID() + "@example.test",
                "correct-horse-battery-42", fullName, role, "Ouagadougou"), "127.0.0.1").user().id();
    }
}
