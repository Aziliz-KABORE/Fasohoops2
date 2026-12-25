package bf.fasohoops.api.admin;

import bf.fasohoops.api.auth.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin/validations")
@PreAuthorize("hasRole('ADMIN') and hasAuthority('MFA_AUTHENTICATED')")
@SecurityRequirement(name = "bearerAuth")
public class AdminValidationController {

    private final JdbcTemplate jdbc;

    public AdminValidationController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @GetMapping("/analytics")
    @Operation(summary = "Indicateurs temps réel d'utilisateurs et d'adoption pour le propriétaire/admin FEBBA")
    public OwnerAnalyticsDto getOwnerAnalytics() {
        long totalAccounts = queryLong("SELECT COUNT(*) FROM accounts");
        long newUsers24h = queryLong("SELECT COUNT(*) FROM accounts WHERE created_at >= NOW() - INTERVAL '24 hours'");
        long newUsers7d = queryLong("SELECT COUNT(*) FROM accounts WHERE created_at >= NOW() - INTERVAL '7 days'");
        long newUsers30d = queryLong("SELECT COUNT(*) FROM accounts WHERE created_at >= NOW() - INTERVAL '30 days'");
        long emailVerifiedCount = queryLong("SELECT COUNT(*) FROM accounts WHERE email_verified = TRUE");
        long mfaEnabledCount = queryLong("SELECT COUNT(*) FROM accounts WHERE mfa_enabled = TRUE");

        Map<String, Long> byRole = new LinkedHashMap<>();
        jdbc.query("SELECT role, COUNT(*) AS cnt FROM accounts GROUP BY role ORDER BY role ASC", rs -> {
            byRole.put(rs.getString("role"), rs.getLong("cnt"));
        });

        Map<String, Long> byStatus = new LinkedHashMap<>();
        jdbc.query("SELECT validation_status, COUNT(*) AS cnt FROM accounts GROUP BY validation_status ORDER BY validation_status ASC", rs -> {
            byStatus.put(rs.getString("validation_status"), rs.getLong("cnt"));
        });

        long totalOffers = queryLong("SELECT COUNT(*) FROM club_offers");
        long totalApplications = queryLong("SELECT COUNT(*) FROM offer_applications");
        long totalEvents = queryLong("SELECT COUNT(*) FROM events");
        long totalEventRegistrations = queryLong("SELECT COUNT(*) FROM event_registrations");
        long totalMessages = queryLong("SELECT COUNT(*) FROM messages");
        long activeConsents = queryLong("SELECT COUNT(*) FROM guardian_consents WHERE status = 'GRANTED' AND revoked_at IS NULL");

        return new OwnerAnalyticsDto(
                totalAccounts,
                newUsers24h,
                newUsers7d,
                newUsers30d,
                emailVerifiedCount,
                mfaEnabledCount,
                byRole,
                byStatus,
                totalOffers,
                totalApplications,
                totalEvents,
                totalEventRegistrations,
                totalMessages,
                activeConsents,
                Instant.now()
        );
    }

    private long queryLong(String sql) {
        Long value = jdbc.queryForObject(sql, Long.class);
        return value == null ? 0L : value;
    }

