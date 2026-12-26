package bf.fasohoops.api.profile;

import bf.fasohoops.api.auth.ClientIpResolver;
import bf.fasohoops.api.common.error.GlobalExceptionHandler;
import bf.fasohoops.api.config.CorsConfig;
import bf.fasohoops.api.config.JwtConfig;
import bf.fasohoops.api.config.SecurityConfig;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {
        UserProfilePortfolioController.class,
        MediaAssetController.class
})
@Import({SecurityConfig.class, CorsConfig.class, JwtConfig.class, GlobalExceptionHandler.class, ClientIpResolver.class})
@ActiveProfiles("security-probe")
@TestPropertySource(properties = {
        "app.security.jwt.secret=test-only-signing-secret-at-least-32-bytes-long"
})
@DisplayName("Universal Profile, Exploits & Sports Media Upload Security")
class UserProfilePortfolioControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UserProfilePortfolioService portfolioService;

    @Test
    @DisplayName("/api/v1/profile/me requires authentication and returns profile + portfolio + achievements")
    void profileRequiresAuthAndReturnsData() throws Exception {
        mockMvc.perform(get("/api/v1/profile/me"))
                .andExpect(status().isUnauthorized());

        UUID accountId = UUID.randomUUID();
        when(portfolioService.getMyProfile(accountId)).thenReturn(new UserProfilePortfolioService.FullUserProfileDto(
                accountId.toString(),
                "coach@fasohoops.bf",
                "Coach Sawadogo",
                "COACH",
                "APPROVED",
                "Ouagadougou",
                "/api/v1/media/" + UUID.randomUUID(),
                "Coach certifié FIBA",
                null,
                null, null, null,
                "FIBA Niveau 2", 8, "U18",
                null, null,
                List.of(new UserProfilePortfolioService.AchievementDto(
                        UUID.randomUUID().toString(), "Champion Coupe du Faso", "2025", "TITRE", "12 victoires", null, Instant.now())),
                List.of()
        ));

        mockMvc.perform(get("/api/v1/profile/me")
                        .with(jwt().jwt(j -> j.subject(accountId.toString()).claim("role", "COACH"))
                                .authorities(new SimpleGrantedAuthority("ROLE_COACH"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("COACH"))
                .andExpect(jsonPath("$.achievements[0].title").value("Champion Coupe du Faso"));
    }

    @Test
    @DisplayName("Avatar & media upload endpoints enforce auth and return media metadata; GET /api/v1/media/* serves securely")
    void avatarUploadAndMediaServing() throws Exception {
        UUID accountId = UUID.randomUUID();
        UUID assetId = UUID.randomUUID();

        when(portfolioService.uploadAvatar(eq(accountId), any()))
                .thenReturn(new UserProfilePortfolioService.MediaUploadDto(
                        assetId.toString(), "/api/v1/media/" + assetId, "image/png", "IMAGE", 128));

        MockMultipartFile pngFile = new MockMultipartFile(
                "file", "avatar.png", "image/png",
                new byte[]{(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A, 0, 0, 0, 0, 'I', 'E', 'N', 'D'});

        mockMvc.perform(multipart("/api/v1/profile/me/avatar")
                        .file(pngFile)
                        .with(csrf())
                        .with(jwt().jwt(j -> j.subject(accountId.toString()).claim("role", "PLAYER"))
                                .authorities(new SimpleGrantedAuthority("ROLE_PLAYER"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.mediaUrl").value("/api/v1/media/" + assetId));

        when(portfolioService.addAchievement(eq(accountId), any()))
                .thenReturn(new UserProfilePortfolioService.AchievementDto(
                        UUID.randomUUID().toString(), "MVP Finale", "2026", "DISTINCTION", "31 pts", null, Instant.now()));

        mockMvc.perform(post("/api/v1/profile/me/achievements")
                        .with(csrf())
                        .with(jwt().jwt(j -> j.subject(accountId.toString()).claim("role", "PLAYER"))
                                .authorities(new SimpleGrantedAuthority("ROLE_PLAYER")))
                        .contentType("application/json")
                        .content("""
                                {"title":"MVP Finale","season":"2026","category":"DISTINCTION","highlightStat":"31 pts"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("MVP Finale"));

        when(portfolioService.loadMediaAsset(assetId))
                .thenReturn(new UserProfilePortfolioService.MediaBinaryDto("image/png", "IMAGE", "avatar.png", new byte[]{1, 2, 3}));

        mockMvc.perform(get("/api/v1/media/{assetId}", assetId))
                .andExpect(status().isOk())
                .andExpect(content().contentType("image/png"))
                .andExpect(header().string("X-Content-Type-Options", "nosniff"))
                .andExpect(header().string("Content-Security-Policy", "default-src 'none'"));
    }
}
