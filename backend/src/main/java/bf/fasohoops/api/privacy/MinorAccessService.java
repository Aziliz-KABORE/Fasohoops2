package bf.fasohoops.api.privacy;

import bf.fasohoops.api.auth.AuthService;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Date;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.UUID;

@Service
public class MinorAccessService {

    private final JdbcTemplate jdbc;
    private final MinorPrivacyPolicy policy;

    public MinorAccessService(JdbcTemplate jdbc, MinorPrivacyPolicy policy) {
        this.jdbc = jdbc;
        this.policy = policy;
    }

    @Transactional
    public MinorSafeProfileView viewProfile(UUID playerId,
                                            UUID viewerId,
                                            AuthService.UserRole viewerRole,
                                            AuthService.ValidationStatus viewerStatus,
                                            String clientIp) {
        var rows = jdbc.query(
                "SELECT a.full_name, a.city, p.position, p.level, COALESCE(p.is_minor, TRUE) AS is_minor, "
                        + "COALESCE(p.discoverable, FALSE) AS discoverable, u.birth_date "
                        + "FROM accounts a "
                        + "LEFT JOIN player_profiles p ON p.account_id = a.id "
                        + "LEFT JOIN user_profiles u ON u.account_id = a.id "
                        + "WHERE a.id=? AND a.role='PLAYER'",
                (rs, n) -> new Object[]{
                        rs.getString("full_name"),
                        rs.getString("city"),
                        rs.getString("position"),
                        rs.getString("level"),
                        rs.getBoolean("is_minor"),
                        rs.getBoolean("discoverable"),
                        rs.getDate("birth_date")
                }, playerId);
        if (rows.isEmpty()) {
            throw new AuthService.AuthFailure(404, "PLAYER_NOT_FOUND", "Profil joueur introuvable.");
        }

        Object[] row = rows.get(0);
        Date birthSql = (Date) row[6];
        LocalDate birthDate = birthSql == null ? null : birthSql.toLocalDate();
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        boolean isMinor = (Boolean) row[4] || policy.isMinor(birthDate, today);
        boolean discoverable = (Boolean) row[5];

        Integer activeConsents = jdbc.queryForObject(
                "SELECT COUNT(*) FROM guardian_consents WHERE player_account_id=? AND status='GRANTED'",
                Integer.class, playerId);
        boolean hasActiveConsent = activeConsents != null && activeConsents > 0;

        Integer guardianLinks = jdbc.queryForObject(
                "SELECT COUNT(*) FROM guardian_links WHERE player_account_id=? AND guardian_account_id=? AND status='ACTIVE'",
                Integer.class, playerId, viewerId);
        boolean isLinkedGuardian = guardianLinks != null && guardianLinks > 0;

        var viewerCtx = new MinorPrivacyPolicy.ViewerContext(viewerId, viewerRole, viewerStatus, isLinkedGuardian);
        var playerState = new MinorPrivacyPolicy.PlayerPrivacyState(playerId, isMinor, discoverable, hasActiveConsent);

        if (!policy.canViewProfile(viewerCtx, playerState)) {
            throw new AuthService.AuthFailure(403, "MINOR_PROFILE_RESTRICTED",
                    "Ce profil est privé ou nécessite un consentement parental et un compte validé.");
        }

        boolean contactVisible = policy.isContactVisible(viewerCtx, playerState);
        if (isMinor && !viewerId.equals(playerId)) {
            String safeIp = clientIp == null ? null : (clientIp.length() > 45 ? clientIp.substring(0, 45) : clientIp);
            jdbc.update(
                    "INSERT INTO minor_access_logs(id, player_account_id, viewer_account_id, viewer_role, action, client_ip) VALUES (?,?,?,?,?,?)",
                    UUID.randomUUID(), playerId, viewerId, viewerRole.name(), "VIEW_PROFILE", safeIp);
        }

        return new MinorSafeProfileView(
                playerId,
                (String) row[0],
                (String) row[1],
                (String) row[2],
                (String) row[3],
                policy.ageBand(birthDate, today),
                isMinor,
                discoverable,
                contactVisible);
    }

    public record MinorSafeProfileView(
            UUID playerId,
            String fullName,
            String city,
            String position,
            String level,
            String ageBand,
            boolean isMinor,
            boolean discoverable,
            boolean contactVisible) {}
}
