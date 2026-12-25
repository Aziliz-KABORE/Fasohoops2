package bf.fasohoops.api.auth;

import bf.fasohoops.api.common.error.GlobalExceptionHandler;
import bf.fasohoops.api.config.CorsConfig;
import bf.fasohoops.api.config.JwtConfig;
import bf.fasohoops.api.config.SecurityConfig;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Duration;
import java.util.List;
import java.util.UUID;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(AuthController.class)
@Import({SecurityConfig.class, CorsConfig.class, JwtConfig.class, GlobalExceptionHandler.class, AuthControllerTest.StubConfig.class})
@org.springframework.test.context.TestPropertySource(properties = {
        "app.security.jwt.secret=test-only-signing-secret-at-least-32-bytes-long"
})
class AuthControllerTest {

    @Autowired MockMvc mvc;
    @Autowired AuthRateLimiter rateLimiter;

    @BeforeEach
    void resetLimiter() {
        rateLimiter.reset();
    }

    @Test
    void registrationReturnsOnlyAccessTokenAndSetsHttpOnlyRefreshCookie() throws Exception {
        mvc.perform(post("/api/v1/auth/register").with(csrf()).contentType("application/json")
                        .content("""
                                {"email":"joueur@example.test","password":"strong-password-123","fullName":"Awa Sawadogo","role":"PLAYER","city":"Ouagadougou"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.accessToken").value("access.jwt"))
                .andExpect(jsonPath("$.user.validationStatus").value("NOT_APPLICABLE"))
                .andExpect(jsonPath("$.refreshToken").doesNotExist())
                .andExpect(header().string(HttpHeaders.SET_COOKIE,
                        org.hamcrest.Matchers.allOf(org.hamcrest.Matchers.containsString("refresh_token=secret-refresh"),
                                org.hamcrest.Matchers.containsString("HttpOnly"), org.hamcrest.Matchers.containsString("SameSite=Strict"),
                                org.hamcrest.Matchers.containsString("Path=/api/v1/auth"))));
    }

    @Test
    void clubRegistrationAcceptsRoleSpecificFieldsAndStartsPending() throws Exception {
        mvc.perform(post("/api/v1/auth/register").with(csrf()).contentType("application/json")
                        .content("""
                                {"email":"club@example.test","password":"strong-password-123","fullName":"AS Douanes","role":"CLUB","city":"Ouagadougou","league":"LNBB Élite","registrationNumber":"FEBBA-2026-01"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.user.role").value("CLUB"))
                .andExpect(jsonPath("$.user.validationStatus").value("PENDING"));
    }

    @Test
    void registrationRejectsAdminRoleAtValidationBoundary() throws Exception {
        mvc.perform(post("/api/v1/auth/register").with(csrf()).contentType("application/json")
                        .content("""
                                {"email":"admin@example.test","password":"strong-password-123","fullName":"Admin User","role":"ADMIN","city":"Ouagadougou"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));
    }

    @Test
    void invalidRefreshReturnsProblemDetailsAndClearsCookie() throws Exception {
        mvc.perform(post("/api/v1/auth/refresh").with(csrf()).header(HttpHeaders.ORIGIN, "http://localhost:3000"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.code").value("INVALID_REFRESH_TOKEN"))
                .andExpect(header().string(HttpHeaders.SET_COOKIE, org.hamcrest.Matchers.containsString("Max-Age=0")));
    }

    @Test
    void loginRateLimitReturns429WithRetryAfterHeader() throws Exception {
        for (int i = 0; i < 10; i++) {
            mvc.perform(post("/api/v1/auth/login").with(csrf()).contentType("application/json")
                            .content("""
                                    {"email":"joueur@example.test","password":"strong-password-123"}
                                    """))
                    .andExpect(status().isOk());
        }
        mvc.perform(post("/api/v1/auth/login").with(csrf()).contentType("application/json")
                        .content("""
                                {"email":"joueur@example.test","password":"strong-password-123"}
                                """))
                .andExpect(status().isTooManyRequests())
                .andExpect(header().exists(HttpHeaders.RETRY_AFTER))
                .andExpect(jsonPath("$.code").value("RATE_LIMIT_EXCEEDED"));
    }

    @TestConfiguration
    static class StubConfig {
        @Bean AuthRateLimiter authRateLimiter() {
            return new AuthRateLimiter(Duration.ofMinutes(1), 5, 10, 30, 5, 10, 10);
        }

        @Bean ClientIpResolver clientIpResolver() {
            return new ClientIpResolver(List.of("127.0.0.1/32", "::1/128"));
        }

        @Bean AuthService authService() {
            return new AuthService(null, null, null, null, null, null, null,
                    Duration.ofMinutes(15), Duration.ofDays(30), "https://api.fasohoops.bf") {
                @Override public IssuedSession register(RegisterRequest request, String clientIp) {
                    UserRole role = UserRole.valueOf(request.role());
                    ValidationStatus initialStatus = switch (role) {
                        case PLAYER, GUARDIAN, ADMIN -> ValidationStatus.NOT_APPLICABLE;
                        case CLUB, COACH, AGENT -> ValidationStatus.PENDING;
                    };
                    return new IssuedSession("access.jwt", "secret-refresh",
                            new Account(UUID.randomUUID(), request.email(), request.fullName(),
                                    role, initialStatus, false, false),
                            false, false, null);
                }
                @Override public IssuedSession login(LoginRequest request, String clientIp) {
                    return new IssuedSession("access.jwt", "secret-refresh",
                            new Account(UUID.randomUUID(), request.email(), "Awa Sawadogo",
                                    UserRole.PLAYER, ValidationStatus.NOT_APPLICABLE, true, false),
                            false, false, null);
                }
                @Override public IssuedSession refresh(String rawToken, String clientIp) { return null; }
            };
        }
    }
}
