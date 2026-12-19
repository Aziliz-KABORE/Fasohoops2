package bf.fasohoops.api.guardian;

import bf.fasohoops.api.auth.AuthService;
import bf.fasohoops.api.common.pagination.BoundedPageRequest;
import bf.fasohoops.api.common.pagination.PageResponse;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.sql.Timestamp;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@Service
public class GuardianConsentService {

    private static final int MAX_ACTIVE_GUARDIANS = 2;
    private static final Duration INVITATION_TTL = Duration.ofHours(48);
    private static final String DEFAULT_CONSENT_VERSION = "v1.0";
    private static final String DEFAULT_CONSENT_TEXT =
            "En tant que représentant légal, j'autorise la publication du profil sportif du joueur mineur "
                    + "sur FasoHoops.BF conformément à la politique de protection des mineurs de la FEBBA.";
    private static final Map<String, String> ALLOWED_SORT = Map.of(
            "grantedAt", "granted_at",
            "status", "status"
    );

    private final JdbcTemplate jdbc;
    private final GuardianNotificationPort notificationPort;
    private final GuardianEmailFingerprint emailFingerprint;
    private final boolean invitationsEnabled;
    private final SecureRandom random = new SecureRandom();

    @Autowired
    public GuardianConsentService(JdbcTemplate jdbc, GuardianNotificationPort notificationPort,
                                  @Value("${app.guardian.invitations.enabled:false}") boolean invitationsEnabled,
                                  GuardianEmailFingerprint emailFingerprint) {
        this.jdbc = jdbc;
        this.notificationPort = notificationPort;
        this.invitationsEnabled = invitationsEnabled;
        this.emailFingerprint = emailFingerprint;
    }

    public GuardianConsentService(JdbcTemplate jdbc, GuardianNotificationPort notificationPort,
                                  boolean invitationsEnabled) {
        this(jdbc, notificationPort, invitationsEnabled, new GuardianEmailFingerprint("test-only-guardian-key", "v1"));
    }

    @Transactional
    public InvitationCreated createInvitation(UUID playerAccountId, String invitedEmail, String clientIp) {
        if (!invitationsEnabled) {
            throw new AuthService.AuthFailure(503, "GUARDIAN_INVITATIONS_DISABLED",
                    "Les invitations de tuteurs sont temporairement indisponibles.");
        }
        requireRole(playerAccountId, AuthService.UserRole.PLAYER);
        String normalizedEmail = invitedEmail.trim().toLowerCase(Locale.ROOT);

        Integer activeLinks = jdbc.queryForObject(
                "SELECT COUNT(*) FROM guardian_links WHERE player_account_id=? AND status='ACTIVE'",
                Integer.class, playerAccountId);
        if (activeLinks != null && activeLinks >= MAX_ACTIVE_GUARDIANS) {
            throw new AuthService.AuthFailure(409, "MAX_GUARDIANS_REACHED",
                    "Un joueur ne peut pas avoir plus de 2 tuteurs actifs.");
        }

        jdbc.update(
                "UPDATE guardian_invitations SET revoked_at=NOW() "
                        + "WHERE player_account_id=? AND invited_email_hmac=? AND accepted_at IS NULL AND revoked_at IS NULL",
                playerAccountId, emailFingerprint.fingerprint(normalizedEmail));

        String rawToken = randomToken();
        Instant expiresAt = Instant.now().plus(INVITATION_TTL);
        jdbc.update(
                "INSERT INTO guardian_invitations(token_hash, player_account_id, invited_email, invited_email_hmac, invited_email_key_version, expires_at) "
                        + "VALUES (?,?,?,?,?,?)",
                hash(rawToken), playerAccountId, normalizedEmail, emailFingerprint.fingerprint(normalizedEmail),
                emailFingerprint.version(), Timestamp.from(expiresAt));

        if (invitationsEnabled) {
            notificationPort.sendGuardianInvitation(playerAccountId, normalizedEmail, rawToken, expiresAt);
        }
        return new InvitationCreated(normalizedEmail, expiresAt);
    }

