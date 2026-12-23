package bf.fasohoops.api.players;

import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class PlayerProfileServiceTest {
    private final JdbcTemplate jdbc = new RejectedProfileJdbcTemplate();
    private final PlayerProfileService service = new PlayerProfileService(jdbc, null);

    @Test
    void rejectedProfileCannotBeChanged() {
        UUID playerId = UUID.randomUUID();
        var failure = assertThrows(PlayerProfileService.ProfileFailure.class,
                () -> service.updateOwnProfile(playerId, new PlayerProfileService.UpdateProfile(
                        null, "CENTER", "DEBUTANT", null, "Bobo", null, true, List.of())));

        assertEquals(409, failure.status());
        assertEquals("PLAYER_PROFILE_READ_ONLY", failure.code());
    }

    private static final class RejectedProfileJdbcTemplate extends JdbcTemplate {
        @Override
        public int update(String sql, Object... args) {
            return 0;
        }

        @Override
        public <T> T queryForObject(String sql, Class<T> requiredType, Object... args) {
            return requiredType.cast(Boolean.TRUE);
        }

        @Override
        public <T> T queryForObject(String sql, RowMapper<T> rowMapper, Object... args) {
            throw new AssertionError("Profile query must not run for a rejected update");
        }
    }
}
