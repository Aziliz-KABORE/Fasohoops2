package bf.fasohoops.api.players;

import bf.fasohoops.api.auth.AuthService;
import bf.fasohoops.api.privacy.MinorPrivacyPolicy;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.UUID;

@Service
public class PlayerProfileService {
    private final JdbcTemplate jdbc;
    private final MinorPrivacyPolicy privacyPolicy;

    public PlayerProfileService(JdbcTemplate jdbc, MinorPrivacyPolicy privacyPolicy) {
        this.jdbc = jdbc;
        this.privacyPolicy = privacyPolicy;
    }

    @Transactional(readOnly = true)
    public PlayerProfile getOwnProfile(UUID playerId) {
        var profiles = jdbc.query(
                "SELECT a.full_name, a.city, u.birth_date, u.bio, p.position, p.height_cm, p.weight_kg, "
                        + "p.level, p.age_category, p.febba_licensed, p.license_number, p.nationality "
                        + "FROM accounts a LEFT JOIN user_profiles u ON u.account_id=a.id "
                        + "LEFT JOIN player_profiles p ON p.account_id=a.id "
                        + "WHERE a.id=? AND a.role='PLAYER'",
                (rs, rowNum) -> new PlayerProfile(
                        playerId, rs.getString("full_name"), rs.getString("city"),
                        rs.getObject("birth_date", LocalDate.class), rs.getString("bio"),
                        rs.getString("position"), rs.getObject("height_cm", Integer.class),
                        rs.getObject("weight_kg", Integer.class), rs.getString("level"),
                        rs.getString("age_category"), rs.getBoolean("febba_licensed"),
                        rs.getString("license_number"), rs.getString("nationality")),
                playerId);
        if (profiles.isEmpty()) {
            throw playerNotFound();
        }
        return profiles.get(0);
    }

    @Transactional
    public PlayerProfile updateOwnProfile(UUID playerId, UpdatePlayerProfile request) {
        Integer playerCount = jdbc.queryForObject(
                "SELECT COUNT(*) FROM accounts WHERE id=? AND role='PLAYER'", Integer.class, playerId);
        if (playerCount == null || playerCount == 0) {
            throw playerNotFound();
        }

        LocalDate birthDate = request.birthDate();
        boolean isMinor = privacyPolicy.isMinor(birthDate, LocalDate.now(ZoneOffset.UTC));
        boolean hasActiveConsent = hasActiveConsent(playerId);
        jdbc.update("UPDATE accounts SET city=? WHERE id=?", request.city().trim(), playerId);
        jdbc.update(
                "INSERT INTO user_profiles(account_id, birth_date, bio) VALUES (?,?,?) "
                        + "ON CONFLICT (account_id) DO UPDATE SET birth_date=EXCLUDED.birth_date, "
                        + "bio=EXCLUDED.bio, updated_at=NOW()",
                playerId, birthDate, trimToNull(request.bio()));
        jdbc.update(
                "INSERT INTO player_profiles(account_id, position, height_cm, weight_kg, level, age_category, "
                        + "is_minor, discoverable, nationality) VALUES (?,?,?,?,?,?,?,?,?) "
                        + "ON CONFLICT (account_id) DO UPDATE SET position=EXCLUDED.position, "
                        + "height_cm=EXCLUDED.height_cm, weight_kg=EXCLUDED.weight_kg, level=EXCLUDED.level, "
                        + "age_category=EXCLUDED.age_category, is_minor=EXCLUDED.is_minor, "
                        + "discoverable=CASE WHEN EXCLUDED.is_minor AND NOT ? THEN FALSE "
                        + "ELSE player_profiles.discoverable END, nationality=EXCLUDED.nationality, updated_at=NOW()",
                playerId, request.position(), request.heightCm(), request.weightKg(), request.level(),
                request.ageCategory(), isMinor, false, trimToNull(request.nationality()), isMinor && hasActiveConsent);
        return getOwnProfile(playerId);
    }

    private boolean hasActiveConsent(UUID playerId) {
        Integer count = jdbc.queryForObject(
                "SELECT COUNT(*) FROM guardian_consents WHERE player_account_id=? AND status='GRANTED'",
                Integer.class, playerId);
        return count != null && count > 0;
    }

    private static String trimToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private static AuthService.AuthFailure playerNotFound() {
        return new AuthService.AuthFailure(404, "PLAYER_NOT_FOUND", "Profil joueur introuvable.");
    }

    public record UpdatePlayerProfile(String city, LocalDate birthDate, String bio, String position,
                                      Integer heightCm, Integer weightKg, String level,
                                      String ageCategory, String nationality) {}

    public record PlayerProfile(UUID id, String fullName, String city, LocalDate birthDate, String bio,
                                String position, Integer heightCm, Integer weightKg, String level,
                                String ageCategory, boolean febbaLicensed, String licenseNumber,
                                String nationality) {}
}
