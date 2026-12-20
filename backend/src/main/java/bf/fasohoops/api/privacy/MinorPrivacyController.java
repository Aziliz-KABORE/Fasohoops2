package bf.fasohoops.api.privacy;

import bf.fasohoops.api.auth.AuthService;
import bf.fasohoops.api.auth.ClientIpResolver;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/players")
@SecurityRequirement(name = "bearerAuth")
public class MinorPrivacyController {

    private final MinorAccessService minorAccessService;
    private final ClientIpResolver ipResolver;

    public MinorPrivacyController(MinorAccessService minorAccessService, ClientIpResolver ipResolver) {
        this.minorAccessService = minorAccessService;
        this.ipResolver = ipResolver;
    }

    @GetMapping("/{playerId}/privacy-preview")
    public MinorAccessService.MinorSafeProfileView viewPrivacyPreview(
            @PathVariable UUID playerId,
            @AuthenticationPrincipal Jwt jwt,
            HttpServletRequest request) {
        AuthService.UserRole role = AuthService.UserRole.valueOf(jwt.getClaimAsString("role"));
        String statusClaim = jwt.getClaimAsString("validation_status");
        AuthService.ValidationStatus status = statusClaim == null
                ? AuthService.ValidationStatus.PENDING
                : AuthService.ValidationStatus.valueOf(statusClaim);

        return minorAccessService.viewProfile(
                playerId,
                UUID.fromString(jwt.getSubject()),
                role,
                status,
                ipResolver.resolve(request));
    }
}
