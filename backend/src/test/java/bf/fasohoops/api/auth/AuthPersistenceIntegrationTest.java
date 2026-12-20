package bf.fasohoops.api.auth;

import bf.fasohoops.api.PostgresTestContainerConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.resttestclient.autoconfigure.AutoConfigureTestRestTemplate;
import org.springframework.boot.resttestclient.TestRestTemplate;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import java.util.UUID;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

/** Exercises account persistence and refresh-token rotation against a real PostgreSQL database. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@AutoConfigureTestRestTemplate
@ActiveProfiles("test")
@Import(PostgresTestContainerConfiguration.class)
class AuthPersistenceIntegrationTest {
    @Autowired AuthService auth;
    @Autowired JdbcTemplate jdbc;
    @Autowired TestRestTemplate http;
    @LocalServerPort int port;

    @Test
    void registrationLoginRefreshReuseRevocationAndLogoutPersistCorrectly() {
        String email = "auth-" + UUID.randomUUID() + "@example.test";
        AuthService.Account registered = null;
        try {
            var session = auth.register(new AuthService.RegisterRequest(email.toUpperCase(), "correct-horse-battery-42",
                    "Awa Sawadogo", "PLAYER", "Ouagadougou"));
            registered = session.user();

            assertEquals(email, registered.email());
            assertEquals(AuthService.ValidationStatus.PENDING, registered.validationStatus());
            assertFalse(session.refreshToken().isBlank());
            String storedHash = jdbc.queryForObject("SELECT password_hash FROM accounts WHERE id=?", String.class, registered.id());
            assertTrue(storedHash.startsWith("{argon2}"), "New passwords must use Argon2id by default.");
            assertNotEquals(session.refreshToken(), jdbc.queryForObject(
                    "SELECT token_hash FROM refresh_tokens WHERE account_id=?", String.class, registered.id()));

            var duplicate = assertThrows(AuthService.AuthFailure.class, () -> auth.register(
                    new AuthService.RegisterRequest(email, "correct-horse-battery-42", "Awa Sawadogo", "PLAYER", "Ouagadougou")));
            assertEquals(409, duplicate.status());
            var wrongPassword = assertThrows(AuthService.AuthFailure.class, () -> auth.login(
                    new AuthService.LoginRequest(email, "incorrect-password")));
            assertEquals(401, wrongPassword.status());

            var loggedIn = auth.login(new AuthService.LoginRequest(email.toUpperCase(), "correct-horse-battery-42"));
            assertEquals(registered.id(), loggedIn.user().id());

            String legacyHash = "{bcrypt}" + new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder(12)
                    .encode("correct-horse-battery-42");
            jdbc.update("UPDATE accounts SET password_hash=? WHERE id=?", legacyHash, registered.id());
            assertEquals(registered.id(), auth.login(new AuthService.LoginRequest(email, "correct-horse-battery-42")).user().id(),
                    "Existing BCrypt cost 12 hashes must remain verifiable during migration.");

            var rotated = auth.refresh(session.refreshToken());
            assertNotNull(rotated);
            assertNotEquals(session.refreshToken(), rotated.refreshToken());

            // Reuse of a rotated token revokes its complete token family.
            assertNull(auth.refresh(session.refreshToken()));
            assertNull(auth.refresh(rotated.refreshToken()));

            var logoutSession = auth.login(new AuthService.LoginRequest(email, "correct-horse-battery-42"));
            auth.logout(registered.id(), logoutSession.refreshToken());
            assertNull(auth.refresh(logoutSession.refreshToken()));
        } finally {
            if (registered != null) jdbc.update("DELETE FROM accounts WHERE id=?", registered.id());
        }
    }

    @Test
    void rejectedAccountsCannotLoginOrRefreshAnExistingSession() {
        String email = "rejected-" + UUID.randomUUID() + "@example.test";
        AuthService.Account account = null;
        try {
            var session = auth.register(new AuthService.RegisterRequest(email, "correct-horse-battery-42",
                    "Awa Sawadogo", "PLAYER", "Ouagadougou"));
            account = session.user();
            jdbc.update("UPDATE accounts SET validation_status='REJECTED' WHERE id=?", account.id());

            var loginFailure = assertThrows(AuthService.AuthFailure.class, () -> auth.login(
                    new AuthService.LoginRequest(email, "correct-horse-battery-42")));
            assertEquals(403, loginFailure.status());
            assertEquals("ACCOUNT_REJECTED", loginFailure.code());
            assertNull(auth.refresh(session.refreshToken()));
            assertEquals(1, jdbc.queryForObject("SELECT count(*) FROM refresh_tokens WHERE account_id=? AND revoked_at IS NOT NULL", Integer.class, account.id()));
        } finally {
            if (account != null) jdbc.update("DELETE FROM accounts WHERE id=?", account.id());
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
            assertEquals("PENDING", ((Map<?, ?>) registered.getBody().get("user")).get("validationStatus"));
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
}
