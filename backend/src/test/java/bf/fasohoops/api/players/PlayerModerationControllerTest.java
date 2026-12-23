package bf.fasohoops.api.players;

import bf.fasohoops.api.common.error.GlobalExceptionHandler;
import bf.fasohoops.api.config.CorsConfig;
import bf.fasohoops.api.config.JwtConfig;
import bf.fasohoops.api.config.SecurityConfig;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(PlayerModerationController.class)
@Import({SecurityConfig.class, CorsConfig.class, JwtConfig.class, GlobalExceptionHandler.class,
        PlayerModerationControllerTest.StubConfig.class})
@TestPropertySource(properties = "app.security.jwt.secret=test-only-signing-secret-at-least-32-bytes-long")
class PlayerModerationControllerTest {
    @Autowired MockMvc mvc;
    private final UUID playerId = UUID.randomUUID();

    @Test
    void moderationRequiresAuthentication() throws Exception {
        mvc.perform(post("/api/v1/admin/players/{id}/hide", playerId).with(csrf())
                        .contentType("application/json").content("{\"reason\":\"Signalement grave\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void nonAdminCannotModerate() throws Exception {
        mvc.perform(post("/api/v1/admin/players/{id}/hide", playerId).with(csrf())
                        .with(jwt().jwt(token -> token.subject(UUID.randomUUID().toString())
                                        .claim("role", "CLUB").claim("mfa_verified", true))
                                .authorities(new SimpleGrantedAuthority("ROLE_CLUB"),
                                        new SimpleGrantedAuthority("MFA_AUTHENTICATED")))
                        .contentType("application/json").content("{\"reason\":\"Signalement grave\"}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ACCESS_DENIED"));
    }

    @Test
    void moderationIsDeniedWithExplicitProblemUntilMfaIsVerified() throws Exception {
        mvc.perform(post("/api/v1/admin/players/{id}/hide", playerId).with(csrf())
                        .with(jwt().jwt(token -> token.subject(UUID.randomUUID().toString()).claim("role", "ADMIN"))
                                .authorities(new SimpleGrantedAuthority("ROLE_ADMIN")))
                        .contentType("application/json").content("{\"reason\":\"Signalement grave\"}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("MFA_REQUIRED"));
    }

    @Test
    void verifiedMfaAdminCanMaskProfile() throws Exception {
        mvc.perform(post("/api/v1/admin/players/{id}/hide", playerId).with(csrf())
                        .with(jwt().jwt(token -> token.subject(UUID.randomUUID().toString())
                                        .claim("role", "ADMIN").claim("mfa_verified", true))
                                .authorities(new SimpleGrantedAuthority("ROLE_ADMIN"),
                                        new SimpleGrantedAuthority("MFA_AUTHENTICATED")))
                        .contentType("application/json").content("{\"reason\":\"Signalement grave\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.moderationStatus").value("HIDDEN"));
    }

    @Test
    void moderationReasonIsRequired() throws Exception {
        mvc.perform(post("/api/v1/admin/players/{id}/reject", playerId).with(csrf())
                        .with(jwt().jwt(token -> token.subject(UUID.randomUUID().toString())
                                        .claim("role", "ADMIN").claim("mfa_verified", true))
                                .authorities(new SimpleGrantedAuthority("ROLE_ADMIN"),
                                        new SimpleGrantedAuthority("MFA_AUTHENTICATED")))
                        .contentType("application/json").content("{\"reason\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));
    }

    @TestConfiguration
    static class StubConfig {
        @Bean PlayerModerationService playerModerationService() {
            return new PlayerModerationService(null) {
                @Override
                public ModerationResult hide(UUID playerId, UUID adminId, String reason) {
                    return new ModerationResult("HIDDEN");
                }
            };
        }
    }
}