    @Transactional
    public ConsentRecord acceptInvitation(UUID guardianAccountId,
                                          String rawToken,
                                          String consentVersion,
                                          String relationship,
                                          String clientIp) {
        requireRole(guardianAccountId, AuthService.UserRole.GUARDIAN);
        if (rawToken == null || rawToken.isBlank()) {
            throw new AuthService.AuthFailure(400, "INVALID_OR_EXPIRED_INVITATION",
                    "Cette invitation tuteur est invalide ou expirée.");
        }

        String tokenHash = hash(rawToken.trim());
        var rows = jdbc.query(
                "SELECT i.player_account_id, i.expires_at, i.accepted_at, i.revoked_at, "
                        + "i.invited_email_hmac, i.invited_email_key_version, a.email, a.email_verified "
                        + "FROM guardian_invitations i JOIN accounts a ON a.id=? "
                        + "WHERE i.token_hash=? FOR UPDATE",
                (rs, n) -> new Object[]{
                        rs.getObject("player_account_id", UUID.class),
                        rs.getTimestamp("expires_at").toInstant(),
                        rs.getTimestamp("accepted_at"),
                        rs.getTimestamp("revoked_at"),
                        rs.getString("invited_email_hmac"),
                        rs.getString("invited_email_key_version"),
                        rs.getString("email"),
                        rs.getBoolean("email_verified")
                }, guardianAccountId, tokenHash);
        if (rows.isEmpty()) {
            throw new AuthService.AuthFailure(400, "INVALID_OR_EXPIRED_INVITATION",
                    "Cette invitation tuteur est invalide ou expirée.");
        }

        Object[] row = rows.get(0);
        UUID playerAccountId = (UUID) row[0];
        Instant expiresAt = (Instant) row[1];
        String invitedEmailHmac = (String) row[4];
        String invitedEmailKeyVersion = (String) row[5];
        String accountEmail = (String) row[6];
        boolean emailVerified = (Boolean) row[7];
        if (!emailVerified || !emailFingerprint.matches(accountEmail, invitedEmailHmac, invitedEmailKeyVersion)) {
            throw new AuthService.AuthFailure(400, "INVALID_OR_EXPIRED_INVITATION",
                    "Cette invitation tuteur est invalide ou expirée.");
        }
        if (row[2] != null || row[3] != null || expiresAt.isBefore(Instant.now())) {
            throw new AuthService.AuthFailure(400, "INVALID_OR_EXPIRED_INVITATION",
                    "Cette invitation tuteur est invalide ou expirée.");
        }
        if (playerAccountId.equals(guardianAccountId)) {
            throw new AuthService.AuthFailure(400, "INVALID_OR_EXPIRED_INVITATION",
                    "Cette invitation tuteur est invalide ou expirée.");
        }

        // Serialize all acceptances for one player before counting active links.
        jdbc.queryForObject("SELECT id FROM accounts WHERE id=? FOR UPDATE", UUID.class, playerAccountId);

        String existingLinkStatus = jdbc.query(
                "SELECT status FROM guardian_links WHERE player_account_id=? AND guardian_account_id=?",
                rs -> rs.next() ? rs.getString(1) : null, playerAccountId, guardianAccountId);

        if (!"ACTIVE".equals(existingLinkStatus)) {
            Integer activeLinks = jdbc.queryForObject(
                    "SELECT COUNT(*) FROM guardian_links WHERE player_account_id=? AND status='ACTIVE'",
                    Integer.class, playerAccountId);
            if (activeLinks != null && activeLinks >= MAX_ACTIVE_GUARDIANS) {
                throw new AuthService.AuthFailure(409, "MAX_GUARDIANS_REACHED",
                        "Ce joueur a déjà atteint la limite de 2 tuteurs actifs.");
            }
        }

        String safeRelationship = "LEGAL_GUARDIAN".equals(relationship) ? "LEGAL_GUARDIAN" : "PARENT";
        if (existingLinkStatus == null) {
            jdbc.update(
                    "INSERT INTO guardian_links(id, player_account_id, guardian_account_id, relationship, status) VALUES (?,?,?,?,'ACTIVE')",
                    UUID.randomUUID(), playerAccountId, guardianAccountId, safeRelationship);
        } else {
            jdbc.update(
                    "UPDATE guardian_links SET status='ACTIVE', relationship=?, revoked_at=NULL WHERE player_account_id=? AND guardian_account_id=?",
                    safeRelationship, playerAccountId, guardianAccountId);
        }

        String version = (consentVersion == null || consentVersion.isBlank()) ? DEFAULT_CONSENT_VERSION : consentVersion.trim();
        if (!DEFAULT_CONSENT_VERSION.equals(version)) {
            throw new AuthService.AuthFailure(409, "CONSENT_VERSION_MISMATCH",
                    "La version du consentement n'est plus valide.");
        }
        UUID consentId = UUID.randomUUID();
        Instant now = Instant.now();
        jdbc.update(
                "INSERT INTO guardian_consents(id, player_account_id, guardian_account_id, consent_version, consent_text, consent_text_hash, status, granted_at, actor_account_id, client_ip) "
                        + "VALUES (?,?,?,?,?,?,'GRANTED',?,?,?)",
                consentId, playerAccountId, guardianAccountId, version, DEFAULT_CONSENT_TEXT, hash(DEFAULT_CONSENT_TEXT),
                Timestamp.from(now), guardianAccountId, safeIp(clientIp));

        jdbc.update("UPDATE guardian_invitations SET accepted_at=NOW() WHERE token_hash=?", tokenHash);
        jdbc.update(
                "INSERT INTO player_profiles(account_id, is_minor, discoverable) VALUES (?, TRUE, TRUE) "
                        + "ON CONFLICT (account_id) DO UPDATE SET discoverable=TRUE, updated_at=NOW()",
                playerAccountId);

        return new ConsentRecord(consentId, playerAccountId, guardianAccountId, version, "GRANTED", now, null);
    }

