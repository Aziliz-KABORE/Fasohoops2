package bf.fasohoops.api.auth;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.sql.Timestamp;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;
import java.util.UUID;

@Service
public class AuthService {
    private final JdbcTemplate jdbc;
    private final PasswordEncoder passwords;
    private final JwtEncoder jwtEncoder;
    private final Duration accessTtl;
    private final Duration refreshTtl;
    private final String issuer;
    private final SecureRandom random = new SecureRandom();

    public AuthService(JdbcTemplate jdbc, PasswordEncoder passwords, JwtEncoder jwtEncoder,
                       @Value("${app.security.jwt.access-token-ttl:PT15M}") Duration accessTtl,
                       @Value("${app.security.refresh-token-ttl:P30D}") Duration refreshTtl,
                       @Value("${app.security.jwt.issuer:https://api.fasohoops.bf}") String issuer) {
        this.jdbc = jdbc; this.passwords = passwords; this.jwtEncoder = jwtEncoder;
        this.accessTtl = accessTtl; this.refreshTtl = refreshTtl; this.issuer = issuer;
    }

    @Transactional
    public IssuedSession register(RegisterRequest request) {
        String email = normalizeEmail(request.email());
        UUID id = UUID.randomUUID();
        try {
            jdbc.update("INSERT INTO accounts(id,email,password_hash,full_name,role,validation_status,city) VALUES (?,?,?,?,?,'PENDING',?)",
                    id, email, passwords.encode(request.password()), request.fullName().trim(), request.role(), request.city().trim());
        } catch (DuplicateKeyException e) {
            throw new AuthFailure(409, "EMAIL_ALREADY_REGISTERED", "Cette adresse e-mail est déjà utilisée.");
        }
        Account account = account(id);
        return issue(account, UUID.randomUUID());
    }

    @Transactional
    public IssuedSession login(LoginRequest request) {
        String email = normalizeEmail(request.email());
        var rows = jdbc.query("SELECT id,email,password_hash,full_name,role,validation_status FROM accounts WHERE email=?",
                (rs, n) -> new Object[]{rs.getObject("id", UUID.class), rs.getString("email"), rs.getString("password_hash"), rs.getString("full_name"), rs.getString("role"), rs.getString("validation_status")}, email);
        if (rows.isEmpty()) throw invalidCredentials();
        Object[] row = rows.get(0);
        if (!passwords.matches(request.password(), (String) row[2])) throw invalidCredentials();
        Account account = new Account((UUID) row[0], (String) row[1], (String) row[3],
                UserRole.valueOf((String) row[4]), ValidationStatus.valueOf((String) row[5]));
        if (account.validationStatus() == ValidationStatus.REJECTED) {
            throw new AuthFailure(403, "ACCOUNT_REJECTED", "Ce compte n'est pas autorisé à se connecter.");
        }
        return issue(account, UUID.randomUUID());
    }

    @Transactional
    public IssuedSession refresh(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) return null;
        String hash = hash(rawToken);
        var rows = jdbc.query("SELECT family_id,account_id,expires_at,revoked_at FROM refresh_tokens WHERE token_hash=? FOR UPDATE",
                (rs, n) -> new Object[]{rs.getObject("family_id", UUID.class), rs.getObject("account_id", UUID.class), rs.getTimestamp("expires_at").toInstant(), rs.getTimestamp("revoked_at")}, hash);
        if (rows.isEmpty()) return null;
        Object[] row = rows.get(0);
        UUID family = (UUID) row[0];
        if (row[3] != null) {
            jdbc.update("UPDATE refresh_tokens SET revoked_at=COALESCE(revoked_at,NOW()) WHERE family_id=?", family);
            return null;
        }
        if (((Instant) row[2]).isBefore(Instant.now())) {
            jdbc.update("UPDATE refresh_tokens SET revoked_at=NOW() WHERE token_hash=?", hash);
            return null;
        }
        Account account = account((UUID) row[1]);
        if (account.validationStatus() == ValidationStatus.REJECTED) {
            jdbc.update("UPDATE refresh_tokens SET revoked_at=COALESCE(revoked_at,NOW()) WHERE family_id=?", family);
            return null;
        }
        IssuedSession next = issue(account, family);
        jdbc.update("UPDATE refresh_tokens SET revoked_at=NOW(), replaced_by=? WHERE token_hash=?", hash(next.refreshToken()), hash);
        return next;
    }

    @Transactional
    public void logout(UUID accountId, String rawToken) {
        if (rawToken == null || rawToken.isBlank()) return;
        String family = jdbc.query("SELECT family_id FROM refresh_tokens WHERE token_hash=? AND account_id=?",
                rs -> rs.next() ? rs.getString(1) : null, hash(rawToken), accountId);
        if (family != null) jdbc.update("UPDATE refresh_tokens SET revoked_at=COALESCE(revoked_at,NOW()) WHERE family_id=?", UUID.fromString(family));
    }

    public Account account(UUID id) {
        var rows = jdbc.query("SELECT id,email,full_name,role,validation_status FROM accounts WHERE id=?",
                (rs, n) -> new Account(rs.getObject("id", UUID.class), rs.getString("email"), rs.getString("full_name"),
                        UserRole.valueOf(rs.getString("role")), ValidationStatus.valueOf(rs.getString("validation_status"))), id);
        if (rows.isEmpty()) {
            // Compte absent (session/token orphelin) : réponse contrôlée, pas de 500.
            throw new AuthFailure(401, "ACCOUNT_NOT_FOUND", "Le compte associé à cette session est introuvable.");
        }
        return rows.get(0);
    }

    private IssuedSession issue(Account account, UUID family) {
        Instant now = Instant.now();
        String access = jwtEncoder.encode(JwtEncoderParameters.from(
                org.springframework.security.oauth2.jwt.JwsHeader.with(MacAlgorithm.HS256).build(),
                JwtClaimsSet.builder().issuer(issuer).subject(account.id().toString()).issuedAt(now)
                        .expiresAt(now.plus(accessTtl)).claim("role", account.role().name())
                        .claim("validationStatus", account.validationStatus().name()).build())).getTokenValue();
        byte[] bytes = new byte[32]; random.nextBytes(bytes);
        String refresh = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        jdbc.update("INSERT INTO refresh_tokens(token_hash,family_id,account_id,expires_at) VALUES (?,?,?,?)",
                hash(refresh), family, account.id(), Timestamp.from(now.plus(refreshTtl)));
        return new IssuedSession(access, refresh, account);
    }

    private String hash(String value) {
        try { return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8))); }
        catch (Exception e) { throw new IllegalStateException(e); }
    }
    private String normalizeEmail(String email) { return email.trim().toLowerCase(Locale.ROOT); }
    private AuthFailure invalidCredentials() { return new AuthFailure(401, "INVALID_CREDENTIALS", "Adresse e-mail ou mot de passe incorrect."); }

    public enum UserRole { PLAYER, COACH, GUARDIAN, CLUB, AGENT, ADMIN }
    public enum ValidationStatus { PENDING, APPROVED, REJECTED }
    public record Account(UUID id, String email, String fullName, UserRole role, ValidationStatus validationStatus) {}
    public record IssuedSession(String accessToken, String refreshToken, Account user) {}
    public record RegisterRequest(String email, String password, String fullName, String role, String city) {}
    public record LoginRequest(String email, String password) {}
    public static class AuthFailure extends RuntimeException {
        private final int status; private final String code;
        public AuthFailure(int status, String code, String detail) { super(detail); this.status=status; this.code=code; }
        public int status() { return status; } public String code() { return code; }
    }
}
