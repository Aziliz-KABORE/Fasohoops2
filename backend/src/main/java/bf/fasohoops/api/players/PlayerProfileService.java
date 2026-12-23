package bf.fasohoops.api.players;

import bf.fasohoops.api.privacy.MinorPrivacyPolicy;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class PlayerProfileService {
    private final JdbcTemplate jdbc;
    private final MinorPrivacyPolicy privacyPolicy;

    public PlayerProfileService(JdbcTemplate jdbc, MinorPrivacyPolicy privacyPolicy) {
        this.jdbc = jdbc;
        this.privacyPolicy = privacyPolicy;
    }

    @Transactional
    public ProfileView getOwnProfile(UUID accountId) {
        ensureProfile(accountId);
        return read(accountId);
    }

    @Transactional
    public ProfileView updateOwnProfile(UUID accountId, UpdateProfile request) {
        ensureProfile(accountId);

        int updated = jdbc.update("""
                UPDATE player_profiles
                   SET position = ?, level = ?, height_cm = ?, visibility_requested = ?, updated_at = NOW()
                 WHERE account_id = ? AND moderation_status NOT IN
                       ('HIDDEN','APPEAL_REQUESTED','UNDER_REVIEW','REJECTED','REJECTION_CONFIRMED')
                """, request.position(), request.level(), request.heightCm(), request.visibilityRequested(), accountId);
        if (updated == 0) {
            throw new ProfileFailure(409, "PLAYER_PROFILE_READ_ONLY",
                    "Un profil masqué, refusé ou en appel est consultable mais ne peut plus être modifié.");
        }

        if (request.city() != null && !request.city().isBlank()) {
            jdbc.update("UPDATE accounts SET city = ? WHERE id = ?", request.city().trim(), accountId);
        }

        var birthDates = jdbc.query(
                "SELECT birth_date FROM user_profiles WHERE account_id = ?",
                (rs, rowNum) -> rs.getDate("birth_date") == null ? null : rs.getDate("birth_date").toLocalDate(),
                accountId);
        LocalDate existingBirthDate = birthDates.isEmpty() ? null : birthDates.get(0);
        LocalDate birthDate = request.birthDate() != null ? request.birthDate() : existingBirthDate;
        boolean isMinor = privacyPolicy.isMinor(birthDate, LocalDate.now(ZoneOffset.UTC));

        jdbc.update("""
                INSERT INTO user_profiles(account_id, birth_date, bio) VALUES (?,?,?)
                ON CONFLICT (account_id) DO UPDATE
                   SET birth_date = EXCLUDED.birth_date, bio = EXCLUDED.bio, updated_at = NOW()
                """, accountId, birthDate, trimToNull(request.bio()));
        jdbc.update("UPDATE player_profiles SET is_minor = ?, updated_at = NOW() WHERE account_id = ?",
                isMinor, accountId);

        jdbc.update("DELETE FROM player_profile_goals WHERE account_id = ?", accountId);
        if (request.goals() != null) {
            for (int index = 0; index < request.goals().size(); index++) {
                jdbc.update("INSERT INTO player_profile_goals(account_id, position, goal) VALUES (?, ?, ?)",
                        accountId, index, request.goals().get(index).trim());
            }
        }
        return read(accountId);
    }

    private void ensureProfile(UUID accountId) {
        int inserted = jdbc.update("""
                INSERT INTO player_profiles(account_id)
                SELECT id FROM accounts WHERE id = ? AND role = 'PLAYER'
                ON CONFLICT (account_id) DO NOTHING
                """, accountId);
        if (inserted == 0 && !profileExists(accountId)) {
            throw new ProfileFailure(403, "PLAYER_ROLE_REQUIRED",
                    "Cette ressource est réservée au propriétaire d'un compte joueur.");
        }
    }

    private boolean profileExists(UUID accountId) {
        Boolean exists = jdbc.queryForObject(
                "SELECT EXISTS(SELECT 1 FROM player_profiles WHERE account_id = ?)", Boolean.class, accountId);
        return Boolean.TRUE.equals(exists);
    }

    private ProfileView read(UUID accountId) {
        return jdbc.queryForObject("""
                SELECT p.account_id, a.full_name, a.email_verified, a.validation_status, a.city,
                       p.moderation_status, p.rejection_reason, p.visibility_requested,
                       p.position, p.level, p.height_cm, u.bio, u.birth_date,
                       EXISTS(SELECT 1 FROM guardian_consents gc
                               WHERE gc.player_account_id = p.account_id
                                 AND gc.status = 'GRANTED' AND gc.revoked_at IS NULL) AS has_active_consent
                  FROM player_profiles p
                  JOIN accounts a ON a.id = p.account_id
                  LEFT JOIN user_profiles u ON u.account_id = p.account_id
                 WHERE p.account_id = ?
                """, (rs, row) -> {
            List<String> goals = jdbc.query(
                    "SELECT goal FROM player_profile_goals WHERE account_id = ? ORDER BY position",
                    (goalRs, n) -> goalRs.getString("goal"), accountId);
            String moderationStatus = rs.getString("moderation_status");
            boolean emailVerified = rs.getBoolean("email_verified");
            boolean hasActiveConsent = rs.getBoolean("has_active_consent");
            java.sql.Date birthSql = rs.getDate("birth_date");
            LocalDate birthDate = birthSql == null ? null : birthSql.toLocalDate();
            boolean isMinor = privacyPolicy.isMinor(birthDate, LocalDate.now(ZoneOffset.UTC));

            List<String> blockers = new ArrayList<>();
            if (!emailVerified) {
                blockers.add("EMAIL_VERIFICATION_REQUIRED");
            }
            if (isMinor && !hasActiveConsent) {
                blockers.add("GUARDIAN_CONSENT_REQUIRED");
            }
            // Les catégories d'âge et la date de référence saisonnière restent à valider par la FEBBA :
            // l'éligibilité de visibilité ne peut donc pas encore être établie côté serveur.
            blockers.add("VISIBILITY_ELIGIBILITY_NOT_ESTABLISHED");

            // VISIBLE exige PUBLISHED/REINSTATED + éligibilité + consentement + opt-in explicite.
            String visibilityStatus = "NOT_VISIBLE";
            boolean contactVisible = false;
            boolean reviewRequestAllowed = "HIDDEN".equals(moderationStatus) || "REJECTED".equals(moderationStatus);

            return new ProfileView("owner", rs.getString("account_id"), rs.getString("full_name"),
                    visibilityStatus, rs.getString("validation_status"), moderationStatus, blockers,
                    emailVerified, rs.getString("rejection_reason"), reviewRequestAllowed,
                    contactVisible, rs.getBoolean("visibility_requested"),
                    rs.getString("position"), rs.getString("level"), (Integer) rs.getObject("height_cm"),
                    rs.getString("city"), rs.getString("bio"), goals);
        }, accountId);
    }

    private static String trimToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    public record UpdateProfile(LocalDate birthDate, String position, String level, Integer heightCm,
                                String city, String bio, boolean visibilityRequested, List<String> goals) {}

    public record ProfileView(String viewType, String id, String displayName, String visibilityStatus,
                              String accountValidationStatus, String moderationStatus,
                              List<String> visibilityBlockers, boolean emailVerified,
                              String rejectionReason, boolean reviewRequestAllowed,
                              boolean contactVisible, boolean visibilityRequested,
                              String position, String level, Integer heightCm,
                              String city, String bio, List<String> goals) {}

    public static class ProfileFailure extends RuntimeException {
        private final int status;
        private final String code;

        public ProfileFailure(int status, String code, String message) {
            super(message);
            this.status = status;
            this.code = code;
        }

        public int status() { return status; }
        public String code() { return code; }
    }
}