    @Transactional
    public ConsentRecord revokeConsent(UUID guardianAccountId, UUID playerAccountId, String clientIp) {
        requireRole(guardianAccountId, AuthService.UserRole.GUARDIAN);
        Integer activeLink = jdbc.queryForObject(
                "SELECT COUNT(*) FROM guardian_links WHERE player_account_id=? AND guardian_account_id=? AND status='ACTIVE'",
                Integer.class, playerAccountId, guardianAccountId);
        if (activeLink == null || activeLink == 0) {
            throw new AuthService.AuthFailure(403, "GUARDIAN_LINK_NOT_FOUND",
                    "Vous n'êtes pas tuteur actif pour ce joueur.");
        }

        Instant now = Instant.now();
        jdbc.update(
                "UPDATE guardian_consents SET status='REVOKED', revoked_at=? "
                        + "WHERE player_account_id=? AND guardian_account_id=? AND status='GRANTED'",
                Timestamp.from(now), playerAccountId, guardianAccountId);
        jdbc.update(
                "UPDATE guardian_links SET status='REVOKED', revoked_at=? "
                        + "WHERE player_account_id=? AND guardian_account_id=? AND status='ACTIVE'",
                Timestamp.from(now), playerAccountId, guardianAccountId);

        Integer remainingConsents = jdbc.queryForObject(
                "SELECT COUNT(*) FROM guardian_consents WHERE player_account_id=? AND status='GRANTED'",
                Integer.class, playerAccountId);
        if (remainingConsents == null || remainingConsents == 0) {
            jdbc.update("UPDATE player_profiles SET discoverable=FALSE, updated_at=NOW() WHERE account_id=?", playerAccountId);
        }

        UUID revokeAuditId = UUID.randomUUID();
        jdbc.update(
                "INSERT INTO guardian_consents(id, player_account_id, guardian_account_id, consent_version, consent_text, consent_text_hash, status, granted_at, revoked_at, actor_account_id, client_ip) "
                        + "VALUES (?,?,?,?,?,?,'REVOKED',?,?,?,?)",
                revokeAuditId, playerAccountId, guardianAccountId, DEFAULT_CONSENT_VERSION, DEFAULT_CONSENT_TEXT, hash(DEFAULT_CONSENT_TEXT),
                Timestamp.from(now), Timestamp.from(now), guardianAccountId, safeIp(clientIp));

        return new ConsentRecord(revokeAuditId, playerAccountId, guardianAccountId, DEFAULT_CONSENT_VERSION, "REVOKED", now, now);
    }

    public PageResponse<ConsentRecord> listConsents(UUID callerAccountId,
                                                    AuthService.UserRole role,
                                                    Integer page,
                                                    Integer size,
                                                    String sort) {
        if (role != AuthService.UserRole.PLAYER && role != AuthService.UserRole.GUARDIAN) {
            throw new AuthService.AuthFailure(403, "FORBIDDEN", "Accès réservé aux joueurs et tuteurs concernés.");
        }
        Pageable pageable = BoundedPageRequest.of(page, size, sort, ALLOWED_SORT, "granted_at");
        String column = role == AuthService.UserRole.PLAYER ? "player_account_id" : "guardian_account_id";

        Long total = jdbc.queryForObject(
                "SELECT COUNT(*) FROM guardian_consents WHERE " + column + "=?",
                Long.class, callerAccountId);
        long totalCount = total == null ? 0L : total;

        var order = pageable.getSort().iterator().next();
        String orderClause = order.getProperty() + " " + (order.isAscending() ? "ASC" : "DESC");
        List<ConsentRecord> items = jdbc.query(
                "SELECT id, player_account_id, guardian_account_id, consent_version, status, granted_at, revoked_at "
                        + "FROM guardian_consents WHERE " + column + "=? ORDER BY " + orderClause + " LIMIT ? OFFSET ?",
                (rs, n) -> {
                    Timestamp revoked = rs.getTimestamp("revoked_at");
                    return new ConsentRecord(
                            rs.getObject("id", UUID.class),
                            rs.getObject("player_account_id", UUID.class),
                            rs.getObject("guardian_account_id", UUID.class),
                            rs.getString("consent_version"),
                            rs.getString("status"),
                            rs.getTimestamp("granted_at").toInstant(),
                            revoked == null ? null : revoked.toInstant());
                },
                callerAccountId, pageable.getPageSize(), pageable.getOffset());

        return PageResponse.of(new PageImpl<>(items, pageable, totalCount));
    }

    private void requireRole(UUID accountId, AuthService.UserRole expected) {
        String role = jdbc.query("SELECT role FROM accounts WHERE id=?",
                rs -> rs.next() ? rs.getString(1) : null, accountId);
        if (role == null || AuthService.UserRole.valueOf(role) != expected) {
            throw new AuthService.AuthFailure(403, "FORBIDDEN_ROLE", "Action non autorisée pour ce rôle.");
        }
    }

    private String randomToken() {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String hash(String value) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    private String safeIp(String ip) {
        if (ip == null) {
            return null;
        }
        return ip.length() > 45 ? ip.substring(0, 45) : ip;
    }

    public record InvitationCreated(String invitedEmail, Instant expiresAt) {}
    public record ConsentRecord(UUID id, UUID playerAccountId, UUID guardianAccountId,
                                String consentVersion, String status, Instant grantedAt, Instant revokedAt) {}
}
