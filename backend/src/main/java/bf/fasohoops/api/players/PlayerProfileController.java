package bf.fasohoops.api.players;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/players/me")
@Validated
@PreAuthorize("hasRole('PLAYER')")
@SecurityRequirement(name = "bearerAuth")
public class PlayerProfileController {
    private final PlayerProfileService profiles;
    private final PlayerModerationService moderation;

    public PlayerProfileController(PlayerProfileService profiles, PlayerModerationService moderation) {
        this.profiles = profiles;
        this.moderation = moderation;
    }

    @GetMapping
    @Operation(summary = "Lire son profil joueur privé")
    public PlayerProfileService.ProfileView getMyProfile(@AuthenticationPrincipal Jwt jwt) {
        return profiles.getOwnProfile(UUID.fromString(jwt.getSubject()));
    }

    @PutMapping
    @Operation(summary = "Créer ou mettre à jour son profil joueur privé")
    public PlayerProfileService.ProfileView updateMyProfile(@AuthenticationPrincipal Jwt jwt,
                                                            @Valid @RequestBody UpdateProfileBody body) {
        return profiles.updateOwnProfile(UUID.fromString(jwt.getSubject()),
                new PlayerProfileService.UpdateProfile(body.birthDate(), body.position(), body.level(),
                        body.heightCm(), body.city(), body.bio(), Boolean.TRUE.equals(body.visibilityRequested()), body.goals()));
    }

    @PostMapping("/review-requests")
    @Operation(summary = "Demander le réexamen d'un profil masqué ou rejeté")
    public PlayerModerationService.ModerationResult requestReview(@AuthenticationPrincipal Jwt jwt,
                                                                  @Valid @RequestBody ReviewRequestBody body) {
        UUID playerId = UUID.fromString(jwt.getSubject());
        return moderation.requestAppeal(playerId, playerId, body.reason());
    }

    public record UpdateProfileBody(
            @Past LocalDate birthDate,
            @Pattern(regexp = "POINT_GUARD|SHOOTING_GUARD|SMALL_FORWARD|POWER_FORWARD|CENTER") String position,
            @Pattern(regexp = "DEBUTANT|INTERMEDIAIRE|AVANCE|SEMI_PRO|PRO") String level,
            @Min(80) @Max(260) Integer heightCm,
            @Size(max = 100) String city,
            @Size(max = 2000) String bio,
            Boolean visibilityRequested,
            @Size(max = 5) List<@NotBlank @Size(max = 160) String> goals) {}

    public record ReviewRequestBody(@NotBlank @Size(max = 1000) String reason) {}
}
