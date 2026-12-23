package bf.fasohoops.api.players;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin/players/{playerId}")
@Validated
@PreAuthorize("hasRole('ADMIN') and hasAuthority('MFA_AUTHENTICATED')")
@SecurityRequirement(name = "bearerAuth")
public class PlayerModerationController {
    private final PlayerModerationService moderation;

    public PlayerModerationController(PlayerModerationService moderation) {
        this.moderation = moderation;
    }

    @PostMapping("/hide")
    @Operation(summary = "Masquer temporairement un profil",
            description = "ADMIN FEBBA avec session MFA établie; le masquage HIDDEN déclenche un réexamen obligatoire.")
    public PlayerModerationService.ModerationResult hide(@PathVariable UUID playerId,
                                                         @AuthenticationPrincipal Jwt jwt,
                                                         @Valid @RequestBody ModerationReason body) {
        return moderation.hide(playerId, actor(jwt), body.reason());
    }

    @PostMapping("/reject")
    @Operation(summary = "Rejeter un profil joueur",
            description = "ADMIN FEBBA avec session MFA établie; l'appel sera revu par un autre ADMIN.")
    public PlayerModerationService.ModerationResult reject(@PathVariable UUID playerId,
                                                           @AuthenticationPrincipal Jwt jwt,
                                                           @Valid @RequestBody ModerationReason body) {
        return moderation.reject(playerId, actor(jwt), body.reason());
    }

    @PostMapping("/appeal-review")
    @Operation(summary = "Prendre en charge un appel",
            description = "L'ADMIN de revue doit être différent de l'auteur du masquage/rejet initial.")
    public PlayerModerationService.ModerationResult beginAppealReview(@PathVariable UUID playerId,
                                                                      @AuthenticationPrincipal Jwt jwt,
                                                                      @Valid @RequestBody ModerationReason body) {
        return moderation.beginAppealReview(playerId, actor(jwt), body.reason());
    }

    @PostMapping("/appeal-decision")
    @Operation(summary = "Conclure l'appel par un réexamen ou une confirmation de rejet")
    public PlayerModerationService.ModerationResult decideAppeal(@PathVariable UUID playerId,
                                                                 @AuthenticationPrincipal Jwt jwt,
                                                                 @Valid @RequestBody AppealDecisionBody body) {
        return moderation.decideAppeal(playerId, actor(jwt), body.appealDecision(), body.reason());
    }

    private UUID actor(Jwt jwt) {
        return UUID.fromString(jwt.getSubject());
    }

    public record ModerationReason(@NotBlank @Size(max = 1000) String reason) {}

    public record AppealDecisionBody(@NotBlank @Pattern(regexp = "REINSTATE|CONFIRM_REJECTION") String decision,
                                     @NotBlank @Size(max = 1000) String reason) {
        PlayerModerationService.AppealDecision appealDecision() {
            return PlayerModerationService.AppealDecision.valueOf(decision);
        }
    }
}
