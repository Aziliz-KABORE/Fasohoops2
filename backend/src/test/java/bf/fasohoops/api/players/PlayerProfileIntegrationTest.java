package bf.fasohoops.api.players;

import bf.fasohoops.api.AbstractIntegrationTest;
import bf.fasohoops.api.auth.AuthService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;

import java.time.LocalDate;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class PlayerProfileIntegrationTest extends AbstractIntegrationTest {
    @Autowired AuthService auth;
    @Autowired PlayerProfileService profiles;
    @Autowired JdbcTemplate jdbc;

    @Test
    void playerCanCreateAndUpdateTheirProfileWithoutSelfApprovingFebbaLicense() {
        UUID playerId = auth.register(new AuthService.RegisterRequest(
                "profile-" + UUID.randomUUID() + "@example.test", "correct-horse-battery-42",
                "Joueur Profil", "PLAYER", "Banfora"), "127.0.0.1").user().id();
        try {
            jdbc.update("INSERT INTO player_profiles(account_id, febba_licensed, license_number) VALUES (?, TRUE, 'FEBBA-TEST')", playerId);
            var updated = profiles.updateOwnProfile(playerId, new PlayerProfileService.UpdatePlayerProfile(
                    "Bobo-Dioulasso", LocalDate.of(2004, 4, 12), "Meneur", "POINT_GUARD", 181, 74,
                    "INTERMEDIAIRE", "U20", "Burkinabè"));
            assertEquals("Bobo-Dioulasso", updated.city());
            assertEquals(LocalDate.of(2004, 4, 12), updated.birthDate());
            assertEquals("POINT_GUARD", updated.position());
            assertEquals(181, updated.heightCm());
            assertTrue(updated.febbaLicensed());
            assertEquals("FEBBA-TEST", updated.licenseNumber());
            assertFalse(jdbc.queryForObject("SELECT is_minor FROM player_profiles WHERE account_id=?", Boolean.class, playerId));
            assertFalse(jdbc.queryForObject("SELECT discoverable FROM player_profiles WHERE account_id=?", Boolean.class, playerId));
            var readBack = profiles.getOwnProfile(playerId);
            assertEquals("Joueur Profil", readBack.fullName());
            assertEquals(updated.birthDate(), readBack.birthDate());
            assertEquals(updated.nationality(), readBack.nationality());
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
            profiles.updateOwnProfile(playerId, new PlayerProfileService.UpdatePlayerProfile(
                    "Banfora", null, null, "CENTER", null, null, null, null, null));
            assertTrue(jdbc.queryForObject("SELECT is_minor FROM player_profiles WHERE account_id=?", Boolean.class, playerId));
            assertFalse(jdbc.queryForObject("SELECT discoverable FROM player_profiles WHERE account_id=?", Boolean.class, playerId));
        } finally {
            jdbc.update("DELETE FROM accounts WHERE id=?", playerId);
        }
    }
}
