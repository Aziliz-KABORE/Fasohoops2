package bf.fasohoops.api.players;

import bf.fasohoops.api.AbstractIntegrationTest;
import bf.fasohoops.api.auth.AuthService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;

import java.sql.Date;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class PlayerProfileIntegrationTest extends AbstractIntegrationTest {
    @Autowired AuthService auth;
    @Autowired PlayerProfileService profiles;
    @Autowired JdbcTemplate jdbc;

    @Test
    void playerCanUpdatePrivateProfileWithoutExposingBirthDateOrAgeCategory() {
        UUID playerId = auth.register(new AuthService.RegisterRequest(
                "profile-" + UUID.randomUUID() + "@example.test", "correct-horse-battery-42",
                "Joueur Profil", "PLAYER", "Banfora"), "127.0.0.1").user().id();
        try {
            var updated = profiles.updateOwnProfile(playerId, new PlayerProfileService.UpdateProfile(
                    LocalDate.of(2004, 4, 12), "POINT_GUARD", "INTERMEDIAIRE", 181,
                    "Bobo-Dioulasso", "Meneur", true, List.of("Progression", "Compétition")));

            assertEquals("Bobo-Dioulasso", updated.city());
            assertEquals("Meneur", updated.bio());
            assertEquals("POINT_GUARD", updated.position());
            assertEquals(181, updated.heightCm());
            assertEquals(List.of("Progression", "Compétition"), updated.goals());
            assertEquals("NOT_VISIBLE", updated.visibilityStatus());
            assertTrue(updated.visibilityRequested());
            assertFalse(updated.contactVisible());
            assertTrue(updated.visibilityBlockers().contains("EMAIL_VERIFICATION_REQUIRED"));
            assertTrue(updated.visibilityBlockers().contains("VISIBILITY_ELIGIBILITY_NOT_ESTABLISHED"));
            assertEquals(LocalDate.of(2004, 4, 12),
                    jdbc.queryForObject("SELECT birth_date FROM user_profiles WHERE account_id=?",
                            Date.class, playerId).toLocalDate());
            assertFalse(jdbc.queryForObject("SELECT is_minor FROM player_profiles WHERE account_id=?",
                    Boolean.class, playerId));
            assertFalse(jdbc.queryForObject("SELECT discoverable FROM player_profiles WHERE account_id=?",
                    Boolean.class, playerId));

            var readBack = profiles.getOwnProfile(playerId);
            assertEquals(updated.goals(), readBack.goals());
            assertEquals(updated.city(), readBack.city());
            assertNull(readBack.rejectionReason());
            assertFalse(readBack.reviewRequestAllowed());
        } finally {
            jdbc.update("DELETE FROM accounts WHERE id=?", playerId);
        }
    }

    @Test
    void unknownBirthDateRemainsMinorAndProfilePrivate() {
        UUID playerId = auth.register(new AuthService.RegisterRequest(
                "unknown-age-" + UUID.randomUUID() + "@example.test", "correct-horse-battery-42",
                "Joueur Sans Date", "PLAYER", "Banfora"), "127.0.0.1").user().id();
        try {
            var profile = profiles.updateOwnProfile(playerId, new PlayerProfileService.UpdateProfile(
                    null, "CENTER", null, null, null, null, false, null));
            assertTrue(profile.visibilityBlockers().contains("GUARDIAN_CONSENT_REQUIRED"));
            assertTrue(jdbc.queryForObject("SELECT is_minor FROM player_profiles WHERE account_id=?",
                    Boolean.class, playerId));
            assertFalse(jdbc.queryForObject("SELECT discoverable FROM player_profiles WHERE account_id=?",
                    Boolean.class, playerId));
        } finally {
            jdbc.update("DELETE FROM accounts WHERE id=?", playerId);
        }
    }

    @Test
    void rejectedProfileIsReadableButReadOnly() {
        UUID playerId = auth.register(new AuthService.RegisterRequest(
                "rejected-" + UUID.randomUUID() + "@example.test", "correct-horse-battery-42",
                "Joueur Rejeté", "PLAYER", "Ouagadougou"), "127.0.0.1").user().id();
        try {
            profiles.getOwnProfile(playerId);
            jdbc.update("UPDATE player_profiles SET moderation_status='REJECTED', rejection_reason='Pièce à revoir' WHERE account_id=?",
                    playerId);

            var rejected = profiles.getOwnProfile(playerId);
            assertEquals("REJECTED", rejected.moderationStatus());
            assertEquals("Pièce à revoir", rejected.rejectionReason());
            assertTrue(rejected.reviewRequestAllowed());
            assertFalse(rejected.contactVisible());
            assertThrows(PlayerProfileService.ProfileFailure.class, () -> profiles.updateOwnProfile(playerId,
                    new PlayerProfileService.UpdateProfile(null, "CENTER", "DEBUTANT", null,
                            "Bobo", null, true, List.of())));
        } finally {
            jdbc.update("DELETE FROM accounts WHERE id=?", playerId);
        }
    }
}
