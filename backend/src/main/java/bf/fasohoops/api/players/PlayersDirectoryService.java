package bf.fasohoops.api.players;

import bf.fasohoops.api.auth.AuthService;
import bf.fasohoops.api.common.pagination.BoundedPageRequest;
import bf.fasohoops.api.common.pagination.PageResponse;
import bf.fasohoops.api.privacy.MinorPrivacyPolicy;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Date;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Annuaire et fiches publiques/recruteurs avec application stricte des règles de confidentialité mineurs.
 */
@Service
public class PlayersDirectoryService {

    private final JdbcTemplate jdbc;
    private final MinorPrivacyPolicy privacyPolicy;

    public PlayersDirectoryService(JdbcTemplate jdbc, MinorPrivacyPolicy privacyPolicy) {
        this.jdbc = jdbc;
        this.privacyPolicy = privacyPolicy;
    }

    public PageResponse<PlayerDirectorySummary> searchPlayers(
            ViewerPrincipal viewer,
            String q,
            String position,
            String level,
            String city,
            Integer page,
            Integer size) {
        Pageable pageable = BoundedPageRequest.of(
                page, size, null,
                Map.of("createdAt", "a.created_at", "fullName", "a.full_name"),
                "a.created_at");

        boolean canViewConsentedMinors = canViewerSeeConsentedMinors(viewer);

        StringBuilder sql = new StringBuilder("""
                SELECT a.id,
                       a.full_name,
                       a.city,
                       p.position,
                       p.level,
                       p.height_cm,
                       p.febba_licensed,
                       p.is_minor,
                       u.birth_date,
                       u.avatar_url,
                       EXISTS(SELECT 1 FROM guardian_consents gc
                               WHERE gc.player_account_id = a.id
                                 AND gc.status = 'GRANTED'
                                 AND gc.revoked_at IS NULL) AS has_active_consent
                  FROM accounts a
                  JOIN player_profiles p ON p.account_id = a.id
                  LEFT JOIN user_profiles u ON u.account_id = a.id
                 WHERE a.role = 'PLAYER'
                   AND a.email_verified = TRUE
                   AND p.visibility_requested = TRUE
                   AND p.moderation_status IN ('PUBLISHED', 'REINSTATED')
                """);

        List<Object> params = new ArrayList<>();
        if (!canViewConsentedMinors) {
            sql.append(" AND p.is_minor = FALSE ");
        } else {
            sql.append("""
                    AND (p.is_minor = FALSE
                         OR EXISTS(SELECT 1 FROM guardian_consents gc2
                                    WHERE gc2.player_account_id = a.id
                                      AND gc2.status = 'GRANTED'
                                      AND gc2.revoked_at IS NULL))
                    """);
        }

        if (position != null && !position.isBlank()) {
            sql.append(" AND p.position = ? ");
            params.add(position.trim());
        }
        if (level != null && !level.isBlank()) {
            sql.append(" AND p.level = ? ");
            params.add(level.trim());
        }
        if (city != null && !city.isBlank()) {
            sql.append(" AND LOWER(a.city) LIKE LOWER(?) ");
            params.add("%" + city.trim() + "%");
        }
        if (q != null && !q.isBlank()) {
            sql.append(" AND (LOWER(a.full_name) LIKE LOWER(?) OR LOWER(a.city) LIKE LOWER(?)) ");
            String like = "%" + q.trim() + "%";
            params.add(like);
            params.add(like);
        }
        sql.append(" ORDER BY a.created_at DESC ");

        MinorPrivacyPolicy.ViewerContext viewerContext = toViewerContext(viewer, false);
        LocalDate today = LocalDate.now(ZoneOffset.UTC);

        List<PlayerDirectorySummary> allMatches = jdbc.query(sql.toString(), (rs, rowNum) -> {
            UUID playerId = UUID.fromString(rs.getString("id"));
            Date birthSql = rs.getDate("birth_date");
            LocalDate birthDate = birthSql == null ? null : birthSql.toLocalDate();
            boolean isMinor = rs.getBoolean("is_minor") || privacyPolicy.isMinor(birthDate, today);
            boolean hasConsent = rs.getBoolean("has_active_consent");
            if (isMinor && (!canViewConsentedMinors || !hasConsent)) {
                return null;
            }
            String displayName = privacyPolicy.visibleDisplayName(
                    rs.getString("full_name"), playerId, viewerContext, isMinor);
            boolean contactAllowed = canContact(viewer, playerId, isMinor, hasConsent);
            return new PlayerDirectorySummary(
                    playerId.toString(),
                    displayName,
                    displayName,
                    rs.getString("position"),
                    rs.getString("level"),
                    (Integer) rs.getObject("height_cm"),
                    rs.getString("city"),
                    null,
                    rs.getBoolean("febba_licensed"),
                    contactAllowed,
                    rs.getString("avatar_url"),
                    null,
                    null,
                    null
            );
        }, params.toArray()).stream().filter(java.util.Objects::nonNull).toList();

        int start = (int) Math.min(pageable.getOffset(), allMatches.size());
        int end = Math.min(start + pageable.getPageSize(), allMatches.size());
        Page<PlayerDirectorySummary> pageResult = new PageImpl<>(
                allMatches.subList(start, end), pageable, allMatches.size());
        return PageResponse.of(pageResult);
    }

