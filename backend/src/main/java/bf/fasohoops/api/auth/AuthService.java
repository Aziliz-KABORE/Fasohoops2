package bf.fasohoops.api.auth;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.sql.Timestamp;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Base64;
import java.util.HexFormat;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class AuthService {

    private static final Duration EMAIL_VERIFY_TTL = Duration.ofHours(24);
    private static final Duration PASSWORD_RESET_TTL = Duration.ofHours(1);
    private static final Duration MFA_CHALLENGE_TTL = Duration.ofMinutes(5);
    private static final int BACKUP_CODE_COUNT = 8;

    private final JdbcTemplate jdbc;
    private final PasswordEncoder passwords;
    private final JwtEncoder jwtEncoder;
    private final PasswordPolicyValidator passwordPolicy;
    private final TotpService totpService;
    private final AuthTokenNotificationPort notificationPort;
    private final AuthAuditService auditService;
    private final Duration accessTtl;
    private final Duration refreshTtl;
    private final String issuer;
    private final SecureRandom random = new SecureRandom();

    public AuthService(JdbcTemplate jdbc,
                       PasswordEncoder passwords,
                       JwtEncoder jwtEncoder,
                       PasswordPolicyValidator passwordPolicy,
                       TotpService totpService,
                       AuthTokenNotificationPort notificationPort,
                       AuthAuditService auditService,
                       @Value("${app.security.jwt.access-token-ttl:PT15M}") Duration accessTtl,
                       @Value("${app.security.refresh-token-ttl:P30D}") Duration refreshTtl,
                       @Value("${app.security.jwt.issuer:https://api.fasohoops.bf}") String issuer) {
        this.jdbc = jdbc;
        this.passwords = passwords;
        this.jwtEncoder = jwtEncoder;
        this.passwordPolicy = passwordPolicy;
        this.totpService = totpService;
        this.notificationPort = notificationPort;
        this.auditService = auditService;
        this.accessTtl = accessTtl;
        this.refreshTtl = refreshTtl;
        this.issuer = issuer;
    }

    @Transactional
    public IssuedSession register(RegisterRequest request, String clientIp) {
        String email = normalizeEmail(request.email());
        passwordPolicy.validate(request.password(), email, request.fullName());

        UUID id = UUID.randomUUID();
        UserRole role = UserRole.valueOf(request.role());
        ValidationStatus initialStatus = initialValidationStatus(role);
        try {
            jdbc.update(
                    "INSERT INTO accounts(id,email,password_hash,full_name,role,validation_status,city) VALUES (?,?,?,?,?,?,?)",
                    id, email, passwords.encode(request.password()), request.fullName().trim(), role.name(),
                    initialStatus.name(), request.city().trim());
        } catch (DuplicateKeyException e) {
            throw new AuthFailure(409, "EMAIL_ALREADY_REGISTERED", "Cette adresse e-mail est déjà utilisée.");
        }

        persistRoleProfile(id, role, request);
        issueEmailVerificationToken(id, email);
        auditService.record(id, "REGISTER", clientIp, "SUCCESS", request.role());

        Account account = account(id);
        if (isMfaMandatory(account.role())) {
            String restrictedAccess = encodeJwt(account, false, true, Duration.ofMinutes(15));
            return new IssuedSession(restrictedAccess, null, account, false, true, null);
        }
        return issue(account, UUID.randomUUID(), true);
    }

    private void persistRoleProfile(UUID id, UserRole role, RegisterRequest request) {
        switch (role) {
            case PLAYER -> jdbc.update("""
                    INSERT INTO player_profiles(account_id, position, level, height_cm)
                    VALUES (?, ?, ?, ?)
                    ON CONFLICT (account_id) DO NOTHING
                    """, id, trimToNull(request.position()), trimToNull(request.level()), request.heightCm());
            case CLUB -> jdbc.update("""
                    INSERT INTO club_profiles(account_id, club_name, city, league, registration_number)
                    VALUES (?, ?, ?, ?, ?)
                    ON CONFLICT (account_id) DO NOTHING
                    """, id,
                    trimToNull(request.clubName()) != null ? request.clubName().trim() : request.fullName().trim(),
                    request.city().trim(),
                    trimToNull(request.league()),
                    trimToNull(request.registrationNumber()));
            case COACH -> jdbc.update("""
                    INSERT INTO coach_profiles(account_id, certification_level, experience_years, specialty)
                    VALUES (?, ?, ?, ?)
                    ON CONFLICT (account_id) DO NOTHING
                    """, id, trimToNull(request.certificationLevel()), request.experienceYears(), trimToNull(request.specialty()));
            case AGENT -> jdbc.update("""
                    INSERT INTO agent_profiles(account_id, agency_name, license_number)
                    VALUES (?, ?, ?)
                    ON CONFLICT (account_id) DO NOTHING
                    """, id, trimToNull(request.agencyName()), trimToNull(request.licenseNumber()));
            case GUARDIAN -> jdbc.update("""
                    INSERT INTO guardian_profiles(account_id)
                    VALUES (?)
                    ON CONFLICT (account_id) DO NOTHING
                    """, id);
            case ADMIN -> {
                // ADMIN n'est jamais créé via l'inscription publique.
            }
        }
    }

    private static String trimToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    @Transactional(noRollbackFor = AuthFailure.class)
    public IssuedSession login(LoginRequest request, String clientIp) {
        String email = normalizeEmail(request.email());
        var rows = jdbc.query(
                "SELECT id,email,password_hash,full_name,role,validation_status,email_verified,mfa_enabled,failed_login_attempts,locked_until "
                        + "FROM accounts WHERE email=?",
                (rs, n) -> new Object[]{
                        rs.getObject("id", UUID.class),
                        rs.getString("email"),
                        rs.getString("password_hash"),
                        rs.getString("full_name"),
                        rs.getString("role"),
                        rs.getString("validation_status"),
                        rs.getBoolean("email_verified"),
                        rs.getBoolean("mfa_enabled"),
                        rs.getInt("failed_login_attempts"),
                        rs.getTimestamp("locked_until")
                }, email);
        if (rows.isEmpty()) {
            auditService.record(null, "LOGIN_FAILURE", clientIp, "FAILURE", "unknown_account");
            throw invalidCredentials();
        }
        Object[] row = rows.get(0);
        UUID accountId = (UUID) row[0];
        String passwordHash = (String) row[2];
        UserRole role = UserRole.valueOf((String) row[4]);
        ValidationStatus status = ValidationStatus.valueOf((String) row[5]);
        boolean emailVerified = (Boolean) row[6];
        boolean mfaEnabled = (Boolean) row[7];
        int failedAttempts = (Integer) row[8];
        Timestamp lockedUntilTs = (Timestamp) row[9];

        Instant now = Instant.now();
        if (lockedUntilTs != null && lockedUntilTs.toInstant().isAfter(now)) {
            auditService.record(accountId, "LOGIN_COOLDOWN", clientIp, "BLOCKED", "cooldown_active");
            throw invalidCredentials();
        }

        if (!passwords.matches(request.password(), passwordHash)) {
            int nextFailures = failedAttempts + 1;
            Duration cooldown = cooldownForFailures(nextFailures);
            Timestamp nextLockedUntil = cooldown.isZero() ? null : Timestamp.from(now.plus(cooldown));
            jdbc.update(
                    "UPDATE accounts SET failed_login_attempts=?, locked_until=?, updated_at=NOW() WHERE id=?",
                    nextFailures, nextLockedUntil, accountId);
            auditService.record(accountId, "LOGIN_FAILURE", clientIp, "FAILURE", "bad_password");
            throw invalidCredentials();
        }

        if (status == ValidationStatus.REJECTED) {
            auditService.record(accountId, "LOGIN_BLOCKED", clientIp, "BLOCKED", "account_rejected");
            throw new AuthFailure(403, "ACCOUNT_REJECTED", "Ce compte a été refusé par la FEBBA.");
        }
        if (role == UserRole.ADMIN && status == ValidationStatus.PENDING) {
            auditService.record(accountId, "LOGIN_BLOCKED", clientIp, "BLOCKED", "admin_pending");
            throw new AuthFailure(403, "ACCOUNT_PENDING", "Ce compte administrateur doit être approuvé avant connexion.");
        }

        jdbc.update("UPDATE accounts SET failed_login_attempts=0, locked_until=NULL, updated_at=NOW() WHERE id=?", accountId);
        Account account = new Account(accountId, (String) row[1], (String) row[3], role, status, emailVerified, mfaEnabled);

        if (mfaEnabled) {
            String rawChallenge = randomToken();
            jdbc.update("INSERT INTO mfa_challenges(token_hash,account_id,expires_at) VALUES (?,?,?)",
                    hash(rawChallenge), accountId, Timestamp.from(now.plus(MFA_CHALLENGE_TTL)));
            auditService.record(accountId, "LOGIN_MFA_CHALLENGE", clientIp, "SUCCESS", null);
            return new IssuedSession(null, null, null, true, false, rawChallenge);
        }

        if (isMfaMandatory(role)) {
            String restrictedAccess = encodeJwt(account, false, true, Duration.ofMinutes(15));
            auditService.record(accountId, "LOGIN_MFA_ENROLL_REQUIRED", clientIp, "SUCCESS", null);
            return new IssuedSession(restrictedAccess, null, account, false, true, null);
        }

        auditService.record(accountId, "LOGIN_SUCCESS", clientIp, "SUCCESS", null);
        return issue(account, UUID.randomUUID(), true);
    }

    @Transactional
    public IssuedSession refresh(String rawToken, String clientIp) {
        if (rawToken == null || rawToken.isBlank()) {
            return null;
        }
        String hash = hash(rawToken);
        var rows = jdbc.query(
                "SELECT family_id,account_id,expires_at,revoked_at FROM refresh_tokens WHERE token_hash=? FOR UPDATE",
                (rs, n) -> new Object[]{
                        rs.getObject("family_id", UUID.class),
                        rs.getObject("account_id", UUID.class),
                        rs.getTimestamp("expires_at").toInstant(),
                        rs.getTimestamp("revoked_at")
                }, hash);
        if (rows.isEmpty()) {
            return null;
        }
        Object[] row = rows.get(0);
        UUID family = (UUID) row[0];
        UUID accountId = (UUID) row[1];
        if (row[3] != null) {
            jdbc.update("UPDATE refresh_tokens SET revoked_at=COALESCE(revoked_at,NOW()) WHERE family_id=?", family);
            auditService.record(accountId, "REFRESH_REUSE_DETECTED", clientIp, "BLOCKED", "family_revoked");
            return null;
        }
        if (((Instant) row[2]).isBefore(Instant.now())) {
            jdbc.update("UPDATE refresh_tokens SET revoked_at=NOW() WHERE token_hash=?", hash);
            return null;
        }

        Account account = account(accountId);
        if (account.validationStatus() == ValidationStatus.REJECTED) {
            jdbc.update("UPDATE refresh_tokens SET revoked_at=COALESCE(revoked_at,NOW()) WHERE family_id=?", family);
            auditService.record(accountId, "REFRESH_BLOCKED", clientIp, "BLOCKED", "account_rejected");
            return null;
        }
        if (isMfaMandatory(account.role()) && !account.mfaEnabled()) {
            jdbc.update("UPDATE refresh_tokens SET revoked_at=COALESCE(revoked_at,NOW()) WHERE family_id=?", family);
            return null;
        }

        IssuedSession next = issue(account, family, true);
        jdbc.update("UPDATE refresh_tokens SET revoked_at=NOW(), replaced_by=? WHERE token_hash=?",
                hash(next.refreshToken()), hash);
        return next;
    }

    @Transactional
    public void logout(UUID accountId, String rawToken, String clientIp) {
        if (rawToken == null || rawToken.isBlank()) {
            return;
        }
        String family = jdbc.query(
                "SELECT family_id FROM refresh_tokens WHERE token_hash=? AND account_id=?",
                rs -> rs.next() ? rs.getString(1) : null, hash(rawToken), accountId);
        if (family != null) {
            jdbc.update("UPDATE refresh_tokens SET revoked_at=COALESCE(revoked_at,NOW()) WHERE family_id=?", UUID.fromString(family));
        }
        auditService.record(accountId, "LOGOUT", clientIp, "SUCCESS", null);
    }

    @Transactional
    public void verifyEmail(String rawToken, String clientIp) {
        if (rawToken == null || rawToken.isBlank()) {
            throw invalidOrExpiredToken("Ce lien de vérification est invalide ou expiré.");
        }
        var rows = jdbc.query(
                "SELECT account_id, expires_at, used_at FROM email_verification_tokens WHERE token_hash=? FOR UPDATE",
                (rs, n) -> new Object[]{
                        rs.getObject("account_id", UUID.class),
                        rs.getTimestamp("expires_at").toInstant(),
                        rs.getTimestamp("used_at")
                }, hash(rawToken));
        if (rows.isEmpty()) {
            auditService.record(null, "EMAIL_VERIFY_FAILED", clientIp, "FAILURE", "unknown_token");
            throw invalidOrExpiredToken("Ce lien de vérification est invalide ou expiré.");
        }
        Object[] row = rows.get(0);
        UUID accountId = (UUID) row[0];
        Instant expiresAt = (Instant) row[1];
        Timestamp usedAt = (Timestamp) row[2];
        if (usedAt != null || expiresAt.isBefore(Instant.now())) {
            auditService.record(accountId, "EMAIL_VERIFY_FAILED", clientIp, "FAILURE", "expired_or_reused");
            throw invalidOrExpiredToken("Ce lien de vérification est invalide ou expiré.");
        }

        jdbc.update("UPDATE email_verification_tokens SET used_at=NOW() WHERE token_hash=?", hash(rawToken));
        jdbc.update("UPDATE accounts SET email_verified=TRUE, email_verified_at=NOW(), updated_at=NOW() WHERE id=?", accountId);
        auditService.record(accountId, "EMAIL_VERIFIED", clientIp, "SUCCESS", null);
    }

    @Transactional
    public void resendEmailVerification(String rawEmail, String clientIp) {
        if (rawEmail == null || rawEmail.isBlank()) {
            return;
        }
        String email = normalizeEmail(rawEmail);
        var rows = jdbc.query(
                "SELECT id, email_verified, validation_status FROM accounts WHERE email=?",
                (rs, n) -> new Object[]{
                        rs.getObject("id", UUID.class),
                        rs.getBoolean("email_verified"),
                        rs.getString("validation_status")
                }, email);
        if (rows.isEmpty()) {
            return;
        }
        Object[] row = rows.get(0);
        UUID accountId = (UUID) row[0];
        boolean alreadyVerified = (Boolean) row[1];
        ValidationStatus status = ValidationStatus.valueOf((String) row[2]);
        if (alreadyVerified || status == ValidationStatus.REJECTED) {
            return;
        }
        jdbc.update("UPDATE email_verification_tokens SET used_at=NOW() WHERE account_id=? AND used_at IS NULL", accountId);
        issueEmailVerificationToken(accountId, email);
        auditService.record(accountId, "EMAIL_VERIFICATION_RESENT", clientIp, "SUCCESS", null);
    }

    @Transactional
    public void requestPasswordReset(String rawEmail, String clientIp) {
        if (rawEmail == null || rawEmail.isBlank()) {
            return;
        }
        String email = normalizeEmail(rawEmail);
        var rows = jdbc.query(
                "SELECT id, validation_status FROM accounts WHERE email=?",
                (rs, n) -> new Object[]{rs.getObject("id", UUID.class), rs.getString("validation_status")}, email);
        if (rows.isEmpty()) {
            return;
        }
        Object[] row = rows.get(0);
        UUID accountId = (UUID) row[0];
        if (ValidationStatus.valueOf((String) row[1]) == ValidationStatus.REJECTED) {
            return;
        }
        jdbc.update("UPDATE password_reset_tokens SET used_at=NOW() WHERE account_id=? AND used_at IS NULL", accountId);
        String rawToken = randomToken();
        Instant expiresAt = Instant.now().plus(PASSWORD_RESET_TTL);
        jdbc.update("INSERT INTO password_reset_tokens(token_hash,account_id,expires_at) VALUES (?,?,?)",
                hash(rawToken), accountId, Timestamp.from(expiresAt));
        notificationPort.sendPasswordReset(accountId, email, rawToken, expiresAt);
        auditService.record(accountId, "PASSWORD_RESET_REQUESTED", clientIp, "SUCCESS", null);
    }

    @Transactional
    public void resetPassword(String rawToken, String newPassword, String clientIp) {
        if (rawToken == null || rawToken.isBlank()) {
            throw invalidOrExpiredToken("Ce lien de réinitialisation est invalide ou expiré.");
        }
        var rows = jdbc.query(
                "SELECT account_id, expires_at, used_at FROM password_reset_tokens WHERE token_hash=? FOR UPDATE",
                (rs, n) -> new Object[]{
                        rs.getObject("account_id", UUID.class),
                        rs.getTimestamp("expires_at").toInstant(),
                        rs.getTimestamp("used_at")
                }, hash(rawToken));
        if (rows.isEmpty()) {
            throw invalidOrExpiredToken("Ce lien de réinitialisation est invalide ou expiré.");
        }
        Object[] row = rows.get(0);
        UUID accountId = (UUID) row[0];
        Instant expiresAt = (Instant) row[1];
        Timestamp usedAt = (Timestamp) row[2];
        if (usedAt != null || expiresAt.isBefore(Instant.now())) {
            throw invalidOrExpiredToken("Ce lien de réinitialisation est invalide ou expiré.");
        }

        Account account = account(accountId);
        passwordPolicy.validate(newPassword, account.email(), account.fullName());

        jdbc.update("UPDATE password_reset_tokens SET used_at=NOW() WHERE token_hash=?", hash(rawToken));
        jdbc.update("UPDATE accounts SET password_hash=?, failed_login_attempts=0, locked_until=NULL, updated_at=NOW() WHERE id=?",
                passwords.encode(newPassword), accountId);
        revokeAllRefreshTokens(accountId);
        auditService.record(accountId, "PASSWORD_RESET", clientIp, "SUCCESS", null);
    }

    @Transactional
    public void changePassword(UUID accountId, String currentPassword, String newPassword, String clientIp) {
        var rows = jdbc.query(
                "SELECT email, full_name, password_hash FROM accounts WHERE id=?",
                (rs, n) -> new Object[]{rs.getString("email"), rs.getString("full_name"), rs.getString("password_hash")},
                accountId);
        if (rows.isEmpty()) {
            throw new AuthFailure(401, "ACCOUNT_NOT_FOUND", "Le compte associé à cette session est introuvable.");
        }
        Object[] row = rows.get(0);
        if (!passwords.matches(currentPassword, (String) row[2])) {
            auditService.record(accountId, "PASSWORD_CHANGE_FAILED", clientIp, "FAILURE", "wrong_current_password");
            throw new AuthFailure(400, "INVALID_CURRENT_PASSWORD", "Le mot de passe actuel est incorrect.");
        }
        passwordPolicy.validate(newPassword, (String) row[0], (String) row[1]);

        jdbc.update("UPDATE accounts SET password_hash=?, updated_at=NOW() WHERE id=?",
                passwords.encode(newPassword), accountId);
        revokeAllRefreshTokens(accountId);
        auditService.record(accountId, "PASSWORD_CHANGED", clientIp, "SUCCESS", null);
    }

    @Transactional
    public MfaEnrollmentResult enrollMfa(UUID accountId, String clientIp) {
        Account account = account(accountId);
        String secret = totpService.generateBase32Secret();
        String encrypted = totpService.encryptSecret(secret);
        jdbc.update("UPDATE accounts SET mfa_secret_encrypted=?, updated_at=NOW() WHERE id=?", encrypted, accountId);

        jdbc.update("DELETE FROM mfa_backup_codes WHERE account_id=? AND used_at IS NULL", accountId);
        List<String> rawBackupCodes = new ArrayList<>(BACKUP_CODE_COUNT);
        for (int i = 0; i < BACKUP_CODE_COUNT; i++) {
            String code = generateBackupCode();
            rawBackupCodes.add(code);
            jdbc.update("INSERT INTO mfa_backup_codes(id, account_id, code_hash) VALUES (?,?,?)",
                    UUID.randomUUID(), accountId, hash(code));
        }

        auditService.record(accountId, "MFA_ENROLL_STARTED", clientIp, "SUCCESS", null);
        return new MfaEnrollmentResult(secret, totpService.buildOtpAuthUri("FasoHoops.BF", account.email(), secret), rawBackupCodes);
    }

    @Transactional
    public IssuedSession confirmMfa(UUID accountId, String code, String clientIp) {
        String encryptedSecret = jdbc.query(
                "SELECT mfa_secret_encrypted FROM accounts WHERE id=?",
                rs -> rs.next() ? rs.getString(1) : null, accountId);
        if (encryptedSecret == null || encryptedSecret.isBlank()) {
            throw new AuthFailure(400, "MFA_NOT_ENROLLED", "Aucun secret MFA en attente de confirmation.");
        }
        String secret = totpService.decryptSecret(encryptedSecret);
        if (!totpService.verifyCode(secret, code)) {
            auditService.record(accountId, "MFA_CONFIRM_FAILED", clientIp, "FAILURE", "invalid_totp");
            throw new AuthFailure(400, "INVALID_MFA_CODE", "Code de vérification TOTP invalide.");
        }

        jdbc.update("UPDATE accounts SET mfa_enabled=TRUE, mfa_enrolled_at=NOW(), updated_at=NOW() WHERE id=?", accountId);
        auditService.record(accountId, "MFA_ENABLED", clientIp, "SUCCESS", null);
        return issue(account(accountId), UUID.randomUUID(), true);
    }

    @Transactional
    public IssuedSession verifyMfaChallenge(String rawChallengeToken, String totpCode, String backupCode, String clientIp) {
        if (rawChallengeToken == null || rawChallengeToken.isBlank()) {
            throw new AuthFailure(401, "INVALID_MFA_CHALLENGE", "Session MFA expirée ou invalide.");
        }
        var rows = jdbc.query(
                "SELECT account_id, expires_at, consumed_at FROM mfa_challenges WHERE token_hash=? FOR UPDATE",
                (rs, n) -> new Object[]{
                        rs.getObject("account_id", UUID.class),
                        rs.getTimestamp("expires_at").toInstant(),
                        rs.getTimestamp("consumed_at")
                }, hash(rawChallengeToken));
        if (rows.isEmpty()) {
            throw new AuthFailure(401, "INVALID_MFA_CHALLENGE", "Session MFA expirée ou invalide.");
        }
        Object[] row = rows.get(0);
        UUID accountId = (UUID) row[0];
        Instant expiresAt = (Instant) row[1];
        Timestamp consumedAt = (Timestamp) row[2];
        if (consumedAt != null || expiresAt.isBefore(Instant.now())) {
            throw new AuthFailure(401, "INVALID_MFA_CHALLENGE", "Session MFA expirée ou invalide.");
        }

        boolean verified = false;
        if (totpCode != null && !totpCode.isBlank()) {
            String encryptedSecret = jdbc.query(
                    "SELECT mfa_secret_encrypted FROM accounts WHERE id=?",
                    rs -> rs.next() ? rs.getString(1) : null, accountId);
            if (encryptedSecret != null && totpService.verifyCode(totpService.decryptSecret(encryptedSecret), totpCode.trim())) {
                verified = true;
            }
        } else if (backupCode != null && !backupCode.isBlank()) {
            String normalized = backupCode.trim().toUpperCase(Locale.ROOT);
            int updated = jdbc.update(
                    "UPDATE mfa_backup_codes SET used_at=NOW() WHERE account_id=? AND code_hash=? AND used_at IS NULL",
                    accountId, hash(normalized));
            verified = updated == 1;
        }

        if (!verified) {
            auditService.record(accountId, "MFA_VERIFY_FAILED", clientIp, "FAILURE", "invalid_code");
            throw new AuthFailure(401, "INVALID_MFA_CODE", "Code de double authentification invalide.");
        }

        jdbc.update("UPDATE mfa_challenges SET consumed_at=NOW() WHERE token_hash=?", hash(rawChallengeToken));
        Account account = account(accountId);
        if (account.validationStatus() == ValidationStatus.REJECTED) {
            throw new AuthFailure(403, "ACCOUNT_REJECTED", "Ce compte a été refusé par la FEBBA.");
        }
        auditService.record(accountId, "MFA_VERIFIED", clientIp, "SUCCESS", null);
        return issue(account, UUID.randomUUID(), true);
    }

    @Transactional
    public void disableMfa(UUID accountId, String currentPassword, String code, String clientIp) {
        var rows = jdbc.query(
                "SELECT role, password_hash, mfa_enabled, mfa_secret_encrypted FROM accounts WHERE id=?",
                (rs, n) -> new Object[]{
                        rs.getString("role"),
                        rs.getString("password_hash"),
                        rs.getBoolean("mfa_enabled"),
                        rs.getString("mfa_secret_encrypted")
                }, accountId);
        if (rows.isEmpty()) {
            throw new AuthFailure(401, "ACCOUNT_NOT_FOUND", "Le compte associé à cette session est introuvable.");
        }
        Object[] row = rows.get(0);
        UserRole role = UserRole.valueOf((String) row[0]);
        if (isMfaMandatory(role)) {
            throw new AuthFailure(403, "MFA_REQUIRED_FOR_ROLE", "La double authentification est obligatoire pour ce rôle.");
        }
        if (!passwords.matches(currentPassword, (String) row[1])) {
            throw new AuthFailure(400, "INVALID_CURRENT_PASSWORD", "Le mot de passe actuel est incorrect.");
        }
        if (Boolean.TRUE.equals(row[2])) {
            String encrypted = (String) row[3];
            if (encrypted == null || !totpService.verifyCode(totpService.decryptSecret(encrypted), code)) {
                throw new AuthFailure(400, "INVALID_MFA_CODE", "Code de vérification TOTP invalide.");
            }
        }
        jdbc.update(
                "UPDATE accounts SET mfa_enabled=FALSE, mfa_secret_encrypted=NULL, mfa_enrolled_at=NULL, updated_at=NOW() WHERE id=?",
                accountId);
        jdbc.update("DELETE FROM mfa_backup_codes WHERE account_id=?", accountId);
        revokeAllRefreshTokens(accountId);
        auditService.record(accountId, "MFA_DISABLED", clientIp, "SUCCESS", null);
    }

    @Transactional
    public void revokeAllRefreshTokens(UUID accountId) {
        jdbc.update("UPDATE refresh_tokens SET revoked_at=COALESCE(revoked_at,NOW()) WHERE account_id=?", accountId);
    }

    public Account account(UUID id) {
        var rows = jdbc.query(
                "SELECT id,email,full_name,role,validation_status,email_verified,mfa_enabled FROM accounts WHERE id=?",
                (rs, n) -> new Account(
                        rs.getObject("id", UUID.class),
                        rs.getString("email"),
                        rs.getString("full_name"),
                        UserRole.valueOf(rs.getString("role")),
                        ValidationStatus.valueOf(rs.getString("validation_status")),
                        rs.getBoolean("email_verified"),
                        rs.getBoolean("mfa_enabled")), id);
        if (rows.isEmpty()) {
            throw new AuthFailure(401, "ACCOUNT_NOT_FOUND", "Le compte associé à cette session est introuvable.");
        }
        return rows.get(0);
    }

    private void issueEmailVerificationToken(UUID accountId, String email) {
        String rawToken = randomToken();
        Instant expiresAt = Instant.now().plus(EMAIL_VERIFY_TTL);
        jdbc.update("INSERT INTO email_verification_tokens(token_hash,account_id,expires_at) VALUES (?,?,?)",
                hash(rawToken), accountId, Timestamp.from(expiresAt));
        notificationPort.sendEmailVerification(accountId, email, rawToken, expiresAt);
    }

    private IssuedSession issue(Account account, UUID family, boolean mfaVerified) {
        Instant now = Instant.now();
        String access = encodeJwt(account, mfaVerified, false, accessTtl);
        String refresh = randomToken();
        jdbc.update("INSERT INTO refresh_tokens(token_hash,family_id,account_id,expires_at) VALUES (?,?,?,?)",
                hash(refresh), family, account.id(), Timestamp.from(now.plus(refreshTtl)));
        return new IssuedSession(access, refresh, account, false, false, null);
    }

    private String encodeJwt(Account account, boolean mfaVerified, boolean mfaEnrollmentRequired, Duration ttl) {
        Instant now = Instant.now();
        return jwtEncoder.encode(JwtEncoderParameters.from(
                JwsHeader.with(MacAlgorithm.HS256).build(),
                JwtClaimsSet.builder()
                        .issuer(issuer)
                        .subject(account.id().toString())
                        .issuedAt(now)
                        .expiresAt(now.plus(ttl))
                        .claim("role", account.role().name())
                        .claim("validation_status", account.validationStatus().name())
                        .claim("mfa_verified", mfaVerified)
                        .claim("mfa_enrollment_required", mfaEnrollmentRequired)
                        .build())).getTokenValue();
    }

    private static boolean isMfaMandatory(UserRole role) {
        return role == UserRole.ADMIN || role == UserRole.CLUB;
    }

    /** Décision 26 : les rôles sans validation FEBBA de compte sont NOT_APPLICABLE. */
    private static ValidationStatus initialValidationStatus(UserRole role) {
        return switch (role) {
            case PLAYER, GUARDIAN, ADMIN -> ValidationStatus.NOT_APPLICABLE;
            case CLUB, COACH, AGENT -> ValidationStatus.PENDING;
        };
    }

    private static Duration cooldownForFailures(int failures) {
        if (failures < 5) {
            return Duration.ZERO;
        }
        if (failures < 8) {
            return Duration.ofSeconds(30);
        }
        if (failures < 10) {
            return Duration.ofMinutes(2);
        }
        return Duration.ofMinutes(5);
    }

    private String randomToken() {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String generateBackupCode() {
        final String chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        StringBuilder sb = new StringBuilder(8);
        for (int i = 0; i < 8; i++) {
            sb.append(chars.charAt(random.nextInt(chars.length())));
        }
        return sb.toString();
    }

    private String hash(String value) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private AuthFailure invalidCredentials() {
        return new AuthFailure(401, "INVALID_CREDENTIALS", "Adresse e-mail ou mot de passe incorrect.");
    }

    private AuthFailure invalidOrExpiredToken(String detail) {
        return new AuthFailure(400, "INVALID_OR_EXPIRED_TOKEN", detail);
    }

    public enum UserRole { PLAYER, COACH, GUARDIAN, CLUB, AGENT, ADMIN }
    public enum ValidationStatus { PENDING, APPROVED, REJECTED, NOT_APPLICABLE }
    public record Account(UUID id, String email, String fullName, UserRole role, ValidationStatus validationStatus,
                          boolean emailVerified, boolean mfaEnabled) {}
    public record IssuedSession(String accessToken, String refreshToken, Account user,
                                boolean mfaRequired, boolean mfaEnrollmentRequired, String mfaChallengeToken) {}
    public record MfaEnrollmentResult(String secret, String otpauthUri, List<String> backupCodes) {}
    public record RegisterRequest(
            String email,
            String password,
            String fullName,
            String role,
            String city,
            String position,
            String level,
            Integer heightCm,
            String clubName,
            String league,
            String registrationNumber,
            String certificationLevel,
            Integer experienceYears,
            String specialty,
            String agencyName,
            String licenseNumber) {
        public RegisterRequest(String email, String password, String fullName, String role, String city) {
            this(email, password, fullName, role, city,
                    null, null, null, null, null, null, null, null, null, null, null);
        }
    }
    public record LoginRequest(String email, String password) {}

    public static class AuthFailure extends RuntimeException {
        private final int status;
        private final String code;

        public AuthFailure(int status, String code, String detail) {
            super(detail);
            this.status = status;
            this.code = code;
        }

        public int status() { return status; }
        public String code() { return code; }
    }
}
