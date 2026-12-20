package bf.fasohoops.api.auth;

import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;

import java.time.Duration;
import java.util.Collections;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class AuthServiceTest {
    private final JdbcTemplate jdbc = mock(JdbcTemplate.class);
    private final PasswordEncoder passwords = mock(PasswordEncoder.class);
    private final JwtEncoder jwtEncoder = mock(JwtEncoder.class);
    private final AuthService auth = new AuthService(jdbc, passwords, jwtEncoder,
            mock(PasswordPolicyValidator.class), mock(TotpService.class),
            mock(AuthTokenNotificationPort.class), mock(AuthAuditService.class),
            Duration.ofMinutes(15), Duration.ofDays(30), "https://api.fasohoops.bf");

    @Test
    @SuppressWarnings("unchecked")
    void rejectedAccountIsDeniedAfterValidPasswordWithoutIssuingTokens() {
        UUID id = UUID.randomUUID();
        String email = "rejected@example.test";
        when(jdbc.query(any(String.class), any(RowMapper.class), eq(email))).thenReturn(Collections.singletonList(new Object[]{
                id, email, "{argon2}hash", "Joueur Refusé", "PLAYER", "REJECTED", false, false, 0, null
        }));
        when(passwords.matches("correct-password", "{argon2}hash")).thenReturn(true);

        AuthService.AuthFailure failure = assertThrows(AuthService.AuthFailure.class,
                () -> auth.login(new AuthService.LoginRequest(email, "correct-password"), "198.51.100.10"));

        assertEquals(403, failure.status());
        assertEquals("ACCOUNT_REJECTED", failure.code());
    }
}