    @Transactional
    public PlayerDirectoryDetail getPlayerById(UUID playerId, ViewerPrincipal viewer, String clientIp) {
        var rows = jdbc.query("""
                SELECT a.id,
                       a.full_name,
                       a.city,
                       a.email_verified,
                       p.position,
                       p.level,
                       p.height_cm,
                       p.weight_kg,
                       p.febba_licensed,
                       p.is_minor,
                       p.visibility_requested,
                       p.moderation_status,
                       p.nationality,
                       p.video_url,
                       u.bio,
                       u.birth_date,
                       u.avatar_url,
                       EXISTS(SELECT 1 FROM guardian_consents gc
                               WHERE gc.player_account_id = a.id
                                 AND gc.status = 'GRANTED'
                                 AND gc.revoked_at IS NULL) AS has_active_consent
                  FROM accounts a
                  JOIN player_profiles p ON p.account_id = a.id
                  LEFT JOIN user_profiles u ON u.account_id = a.id
                 WHERE a.id = ? AND a.role = 'PLAYER'
                """, (rs, rowNum) -> new PlayerRaw(
                UUID.fromString(rs.getString("id")),
                rs.getString("full_name"),
                rs.getString("city"),
                rs.getBoolean("email_verified"),
                rs.getString("position"),
                rs.getString("level"),
                (Integer) rs.getObject("height_cm"),
                (Integer) rs.getObject("weight_kg"),
                rs.getBoolean("febba_licensed"),
                rs.getBoolean("is_minor"),
                rs.getBoolean("visibility_requested"),
                rs.getString("moderation_status"),
                rs.getString("nationality"),
                rs.getString("video_url"),
                rs.getString("bio"),
                rs.getDate("birth_date"),
                rs.getString("avatar_url"),
                rs.getBoolean("has_active_consent")
        ), playerId);

        if (rows.isEmpty()) {
            throw new AuthService.AuthFailure(404, "PLAYER_NOT_FOUND", "Profil joueur introuvable.");
        }
        PlayerRaw raw = rows.get(0);
        LocalDate birthDate = raw.birthDate() == null ? null : raw.birthDate().toLocalDate();
        boolean isMinor = raw.isMinor() || privacyPolicy.isMinor(birthDate, LocalDate.now(ZoneOffset.UTC));
        boolean discoverable = raw.emailVerified()
                && raw.visibilityRequested()
                && ("PUBLISHED".equals(raw.moderationStatus()) || "REINSTATED".equals(raw.moderationStatus()));

        boolean isLinkedGuardian = false;
        if (viewer != null && viewer.accountId() != null && viewer.role() == AuthService.UserRole.GUARDIAN) {
            Integer linkCount = jdbc.queryForObject(
                    "SELECT COUNT(*) FROM guardian_links WHERE player_account_id = ? AND guardian_account_id = ? AND status = 'ACTIVE'",
                    Integer.class, playerId, viewer.accountId());
            isLinkedGuardian = linkCount != null && linkCount > 0;
        }

        MinorPrivacyPolicy.ViewerContext viewerCtx = toViewerContext(viewer, isLinkedGuardian);
        MinorPrivacyPolicy.PlayerPrivacyState state = new MinorPrivacyPolicy.PlayerPrivacyState(
                playerId, isMinor, discoverable, raw.hasActiveConsent());

        if (!privacyPolicy.canViewProfile(viewerCtx, state)) {
            throw new AuthService.AuthFailure(403, "PLAYER_PROFILE_RESTRICTED",
                    "Ce profil est privé ou réservé aux recruteurs homologués.");
        }

        if (isMinor && viewer != null && viewer.accountId() != null && !viewer.accountId().equals(playerId)) {
            String safeIp = clientIp == null ? null : (clientIp.length() > 45 ? clientIp.substring(0, 45) : clientIp);
            jdbc.update(
                    "INSERT INTO minor_access_logs(id, player_account_id, viewer_account_id, viewer_role, action, client_ip) VALUES (?,?,?,?,?,?)",
                    UUID.randomUUID(), playerId, viewer.accountId(), viewer.role().name(), "VIEW_PLAYER_DETAIL", safeIp);
        }

        List<String> goals = jdbc.query(
                "SELECT goal FROM player_profile_goals WHERE account_id = ? ORDER BY position",
                (goalRs, n) -> goalRs.getString("goal"), playerId);

        List<AchievementSummary> achievements = jdbc.query("""
                SELECT id, title, season, category, highlight_stat, description
                  FROM user_achievements
                 WHERE account_id = ?
                 ORDER BY created_at DESC
                 LIMIT 20
                """, (ar, n) -> new AchievementSummary(
                ar.getString("id"),
                ar.getString("title"),
                ar.getString("season"),
                ar.getString("category"),
                ar.getString("highlight_stat"),
                ar.getString("description")
        ), playerId);

        List<PortfolioSummary> portfolio = jdbc.query("""
                SELECT id, media_kind, media_url, title, category, description
                  FROM user_portfolio_items
                 WHERE account_id = ?
                 ORDER BY created_at DESC
                 LIMIT 24
                """, (pr, n) -> new PortfolioSummary(
                pr.getString("id"),
                pr.getString("media_kind"),
                pr.getString("media_url"),
                pr.getString("title"),
                pr.getString("category"),
                pr.getString("description")
        ), playerId);

        String displayName = privacyPolicy.visibleDisplayName(raw.fullName(), playerId, viewerCtx, isMinor);
        boolean contactVisible = canContact(viewer, playerId, isMinor, raw.hasActiveConsent());

        return new PlayerDirectoryDetail(
                playerId.toString(),
                displayName,
                displayName,
                raw.position(),
                raw.level(),
                raw.heightCm(),
                raw.weightKg(),
                raw.city(),
                null,
                raw.febbaLicensed(),
                contactVisible,
                raw.avatarUrl(),
                raw.nationality() != null ? raw.nationality() : "Burkinabè",
                raw.bio(),
                raw.videoUrl(),
                goals,
                null,
                null,
                null,
                achievements,
                portfolio
        );
    }

