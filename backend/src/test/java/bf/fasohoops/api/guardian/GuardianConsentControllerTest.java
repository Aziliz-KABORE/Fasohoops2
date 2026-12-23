package bf.fasohoops.api.guardian;

import bf.fasohoops.api.auth.AuthService;
import bf.fasohoops.api.auth.AuthRateLimiter;
import bf.fasohoops.api.auth.ClientIpResolver;
import bf.fasohoops.api.common.error.GlobalExceptionHandler;
import bf.fasohoops.api.common.pagination.PageResponse;
import bf.fasohoops.api.config.CorsConfig;
import bf.fasohoops.api.config.JwtConfig;
import bf.fasohoops.api.config.SecurityConfig;
import bf.fasohoops.api.privacy.MinorAccessService;
import bf.fasohoops.api.privacy.MinorPrivacyController;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.context.TestPropertySource;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest({GuardianConsentController.class, MinorPrivacyController.class})
@TestPropertySource(properties = "app.security.jwt.secret=test-only-signing-secret-at-least-32-bytes-long")
@Import({SecurityConfig.class, CorsConfig.class, JwtConfig.class, GlobalExceptionHandler.class, GuardianConsentControllerTest.StubConfig.class})
class GuardianConsentControllerTest {

    @Autowired MockMvc mvc;
    @Autowired AuthRateLimiter rateLimiter;

    @BeforeEach
    void resetRateLimiter() {
        rateLimiter.reset();
    }

    @Test
    void unauthenticatedRequestsReturn401() throws Exception {
        mvc.perform(get("/api/v1/guardian/consents"))
                .andExpect(status().isUnauthorized());
        mvc.perform(get("/api/v1/players/" + UUID.randomUUID() + "/privacy-preview"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void disabledGuardianInvitationsReturn503ProblemWithoutCallingPersistence() throws Exception {
        mvc.perform(post("/api/v1/guardian/invitations")
                        .with(csrf())
                        .with(jwt().jwt(j -> j.subject(UUID.randomUUID().toString()).claim("role", "PLAYER")))
                        .contentType("application/json")
                        .content("{\"invitedEmail\":\"parent@example.test\"}"))
                .andExpect(status().isServiceUnavailable())
                .andExpect(content().contentType("application/problem+json"))
                .andExpect(jsonPath("$.status").value(503))
                .andExpect(jsonPath("$.code").value("GUARDIAN_INVITATIONS_DISABLED"));
    }

    @Test
    void consentAcceptUsesPostBodyAndPrivacyPreviewOmitsPrivateContactFields() throws Exception {
        UUID guardianId = UUID.randomUUID();
        UUID playerId = UUID.randomUUID();

        mvc.perform(post("/api/v1/consent/accept")
                        .with(csrf())
                        .with(jwt().jwt(j -> j.subject(guardianId.toString()).claim("role", "GUARDIAN")))
                        .contentType("application/json")
                        .content("""
                                {"token":"single-use-secret-token","consentVersion":"v1.0","relationship":"PARENT"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("GRANTED"))
                .andExpect(jsonPath("$.consentVersion").value("v1.0"));

        mvc.perform(get("/api/v1/players/" + playerId + "/privacy-preview")
                        .with(jwt().jwt(j -> j.subject(guardianId.toString()).claim("role", "AGENT").claim("validation_status", "APPROVED"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ageBand").doesNotExist())
                .andExpect(jsonPath("$.ageCategory").doesNotExist())
                .andExpect(jsonPath("$.displayName").value("Boukary C."))
                .andExpect(jsonPath("$.fullName").doesNotExist())
                .andExpect(jsonPath("$.contactVisible").value(true))
                .andExpect(jsonPath("$.email").doesNotExist())
                .andExpect(jsonPath("$.phone").doesNotExist())
                .andExpect(jsonPath("$.nationalIdRef").doesNotExist())
                .andExpect(jsonPath("$.birthDate").doesNotExist());
    }

    @Test
    void consentAcceptIsRateLimited() throws Exception {
        UUID guardianId = UUID.randomUUID();
        for (int attempt = 0; attempt < 10; attempt++) {
            mvc.perform(post("/api/v1/consent/accept")
                            .with(csrf())
                            .with(jwt().jwt(j -> j.subject(guardianId.toString()).claim("role", "GUARDIAN")))
                            .contentType("application/json")
                            .content("{\"token\":\"token-" + attempt + "\",\"consentVersion\":\"v1.0\",\"relationship\":\"PARENT\"}"))
                    .andExpect(status().isOk());
        }
        mvc.perform(post("/api/v1/consent/accept")
                        .with(csrf())
                        .with(jwt().jwt(j -> j.subject(guardianId.toString()).claim("role", "GUARDIAN")))
                        .contentType("application/json")
                        .content("{\"token\":\"token-10\",\"consentVersion\":\"v1.0\",\"relationship\":\"PARENT\"}"))
                .andExpect(status().isTooManyRequests());
    }

    @TestConfiguration
    static class StubConfig {
        @Bean ClientIpResolver clientIpResolver() {
            return new ClientIpResolver(List.of("127.0.0.1/32", "::1/128"));
        }

        @Bean AuthRateLimiter authRateLimiter() {
            return new AuthRateLimiter(java.time.Duration.ofMinutes(1), 5, 10, 30, 5, 10, 10);
        }

        @Bean GuardianConsentService guardianConsentService() {
            return new GuardianConsentService(null, null, false) {
                @Override
                public ConsentRecord acceptInvitation(UUID guardianAccountId, String rawToken, String consentVersion, String relationship, String clientIp) {
                    return new ConsentRecord(UUID.randomUUID(), UUID.randomUUID(), guardianAccountId,
                            consentVersion == null ? "v1.0" : consentVersion, "GRANTED", Instant.now(), null);
                }

                @Override
                public PageResponse<ConsentRecord> listConsents(UUID callerAccountId, AuthService.UserRole role, Integer page, Integer size, String sort) {
                    return PageResponse.of(new PageImpl<>(List.of(), PageRequest.of(0, 20), 0));
                }
            };
        }

        @Bean MinorAccessService minorAccessService() {
            return new MinorAccessService(null, null) {
                @Override
                public MinorSafeProfileView viewProfile(UUID playerId, UUID viewerId, AuthService.UserRole viewerRole, AuthService.ValidationStatus viewerStatus, String clientIp) {
                    String displayName;
                    if (viewerRole == AuthService.UserRole.ADMIN
                            && (viewerStatus == AuthService.ValidationStatus.NOT_APPLICABLE
                            || viewerStatus == AuthService.ValidationStatus.APPROVED)) {
                        displayName = "Boukary Compaore";
                    } else if (viewerRole == AuthService.UserRole.GUARDIAN
                            && viewerStatus == AuthService.ValidationStatus.NOT_APPLICABLE) {
                        displayName = "Boukary Compaore";
                    } else if (viewerRole == AuthService.UserRole.PLAYER) {
                        displayName = "Boukary Compaore";
                    } else {
                        // Recruteur validé (CLUB/COACH) ou autre : prénom + initiale pour mineur
                        displayName = "Boukary C.";
                    }
                    return new MinorSafeProfileView(playerId, displayName, "Banfora", "POINT_GUARD", "INTERMEDIAIRE",
                            true, true, true);
                }
            };
        }
    }
}
