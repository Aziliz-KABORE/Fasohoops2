package bf.fasohoops.api.stats;

import bf.fasohoops.api.admin.AdminValidationController;
import bf.fasohoops.api.auth.ClientIpResolver;
import bf.fasohoops.api.config.CorsConfig;
import bf.fasohoops.api.config.JwtConfig;
import bf.fasohoops.api.config.SecurityConfig;
import bf.fasohoops.api.messaging.MessagingController;
import bf.fasohoops.api.players.PlayersDirectoryController;
import bf.fasohoops.api.players.PlayersDirectoryService;
import bf.fasohoops.api.privacy.MinorPrivacyPolicy;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {
        StatsController.class,
        PlayersDirectoryController.class,
        AdminValidationController.class,
        MessagingController.class
})
@Import({SecurityConfig.class, CorsConfig.class, JwtConfig.class, MinorPrivacyPolicy.class, ClientIpResolver.class})
@ActiveProfiles("security-probe")
@TestPropertySource(properties = {
        "app.security.jwt.secret=test-only-signing-secret-at-least-32-bytes-long"
})
@DisplayName("Dynamic Stats, Directory Privacy, Admin Validation & Messaging Security")
class PlatformDomainControllersSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private StatsService statsService;

    @MockitoBean
    private PlayersDirectoryService directoryService;

    @MockitoBean
    private JdbcTemplate jdbcTemplate;

    @Test
    @DisplayName("GET /api/v1/stats/overview returns live aggregated statistics anonymously")
    void statsOverviewPublicAndDynamic() throws Exception {
        when(statsService.getOverview()).thenReturn(new PlatformStatsDto(
                42, 18, 6, 4, 2, 5, 3, 7, 5, 11,
                List.of(new PlatformStatsDto.CityTalentStat("Ouagadougou", 20, 4, 48)),
                List.of(new PlatformStatsDto.CategoryCount("POINT_GUARD", 12)),
                List.of(new PlatformStatsDto.CategoryCount("PRO", 8)),
                List.of(),
                Instant.now()
        ));

        mockMvc.perform(get("/api/v1/stats/overview"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalPlayers").value(42))
                .andExpect(jsonPath("$.approvedClubs").value(6))
                .andExpect(jsonPath("$.byCity[0].city").value("Ouagadougou"))
                .andExpect(jsonPath("$.generatedAt").isNotEmpty());
    }

    @Test
    @DisplayName("GET /api/v1/players allows anonymous public search without private data")
    void playersDirectoryPublic() throws Exception {
        when(directoryService.searchPlayers(any(), any(), any(), any(), any(), any(), any()))
                .thenReturn(bf.fasohoops.api.common.pagination.PageResponse.of(
                        new org.springframework.data.domain.PageImpl<>(List.of(
                                new PlayersDirectoryService.PlayerDirectorySummary(
                                        UUID.randomUUID().toString(),
                                        "Koné T.",
                                        "Koné T.",
                                        "POWER_FORWARD",
                                        "PRO",
                                        201,
                                        "Ouagadougou",
                                        null,
                                        true,
                                        false,
                                        null,
                                        null,
                                        null,
                                        null
                                )
                        ))));

        mockMvc.perform(get("/api/v1/players"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].displayName").value("Koné T."))
                .andExpect(jsonPath("$.content[0].birthDate").doesNotExist());
    }

    @Test
    @DisplayName("Admin validation endpoints strictly enforce ADMIN role + MFA_AUTHENTICATED")
    void adminValidationsRequireAdminAndMfa() throws Exception {
        UUID accountId = UUID.randomUUID();

        mockMvc.perform(get("/api/v1/admin/validations"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/v1/admin/validations/{id}/approve", accountId)
                        .with(csrf())
                        .with(jwt().jwt(j -> j.subject(UUID.randomUUID().toString()).claim("role", "CLUB"))
                                .authorities(new SimpleGrantedAuthority("ROLE_CLUB"))))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/v1/admin/validations/{id}/approve", accountId)
                        .with(csrf())
                        .with(jwt().jwt(j -> j.subject(UUID.randomUUID().toString()).claim("role", "ADMIN").claim("mfa_verified", false))
                                .authorities(new SimpleGrantedAuthority("ROLE_ADMIN"))))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/admin/validations/analytics")
                        .with(jwt().jwt(j -> j.subject(UUID.randomUUID().toString()).claim("role", "CLUB"))
                                .authorities(new SimpleGrantedAuthority("ROLE_CLUB"))))
                .andExpect(status().isForbidden());

        when(jdbcTemplate.queryForObject(any(String.class), eq(Long.class))).thenReturn(15L);

        mockMvc.perform(get("/api/v1/admin/validations/analytics")
                        .with(jwt().jwt(j -> j.subject(UUID.randomUUID().toString()).claim("role", "ADMIN").claim("mfa_verified", true))
                                .authorities(
                                        new SimpleGrantedAuthority("ROLE_ADMIN"),
                                        new SimpleGrantedAuthority("MFA_AUTHENTICATED")
                                )))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalAccounts").value(15))
                .andExpect(jsonPath("$.newUsers7d").value(15))
                .andExpect(jsonPath("$.generatedAt").isNotEmpty());
    }

    @Test
    @DisplayName("Messaging routes require authentication")
    void messagingRequiresAuth() throws Exception {
        mockMvc.perform(get("/api/v1/messages/threads"))
                .andExpect(status().isUnauthorized());

        when(jdbcTemplate.query(any(String.class), any(org.springframework.jdbc.core.RowMapper.class), any(), any(), any(), any()))
                .thenReturn(List.of());

        mockMvc.perform(get("/api/v1/messages/threads")
                        .with(jwt().jwt(j -> j.subject(UUID.randomUUID().toString()).claim("role", "PLAYER"))
                                .authorities(new SimpleGrantedAuthority("ROLE_PLAYER"))))
                .andExpect(status().isOk());

        assertFalse(new MinorPrivacyPolicy().isMinor(null, java.time.LocalDate.now()) == false);
    }
}