    private boolean canViewerSeeConsentedMinors(ViewerPrincipal viewer) {
        if (viewer == null || viewer.accountId() == null) {
            return false;
        }
        if (viewer.role() == AuthService.UserRole.ADMIN) {
            return true;
        }
        return (viewer.role() == AuthService.UserRole.CLUB || viewer.role() == AuthService.UserRole.COACH)
                && viewer.validationStatus() == AuthService.ValidationStatus.APPROVED;
    }

    private boolean canContact(ViewerPrincipal viewer, UUID playerId, boolean isMinor, boolean hasConsent) {
        if (viewer == null || viewer.accountId() == null) {
            return false;
        }
        if (viewer.accountId().equals(playerId)) {
            return true;
        }
        if (viewer.role() == AuthService.UserRole.ADMIN) {
            return true;
        }
        if (isMinor && !hasConsent) {
            return false;
        }
        return (viewer.role() == AuthService.UserRole.CLUB || viewer.role() == AuthService.UserRole.COACH)
                && viewer.validationStatus() == AuthService.ValidationStatus.APPROVED;
    }

    private static MinorPrivacyPolicy.ViewerContext toViewerContext(ViewerPrincipal viewer, boolean isLinkedGuardian) {
        if (viewer == null) {
            return null;
        }
        return new MinorPrivacyPolicy.ViewerContext(
                viewer.accountId(), viewer.role(), viewer.validationStatus(), isLinkedGuardian);
    }

    public record ViewerPrincipal(UUID accountId, AuthService.UserRole role, AuthService.ValidationStatus validationStatus) {}

    public record PlayerDirectorySummary(
            String id,
            String displayName,
            String fullName,
            String position,
            String level,
            Integer heightCm,
            String city,
            String clubName,
            boolean febbaLicensed,
            boolean contactVisible,
            String avatarUrl,
            Double pts,
            Double reb,
            Double ast
    ) {}

    public record AchievementSummary(
            String id,
            String title,
            String season,
            String category,
            String highlightStat,
            String description
    ) {}

    public record PortfolioSummary(
            String id,
            String mediaKind,
            String mediaUrl,
            String title,
            String category,
            String description
    ) {}

    public record PlayerDirectoryDetail(
            String id,
            String displayName,
            String fullName,
            String position,
            String level,
            Integer heightCm,
            Integer weightKg,
            String city,
            String clubName,
            boolean febbaLicensed,
            boolean contactVisible,
            String avatarUrl,
            String nationality,
            String bio,
            String videoUrl,
            List<String> goals,
            Double pts,
            Double reb,
            Double ast,
            List<AchievementSummary> achievements,
            List<PortfolioSummary> portfolio
    ) {}

    private record PlayerRaw(
            UUID id,
            String fullName,
            String city,
            boolean emailVerified,
            String position,
            String level,
            Integer heightCm,
            Integer weightKg,
            boolean febbaLicensed,
            boolean isMinor,
            boolean visibilityRequested,
            String moderationStatus,
            String nationality,
            String videoUrl,
            String bio,
            Date birthDate,
            String avatarUrl,
            boolean hasActiveConsent
    ) {}
}
