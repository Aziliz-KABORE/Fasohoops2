package bf.fasohoops.api.guardian;

import bf.fasohoops.api.auth.AuthService;
import bf.fasohoops.api.auth.AuthRateLimiter;
import bf.fasohoops.api.auth.ClientIpResolver;
import bf.fasohoops.api.common.pagination.PageResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
@Validated
@SecurityRequirement(name = "bearerAuth")
public class GuardianConsentController {

    private final GuardianConsentService consentService;
    private final ClientIpResolver ipResolver;
    private final AuthRateLimiter rateLimiter;

    public GuardianConsentController(GuardianConsentService consentService, ClientIpResolver ipResolver,
                                     AuthRateLimiter rateLimiter) {
        this.consentService = consentService;
        this.ipResolver = ipResolver;
        this.rateLimiter = rateLimiter;
    }

    @PostMapping("/guardian/invitations")
    public ResponseEntity<GuardianConsentService.InvitationCreated> inviteGuardian(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody InviteGuardianBody body,
            HttpServletRequest request) {
        var created = consentService.createInvitation(
                UUID.fromString(jwt.getSubject()), body.invitedEmail(), ipResolver.resolve(request));
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PostMapping("/consent/accept")
    public GuardianConsentService.ConsentRecord acceptConsent(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody AcceptConsentBody body,
            HttpServletRequest request) {
        rateLimiter.checkOrThrow(AuthRateLimiter.Action.CONSENT_ACCEPT, ipResolver.resolve(request));
        return consentService.acceptInvitation(
                UUID.fromString(jwt.getSubject()),
                body.token(),
                body.consentVersion(),
                body.relationship(),
                ipResolver.resolve(request));
    }

    @PostMapping("/guardian/consents/{playerId}/revoke")
    public GuardianConsentService.ConsentRecord revokeConsent(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID playerId,
            HttpServletRequest request) {
        return consentService.revokeConsent(
                UUID.fromString(jwt.getSubject()), playerId, ipResolver.resolve(request));
    }

    @GetMapping("/guardian/consents")
    public PageResponse<GuardianConsentService.ConsentRecord> listConsents(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size,
            @RequestParam(required = false) String sort) {
        AuthService.UserRole role = AuthService.UserRole.valueOf(jwt.getClaimAsString("role"));
        return consentService.listConsents(UUID.fromString(jwt.getSubject()), role, page, size, sort);
    }

    public record InviteGuardianBody(@NotBlank @Email @Size(max = 254) String invitedEmail) {}

    public record AcceptConsentBody(
            @NotBlank @Size(max = 256) String token,
            @Size(max = 32) String consentVersion,
            @Pattern(regexp = "PARENT|LEGAL_GUARDIAN") String relationship) {}
}