    @GetMapping
    @Operation(summary = "Lister les dossiers Clubs, Entraîneurs et Agents à valider par la FEBBA")
    public List<ValidationItem> listValidations(@RequestParam(required = false) String status) {
        StringBuilder sql = new StringBuilder("""
                SELECT a.id,
                       COALESCE(NULLIF(TRIM(cp.club_name), ''), a.full_name) AS entity_name,
                       a.role,
                       a.city,
                       a.validation_status,
                       a.rejection_reason,
                       COALESCE(cp.registration_number, ap.license_number, coach.certification_level, 'Dossier en ligne') AS document_ref,
                       a.created_at
                  FROM accounts a
                  LEFT JOIN club_profiles cp ON cp.account_id = a.id
                  LEFT JOIN agent_profiles ap ON ap.account_id = a.id
                  LEFT JOIN coach_profiles coach ON coach.account_id = a.id
                 WHERE a.role IN ('CLUB', 'COACH', 'AGENT')
                """);
        if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
            sql.append(" AND a.validation_status = ? ");
            sql.append(" ORDER BY a.created_at DESC LIMIT 100");
            return jdbc.query(sql.toString(), (rs, n) -> mapItem(rs), status.trim().toUpperCase(java.util.Locale.ROOT));
        }
        sql.append(" ORDER BY CASE WHEN a.validation_status = 'PENDING' THEN 0 ELSE 1 END, a.created_at DESC LIMIT 100");
        return jdbc.query(sql.toString(), (rs, n) -> mapItem(rs));
    }

    @PostMapping("/{accountId}/approve")
    @Transactional
    @Operation(summary = "Homologuer un compte CLUB, COACH ou AGENT")
    public ValidationItem approve(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID accountId) {
        UUID adminId = UUID.fromString(jwt.getSubject());
        int updated = jdbc.update("""
                UPDATE accounts
                   SET validation_status = 'APPROVED',
                       rejection_reason = NULL,
                       validated_by = ?,
                       validated_at = NOW(),
                       updated_at = NOW()
                 WHERE id = ? AND role IN ('CLUB', 'COACH', 'AGENT')
                """, adminId, accountId);
        if (updated == 0) {
            throw new AuthService.AuthFailure(404, "VALIDATION_TARGET_NOT_FOUND", "Dossier introuvable.");
        }
        jdbc.update("""
                INSERT INTO notifications(id, account_id, title, message, type, is_read, link, created_at)
                VALUES (?, ?, ?, ?, 'VALIDATION', FALSE, '/tableau-de-bord', NOW())
                """, UUID.randomUUID(), accountId,
                "Homologation FEBBA approuvée",
                "Votre dossier a été validé par la direction technique FEBBA. Tous vos outils sont désormais actifs.");
        return getById(accountId);
    }

    @PostMapping("/{accountId}/reject")
    @Transactional
    @Operation(summary = "Refuser un dossier avec motif obligatoire")
    public ValidationItem reject(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID accountId,
            @Valid @RequestBody RejectBody body) {
        UUID adminId = UUID.fromString(jwt.getSubject());
        String reason = body.reason().trim();
        int updated = jdbc.update("""
                UPDATE accounts
                   SET validation_status = 'REJECTED',
                       rejection_reason = ?,
                       validated_by = ?,
                       validated_at = NOW(),
                       updated_at = NOW()
                 WHERE id = ? AND role IN ('CLUB', 'COACH', 'AGENT')
                """, reason, adminId, accountId);
        if (updated == 0) {
            throw new AuthService.AuthFailure(404, "VALIDATION_TARGET_NOT_FOUND", "Dossier introuvable.");
        }
        jdbc.update("""
                INSERT INTO notifications(id, account_id, title, message, type, is_read, link, created_at)
                VALUES (?, ?, ?, ?, 'VALIDATION', FALSE, '/tableau-de-bord', NOW())
                """, UUID.randomUUID(), accountId,
                "Dossier non retenu par la FEBBA",
                "Motif communiqué : " + reason);
        return getById(accountId);
    }

    private ValidationItem getById(UUID accountId) {
        return jdbc.query("""
                SELECT a.id,
                       COALESCE(NULLIF(TRIM(cp.club_name), ''), a.full_name) AS entity_name,
                       a.role,
                       a.city,
                       a.validation_status,
                       a.rejection_reason,
                       COALESCE(cp.registration_number, ap.license_number, coach.certification_level, 'Dossier en ligne') AS document_ref,
                       a.created_at
                  FROM accounts a
                  LEFT JOIN club_profiles cp ON cp.account_id = a.id
                  LEFT JOIN agent_profiles ap ON ap.account_id = a.id
                  LEFT JOIN coach_profiles coach ON coach.account_id = a.id
                 WHERE a.id = ?
                """, (rs, n) -> mapItem(rs), accountId).stream().findFirst()
                .orElseThrow(() -> new AuthService.AuthFailure(404, "VALIDATION_TARGET_NOT_FOUND", "Dossier introuvable."));
    }

    private static ValidationItem mapItem(java.sql.ResultSet rs) throws java.sql.SQLException {
        return new ValidationItem(
                rs.getString("id"),
                rs.getString("entity_name"),
                rs.getString("role"),
                rs.getString("city"),
                rs.getTimestamp("created_at").toInstant(),
                rs.getString("document_ref"),
                rs.getString("validation_status"),
                rs.getString("rejection_reason")
        );
    }

    public record RejectBody(@NotBlank @Size(min = 5, max = 500) String reason) {}

    public record ValidationItem(
            String id,
            String entityName,
            String role,
            String city,
            Instant submittedAt,
            String documentRef,
            String status,
            String notes
    ) {}

    public record OwnerAnalyticsDto(
            long totalAccounts,
            long newUsers24h,
            long newUsers7d,
            long newUsers30d,
            long emailVerifiedCount,
            long mfaEnabledCount,
            Map<String, Long> byRole,
            Map<String, Long> byStatus,
            long totalOffers,
            long totalApplications,
            long totalEvents,
            long totalEventRegistrations,
            long totalMessages,
            long activeConsents,
            Instant generatedAt
    ) {}
}
