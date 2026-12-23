package bf.fasohoops.api.auth;

import bf.fasohoops.api.PostgresTestContainerConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.resttestclient.TestRestTemplate;
import org.springframework.boot.resttestclient.autoconfigure.AutoConfigureTestRestTemplate;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

import static org.junit.jupiter.api.Assertions.*;

/** Exercises account persistence, refresh rotation, lifecycle, cooldown, and MFA against PostgreSQL. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@AutoConfigureTestRestTemplate
@ActiveProfiles("test")
@Import({PostgresTestContainerConfiguration.class, AuthPersistenceIntegrationTest.TokenCaptureConfig.class})
class AuthPersistenceIntegrationTest {

    @Autowired AuthService auth;
    @Autowired TotpService totp;
    @Autowired RefreshTokenCleanupJob cleanupJob;
    @Autowired JdbcTemplate jdbc;
    @Autowired TestRestTemplate http;
    @Autowired TokenCapturePort capturedTokens;
    @LocalServerPort int port;

    @Test
    void registrationLoginRefreshReuseRevocationAndLogoutPersistCorrectly() {
        String email = "auth-" + UUID.randomUUID() + "@example.test";
        AuthService.Account registered = null;
        try {
            var session = auth.register(new AuthService.RegisterRequest(email.toUpperCase(), "correct-horse-battery-42",
                    "Awa Sawadogo", "PLAYER", "Ouagadougou"), "127.0.0.1");
            registered = session.user();

            assertEquals(email, registered.email());
            assertEquals(AuthService.ValidationStatus.NOT_APPLICABLE, registered.validationStatus());
            assertFalse(registered.emailVerified());
            assertFalse(session.refreshToken().isBlank());
            String storedHash = jdbc.queryForObject("SELECT password_hash FROM accounts WHERE id=?", String.class, registered.id());
            assertTrue(storedHash.startsWith("{argon2}"), "New passwords must use Argon2id by default.");
            assertNotEquals(session.refreshToken(), jdbc.queryForObject(
                    "SELECT token_hash FROM refresh_tokens WHERE account_id=?", String.class, registered.id()));

            var duplicate = assertThrows(AuthService.AuthFailure.class, () -> auth.register(
                    new AuthService.RegisterRequest(email, "correct-horse-battery-42", "Awa Sawadogo", "PLAYER", "Ouagadougou"), "127.0.0.1"));
            assertEquals(409, duplicate.status());
            var wrongPassword = assertThrows(AuthService.AuthFailure.class, () -> auth.login(
                    new AuthService.LoginRequest(email, "incorrect-password"), "127.0.0.1"));
            assertEquals(401, wrongPassword.status());

            var loggedIn = auth.login(new AuthService.LoginRequest(email.toUpperCase(), "correct-horse-battery-42"), "127.0.0.1");
            assertEquals(registered.id(), loggedIn.user().id());

            String legacyHash = "{bcrypt}" + new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder(12)
                    .encode("correct-horse-battery-42");
            jdbc.update("UPDATE accounts SET password_hash=? WHERE id=?", legacyHash, registered.id());
            assertEquals(registered.id(), auth.login(new AuthService.LoginRequest(email, "correct-horse-battery-42"), "127.0.0.1").user().id(),
                    "Existing BCrypt cost 12 hashes must remain verifiable during migration.");

            var rotated = auth.refresh(session.refreshToken(), "127.0.0.1");
            assertNotNull(rotated);
            assertNotEquals(session.refreshToken(), rotated.refreshToken());

            // Reuse of a rotated token revokes its complete token family.
            assertNull(auth.refresh(session.refreshToken(), "127.0.0.1"));
            assertNull(auth.refresh(rotated.refreshToken(), "127.0.0.1"));

            var logoutSession = auth.login(new AuthService.LoginRequest(email, "correct-horse-battery-42"), "127.0.0.1");
            auth.logout(registered.id(), logoutSession.refreshToken(), "127.0.0.1");
            assertNull(auth.refresh(logoutSession.refreshToken(), "127.0.0.1"));
        } finally {
            if (registered != null) jdbc.update("DELETE FROM accounts WHERE id=?", registered.id());
        }
    }

    @Test
    void progressiveCooldownAccountStatusEmailVerifyPasswordResetAndMfaWorkEndToEnd() {
        String email = "club-" + UUID.randomUUID() + "@example.test";
        AuthService.Account club = null;
        try {
            // 1. Register CLUB -> requires MFA enrollment
            var reg = auth.register(new AuthService.RegisterRequest(email, "correct-horse-battery-42",
                    "ASFA Yennega", "CLUB", "Ouagadougou"), "127.0.0.1");
            club = reg.user();
            assertEquals(AuthService.ValidationStatus.PENDING, club.validationStatus());
            final UUID clubId = club.id();
            assertTrue(reg.mfaEnrollmentRequired());
            assertNull(reg.refreshToken());

            // 2. Verify email token (single-use)
            String verifyToken = capturedTokens.verificationTokens.get(email);
            assertNotNull(verifyToken);
            auth.verifyEmail(verifyToken, "127.0.0.1");
            assertTrue(auth.account(clubId).emailVerified());
            assertThrows(AuthService.AuthFailure.class, () -> auth.verifyEmail(verifyToken, "127.0.0.1"));

            // 3. Enroll & confirm MFA TOTP
            var enrolled = auth.enrollMfa(clubId, "127.0.0.1");
            assertEquals(8, enrolled.backupCodes().size());
            String code = totp.generateCurrentCode(enrolled.secret());
            var confirmed = auth.confirmMfa(clubId, code, "127.0.0.1");
            assertNotNull(confirmed.refreshToken());
            assertTrue(confirmed.user().mfaEnabled());

            // Mandatory MFA cannot be disabled by CLUB
            var disableDenied = assertThrows(AuthService.AuthFailure.class,
                    () -> auth.disableMfa(clubId, "correct-horse-battery-42", code, "127.0.0.1"));
            assertEquals(403, disableDenied.status());

            // 4. Login issues MFA challenge, backup code completes login once
            var challenge = auth.login(new AuthService.LoginRequest(email, "correct-horse-battery-42"), "127.0.0.1");
            assertTrue(challenge.mfaRequired());
            assertNotNull(challenge.mfaChallengeToken());
            String backup = enrolled.backupCodes().get(0);
            var mfaDone = auth.verifyMfaChallenge(challenge.mfaChallengeToken(), null, backup, "127.0.0.1");
            assertNotNull(mfaDone.accessToken());
            assertNotNull(mfaDone.refreshToken());
            // Replaying consumed challenge fails
            assertThrows(AuthService.AuthFailure.class,
                    () -> auth.verifyMfaChallenge(challenge.mfaChallengeToken(), null, enrolled.backupCodes().get(1), "127.0.0.1"));

            // 5. Progressive cooldown after 5 failures blocks even correct password temporarily
            for (int i = 0; i < 5; i++) {
                assertThrows(AuthService.AuthFailure.class,
                        () -> auth.login(new AuthService.LoginRequest(email, "wrong-password-123"), "127.0.0.1"));
            }
            var cooldownErr = assertThrows(AuthService.AuthFailure.class,
                    () -> auth.login(new AuthService.LoginRequest(email, "correct-horse-battery-42"), "127.0.0.1"));
            assertEquals("INVALID_CREDENTIALS", cooldownErr.code());

            // Clear cooldown and test password reset revokes refresh tokens
            jdbc.update("UPDATE accounts SET locked_until=NULL, failed_login_attempts=0 WHERE id=?", club.id());
            auth.requestPasswordReset(email, "127.0.0.1");
            String resetToken = capturedTokens.resetTokens.get(email);
            assertNotNull(resetToken);
            auth.resetPassword(resetToken, "new-secure-horse-99", "127.0.0.1");
            assertNull(auth.refresh(mfaDone.refreshToken(), "127.0.0.1"));

            // 6. REJECTED account cannot log in
            jdbc.update("UPDATE accounts SET validation_status='REJECTED' WHERE id=?", club.id());
            var rejectedErr = assertThrows(AuthService.AuthFailure.class,
                    () -> auth.login(new AuthService.LoginRequest(email, "new-secure-horse-99"), "127.0.0.1"));
            assertEquals(403, rejectedErr.status());

            // 7. Cleanup job purges old expired tokens
            jdbc.update("UPDATE refresh_tokens SET expires_at=NOW() - INTERVAL '10 days' WHERE account_id=?", club.id());
            assertTrue(cleanupJob.purgeExpiredAndRevoked() >= 1);

            Integer auditCount = jdbc.queryForObject(
                    "SELECT COUNT(*) FROM auth_audit_logs WHERE account_id=?", Integer.class, club.id());
            assertTrue(auditCount != null && auditCount >= 5);
        } finally {
            if (club != null) jdbc.update("DELETE FROM accounts WHERE id=?", club.id());
        }
    }

    @Test
    void browserAuthFlowConnectsCsrfRegistrationRefreshMeAndLogoutOverHttp() {
        String email = "http-auth-" + UUID.randomUUID() + "@example.test";
        String base = "http://localhost:" + port + "/api/v1/auth";
        try {
            ResponseEntity<Map> csrf = http.getForEntity(base + "/csrf", Map.class);
            assertEquals(200, csrf.getStatusCode().value());
            String csrfCookie = cookiePair(csrf.getHeaders(), "XSRF-TOKEN");
            String csrfToken = (String) csrf.getBody().get("token");
            assertEquals(csrfCookie.substring("XSRF-TOKEN=".length()), csrfToken,
                    "The JSON bootstrap token must match the browser-readable CSRF cookie.");

            HttpHeaders registerHeaders = new HttpHeaders();
            registerHeaders.setContentType(MediaType.APPLICATION_JSON);
            registerHeaders.set("X-XSRF-TOKEN", csrfToken);
            registerHeaders.add(HttpHeaders.COOKIE, csrfCookie);
            ResponseEntity<Map> registered = http.exchange(base + "/register", HttpMethod.POST,
                    new HttpEntity<>(Map.of("email", email, "password", "correct-horse-battery-42",
                            "fullName", "Bintou Traore", "role", "PLAYER", "city", "Bobo-Dioulasso"), registerHeaders), Map.class);
            assertEquals(201, registered.getStatusCode().value(), registered.toString());
            assertEquals("NOT_APPLICABLE", ((Map<?, ?>) registered.getBody().get("user")).get("validationStatus"));
            String refreshCookie = cookiePair(registered.getHeaders(), "refresh_token");
            assertTrue(setCookie(registered.getHeaders(), "refresh_token").toLowerCase().contains("httponly"));

            HttpHeaders loginHeaders = new HttpHeaders();
            loginHeaders.setContentType(MediaType.APPLICATION_JSON);
            loginHeaders.set("X-XSRF-TOKEN", csrfToken);
            loginHeaders.add(HttpHeaders.COOKIE, csrfCookie);
            ResponseEntity<Map> loggedIn = http.exchange(base + "/login", HttpMethod.POST,
                    new HttpEntity<>(Map.of("email", email, "password", "correct-horse-battery-42"), loginHeaders), Map.class);
            assertEquals(200, loggedIn.getStatusCode().value());
            assertEquals(email, ((Map<?, ?>) loggedIn.getBody().get("user")).get("email"));

            String accessToken = (String) loggedIn.getBody().get("accessToken");
            HttpHeaders identityHeaders = new HttpHeaders();
            identityHeaders.setBearerAuth(accessToken);
            ResponseEntity<Map> identity = http.exchange(base + "/me", HttpMethod.GET, new HttpEntity<>(identityHeaders), Map.class);
            assertEquals(200, identity.getStatusCode().value());
            assertEquals(email, identity.getBody().get("email"));

            HttpHeaders refreshHeaders = new HttpHeaders();
            refreshHeaders.set("X-XSRF-TOKEN", csrfToken);
            refreshHeaders.set(HttpHeaders.ORIGIN, "http://localhost:3000");
            refreshHeaders.add(HttpHeaders.COOKIE, csrfCookie + "; " + refreshCookie);
            ResponseEntity<Map> refreshed = http.exchange(base + "/refresh", HttpMethod.POST,
                    new HttpEntity<>(refreshHeaders), Map.class);
            assertEquals(200, refreshed.getStatusCode().value());
            String refreshedToken = (String) refreshed.getBody().get("accessToken");
            String rotatedCookie = cookiePair(refreshed.getHeaders(), "refresh_token");
            assertNotEquals(refreshCookie, rotatedCookie);

            HttpHeaders logoutHeaders = new HttpHeaders();
            logoutHeaders.setBearerAuth(refreshedToken);
            logoutHeaders.set("X-XSRF-TOKEN", csrfToken);
            logoutHeaders.set(HttpHeaders.ORIGIN, "http://localhost:3000");
            logoutHeaders.add(HttpHeaders.COOKIE, csrfCookie + "; " + rotatedCookie);
            ResponseEntity<Void> logout = http.exchange(base + "/logout", HttpMethod.POST,
                    new HttpEntity<>(logoutHeaders), Void.class);
            assertEquals(204, logout.getStatusCode().value());
        } finally {
            jdbc.update("DELETE FROM accounts WHERE email=?", email);
        }
    }

    private String cookiePair(HttpHeaders headers, String name) {
        return setCookie(headers, name).split(";", 2)[0];
    }

    private String setCookie(HttpHeaders headers, String name) {
        return headers.getOrEmpty(HttpHeaders.SET_COOKIE).stream().filter(value -> value.startsWith(name + "="))
                .findFirst().orElseThrow(() -> new AssertionError("Missing Set-Cookie for " + name));
    }

    static class TokenCapturePort implements AuthTokenNotificationPort {
        final Map<String, String> verificationTokens = new ConcurrentHashMap<>();
        final Map<String, String> resetTokens = new ConcurrentHashMap<>();

        @Override public void sendEmailVerification(UUID accountId, String email, String rawToken, Instant expiresAt) {
            verificationTokens.put(email, rawToken);
        }

        @Override public void sendPasswordReset(UUID accountId, String email, String rawToken, Instant expiresAt) {
            resetTokens.put(email, rawToken);
        }
    }

    @TestConfiguration
    static class TokenCaptureConfig {
        @Bean @Primary TokenCapturePort tokenCapturePort() {
            return new TokenCapturePort();
        }
    }
}
