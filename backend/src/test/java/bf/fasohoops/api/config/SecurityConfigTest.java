package bf.fasohoops.api.config;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.http.HttpHeaders;
import jakarta.servlet.http.Cookie;
import org.springframework.security.oauth2.jwt.Jwt;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;

@WebMvcTest(controllers = {SecurityProbeController.class, CsrfController.class})
@Import({SecurityConfig.class, CorsConfig.class, JwtConfig.class})
@ActiveProfiles("security-probe")
@org.springframework.test.context.TestPropertySource(properties = {
        "app.security.jwt.secret=test-only-signing-secret-at-least-32-bytes-long"
})
@DisplayName("SecurityConfig public endpoint policy")
class SecurityConfigTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    @DisplayName("Only registration and login are public auth routes")
    void onlyRegistrationAndLoginArePublic() throws Exception {
        mockMvc.perform(post("/api/v1/auth/register").with(csrf()))
                .andExpect(status().isNoContent());
        mockMvc.perform(post("/api/v1/auth/login").with(csrf()))
                .andExpect(status().isNoContent());
    }

    @Test
    @DisplayName("Identity and logout require authentication; refresh uses CSRF-protected cookie auth")
    void sensitiveAuthRoutesUseTheExpectedCredential() throws Exception {
        mockMvc.perform(get("/api/v1/auth/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith("application/problem+json"))
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
        mockMvc.perform(post("/api/v1/auth/refresh").with(csrf())
                        .header(HttpHeaders.ORIGIN, "http://localhost:3000"))
                .andExpect(status().isNoContent());
        mockMvc.perform(post("/api/v1/auth/logout").with(csrf())
                        .header(HttpHeaders.ORIGIN, "http://localhost:3000"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    @DisplayName("State-changing public auth routes still require a CSRF token")
    void publicMutationRequiresCsrfToken() throws Exception {
        mockMvc.perform(post("/api/v1/auth/login"))
                .andExpect(status().isForbidden());
        mockMvc.perform(post("/api/v1/auth/refresh")
                        .header(HttpHeaders.ORIGIN, "http://localhost:3000"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Cookie auth routes reject a missing Origin")
    void cookieAuthRouteRejectsMissingOrigin() throws Exception {
        mockMvc.perform(post("/api/v1/auth/refresh").with(csrf()))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ORIGIN_NOT_ALLOWED"));
    }

    @Test
    @DisplayName("CORS rejects an unconfigured Origin")
    void corsRejectsUnconfiguredOrigin() throws Exception {
        mockMvc.perform(post("/api/v1/auth/refresh").with(csrf())
                        .header(HttpHeaders.ORIGIN, "https://attacker.example"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("The CSRF bootstrap endpoint issues a token cookie")
    void csrfBootstrapIssuesCookie() throws Exception {
        mockMvc.perform(get("/api/v1/auth/csrf"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(header().string(HttpHeaders.SET_COOKIE,
                        org.hamcrest.Matchers.containsString("XSRF-TOKEN=")))
                .andExpect(result -> {
                    Cookie cookie = result.getResponse().getCookie("XSRF-TOKEN");
                    assertNotNull(cookie);
                    assertFalse(cookie.isHttpOnly());
                    assertEquals("Strict", cookie.getAttribute("SameSite"));
                });
    }

    @Test
    @DisplayName("CORS allows the configured Vite origin and CSRF header")
    void corsAllowsDevelopmentOriginAndCsrfHeader() throws Exception {
        mockMvc.perform(options("/api/v1/auth/login")
                        .header(HttpHeaders.ORIGIN, "http://localhost:3000")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_HEADERS,
                                "Content-Type, X-XSRF-TOKEN"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN,
                        "http://localhost:3000"))
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_HEADERS,
                        org.hamcrest.Matchers.containsString("X-XSRF-TOKEN")));
    }

    @Test
    @DisplayName("Only APPROVED accounts receive the backend approval authority")
    void approvalStatusBecomesAnExplicitAuthority() {
        var converter = new SecurityConfig().jwtAuthenticationConverter();
        var pending = Jwt.withTokenValue("pending-token").header("alg", "none")
                .claim("role", "CLUB").claim("validation_status", "PENDING").build();
        var notApplicable = Jwt.withTokenValue("not-applicable-token").header("alg", "none")
                .claim("role", "PLAYER").claim("validation_status", "NOT_APPLICABLE").build();
        var approved = Jwt.withTokenValue("approved-token").header("alg", "none")
                .claim("role", "CLUB").claim("validation_status", "APPROVED").build();

        var pendingAuthorities = converter.convert(pending).getAuthorities();
        var notApplicableAuthorities = converter.convert(notApplicable).getAuthorities();
        var approvedAuthorities = converter.convert(approved).getAuthorities();

        assertFalse(pendingAuthorities.stream().anyMatch(authority -> authority.getAuthority().equals("ACCOUNT_APPROVED")));
        assertFalse(notApplicableAuthorities.stream().anyMatch(authority -> authority.getAuthority().equals("ACCOUNT_APPROVED")));
        assertTrue(approvedAuthorities.stream().anyMatch(authority -> authority.getAuthority().equals("ACCOUNT_APPROVED")));
    }

    @Test
    @DisplayName("Only a verified MFA claim grants the moderation authority")
    void verifiedMfaBecomesAnExplicitAuthority() {
        var converter = new SecurityConfig().jwtAuthenticationConverter();
        var unverified = Jwt.withTokenValue("unverified-token").header("alg", "none")
                .claim("role", "ADMIN").claim("mfa_verified", false).build();
        var verified = Jwt.withTokenValue("verified-token").header("alg", "none")
                .claim("role", "ADMIN").claim("mfa_verified", true).build();

        assertFalse(converter.convert(unverified).getAuthorities().stream()
                .anyMatch(authority -> authority.getAuthority().equals("MFA_AUTHENTICATED")));
        assertTrue(converter.convert(verified).getAuthorities().stream()
                .anyMatch(authority -> authority.getAuthority().equals("MFA_AUTHENTICATED")));
    }
}
