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
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.util.UUID;

import static org.springframework.security.core.authority.AuthorityUtils.createAuthorityList;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(PlayerProfileController.class)
@TestPropertySource(properties = "app.security.jwt.secret=test-only-signing-secret-at-least-32-bytes-long")
@Import({SecurityConfig.class, CorsConfig.class, JwtConfig.class, GlobalExceptionHandler.class,
        PlayerProfileControllerTest.StubConfig.class})
class PlayerProfileControllerTest {
    @Autowired MockMvc mvc;

    @Test
    void profileRequiresAuthenticationAndPlayerRole() throws Exception {
        mvc.perform(get("/api/v1/players/me")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/v1/players/me")
                        .with(jwt().jwt(jwt -> jwt.subject(UUID.randomUUID().toString()).claim("role", "GUARDIAN"))
                                .authorities(createAuthorityList("ROLE_GUARDIAN"))) )
                .andExpect(status().isForbidden());
    }

    @Test
    void playerCanReadAndUpdateTheirPrivateProfile() throws Exception {
        UUID playerId = UUID.randomUUID();
        mvc.perform(get("/api/v1/players/me")
                        .with(jwt().jwt(jwt -> jwt.subject(playerId.toString()).claim("role", "PLAYER"))
                                .authorities(createAuthorityList("ROLE_PLAYER"))) )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(playerId.toString()))
                .andExpect(jsonPath("$.fullName").value("Joueur Test"));

        mvc.perform(put("/api/v1/players/me")
                        .with(csrf())
                        .with(jwt().jwt(jwt -> jwt.subject(playerId.toString()).claim("role", "PLAYER"))
                                .authorities(createAuthorityList("ROLE_PLAYER")))
                        .contentType("application/json")
                        .content("""
                                {"city":"Banfora","birthDate":"2005-03-14","bio":"Meneur",
                                 "position":"POINT_GUARD","heightCm":180,"weightKg":72,
                                 "level":"INTERMEDIAIRE","ageCategory":"U20","nationality":"Burkinabè"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.position").value("POINT_GUARD"))
                .andExpect(jsonPath("$.birthDate").value("2005-03-14"));
    }

    @Test
    void invalidProfileValuesReturnProblemDetails() throws Exception {
        mvc.perform(put("/api/v1/players/me")
                        .with(csrf())
                        .with(jwt().jwt(jwt -> jwt.subject(UUID.randomUUID().toString()).claim("role", "PLAYER"))
                                .authorities(createAuthorityList("ROLE_PLAYER")))
                        .contentType("application/json")
                        .content("{\"city\":\"Banfora\",\"position\":\"UNKNOWN\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));
    }

    @TestConfiguration
    static class StubConfig {
        @Bean PlayerProfileService playerProfileService() {
            return new PlayerProfileService(null, null) {
                @Override
                public PlayerProfile getOwnProfile(UUID playerId) {
                    return new PlayerProfile(playerId, "Joueur Test", "Banfora", null, null, null,
                            null, null, null, null, false, null, null);
                }

                @Override
                public PlayerProfile updateOwnProfile(UUID playerId, UpdatePlayerProfile request) {
                    return new PlayerProfile(playerId, "Joueur Test", request.city(), request.birthDate(), request.bio(),
                            request.position(), request.heightCm(), request.weightKg(), request.level(),
                            request.ageCategory(), false, null, request.nationality());
                }
            };
        }
    }
}
