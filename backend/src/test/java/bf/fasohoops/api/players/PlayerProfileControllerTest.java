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

import java.util.List;
import java.util.UUID;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(PlayerProfileController.class)
@Import({SecurityConfig.class, CorsConfig.class, JwtConfig.class, GlobalExceptionHandler.class,
        PlayerProfileControllerTest.StubConfig.class})
@TestPropertySource(properties = "app.security.jwt.secret=test-only-signing-secret-at-least-32-bytes-long")
class PlayerProfileControllerTest {
    @Autowired MockMvc mvc;

    @Test
    void profileRequiresAuthenticationAndPlayerRole() throws Exception {
        mvc.perform(get("/api/v1/players/me"))
                .andExpect(status().isUnauthorized());

        mvc.perform(get("/api/v1/players/me")
                        .with(jwt().jwt(jwt -> jwt.subject(UUID.randomUUID().toString()).claim("role", "GUARDIAN"))
                                .authorities(new SimpleGrantedAuthority("ROLE_GUARDIAN"))))
                .andExpect(status().isForbidden());
    }

    @Test
    void playerCanReadOwnProfileWithoutPrivateAgeData() throws Exception {
        UUID playerId = UUID.randomUUID();
        mvc.perform(get("/api/v1/players/me")
                        .with(jwt().jwt(jwt -> jwt.subject(playerId.toString()).claim("role", "PLAYER"))
                                .authorities(new SimpleGrantedAuthority("ROLE_PLAYER"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.viewType").value("owner"))
                .andExpect(jsonPath("$.id").value(playerId.toString()))
                .andExpect(jsonPath("$.visibilityStatus").value("NOT_VISIBLE"))
                .andExpect(jsonPath("$.contactVisible").value(false))
                .andExpect(jsonPath("$.birthDate").doesNotExist())
                .andExpect(jsonPath("$.ageCategory").doesNotExist())
                .andExpect(jsonPath("$.email").doesNotExist());
    }

    @Test
    void playerCanUpdatePrivateProfileWithBirthDateButResponseNeverReturnsIt() throws Exception {
        UUID playerId = UUID.randomUUID();
        mvc.perform(put("/api/v1/players/me")
                        .with(csrf())
                        .with(jwt().jwt(jwt -> jwt.subject(playerId.toString()).claim("role", "PLAYER"))
                                .authorities(new SimpleGrantedAuthority("ROLE_PLAYER")))
                        .contentType("application/json")
                        .content("""
                                {"city":"Banfora","birthDate":"2005-03-14","bio":"Meneur",
                                 "position":"POINT_GUARD","heightCm":180,
                                 "level":"INTERMEDIAIRE","visibilityRequested":true,
                                 "goals":["Progression"]}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.position").value("POINT_GUARD"))
                .andExpect(jsonPath("$.visibilityRequested").value(true))
                .andExpect(jsonPath("$.goals[0]").value("Progression"))
                .andExpect(jsonPath("$.birthDate").doesNotExist())
                .andExpect(jsonPath("$.ageCategory").doesNotExist());
    }

    @Test
    void invalidProfileValuesReturnProblemDetails() throws Exception {
        mvc.perform(put("/api/v1/players/me")
                        .with(csrf())
                        .with(jwt().jwt(jwt -> jwt.subject(UUID.randomUUID().toString()).claim("role", "PLAYER"))
                                .authorities(new SimpleGrantedAuthority("ROLE_PLAYER")))
                        .contentType("application/json")
                        .content("{\"city\":\"Banfora\",\"position\":\"UNKNOWN\",\"heightCm\":70}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));
    }

    @Test
    void playerCanRequestProfileReviewOnlyWithReason() throws Exception {
        UUID playerId = UUID.randomUUID();
        mvc.perform(post("/api/v1/players/me/review-requests")
                        .with(csrf())
                        .with(jwt().jwt(jwt -> jwt.subject(playerId.toString()).claim("role", "PLAYER"))
                                .authorities(new SimpleGrantedAuthority("ROLE_PLAYER")))
                        .contentType("application/json")
                        .content("{\"reason\":\"Demande de réexamen\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.moderationStatus").value("APPEAL_REQUESTED"));

        mvc.perform(post("/api/v1/players/me/review-requests")
                        .with(csrf())
                        .with(jwt().jwt(jwt -> jwt.subject(playerId.toString()).claim("role", "PLAYER"))
                                .authorities(new SimpleGrantedAuthority("ROLE_PLAYER")))
                        .contentType("application/json")
                        .content("{\"reason\":\"\"}"))
                .andExpect(status().isBadRequest());
    }

    @TestConfiguration
    static class StubConfig {
        @Bean PlayerProfileService playerProfileService() {
            return new PlayerProfileService(null, null) {
                @Override
                public ProfileView getOwnProfile(UUID id) {
                    return new ProfileView("owner", id.toString(), "Joueur Test", "NOT_VISIBLE",
                            "PENDING", "PUBLISHED", List.of("EMAIL_VERIFICATION_REQUIRED",
                            "VISIBILITY_ELIGIBILITY_NOT_ESTABLISHED"), false, null, false,
                            false, false, "POINT_GUARD", "AVANCE", 180, "Ouagadougou", "",
                            List.of());
                }

                @Override
                public ProfileView updateOwnProfile(UUID id, UpdateProfile request) {
                    return new ProfileView("owner", id.toString(), "Joueur Test", "NOT_VISIBLE",
                            "PENDING", "PUBLISHED", List.of("EMAIL_VERIFICATION_REQUIRED",
                            "VISIBILITY_ELIGIBILITY_NOT_ESTABLISHED"), false, null, false,
                            false, request.visibilityRequested(), request.position(), request.level(),
                            request.heightCm(), request.city(), request.bio(),
                            request.goals() == null ? List.of() : request.goals());
                }
            };
        }

        @Bean PlayerModerationService playerModerationService() {
            return new PlayerModerationService(null) {
                @Override
                public ModerationResult requestAppeal(UUID playerId, UUID actorId, String reason) {
                    return new ModerationResult("APPEAL_REQUESTED");
                }
            };
        }
    }
}
