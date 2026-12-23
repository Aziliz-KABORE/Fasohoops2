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
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/players/me")
@Validated
@SecurityRequirement(name = "bearerAuth")
@PreAuthorize("hasRole('PLAYER')")
public class PlayerProfileController {
    private final PlayerProfileService profiles;

    public PlayerProfileController(PlayerProfileService profiles) {
        this.profiles = profiles;
    }

    @GetMapping
    @Operation(summary = "Lire le profil privé du joueur connecté")
    public PlayerProfileService.PlayerProfile getOwnProfile(@AuthenticationPrincipal Jwt jwt) {
        return profiles.getOwnProfile(UUID.fromString(jwt.getSubject()));
    }

    @PutMapping
    @Operation(summary = "Créer ou mettre à jour le profil privé du joueur connecté")
    public PlayerProfileService.PlayerProfile updateOwnProfile(
            @AuthenticationPrincipal Jwt jwt, @Valid @RequestBody UpdatePlayerProfileBody body) {
        return profiles.updateOwnProfile(UUID.fromString(jwt.getSubject()), new PlayerProfileService.UpdatePlayerProfile(
                body.city(), body.birthDate(), body.bio(), body.position(), body.heightCm(), body.weightKg(),
                body.level(), body.ageCategory(), body.nationality()));
    }

    public record UpdatePlayerProfileBody(
            @NotBlank @Size(max = 60) String city,
            @Past LocalDate birthDate,
            @Size(max = 1000) String bio,
            @Pattern(regexp = "POINT_GUARD|SHOOTING_GUARD|SMALL_FORWARD|POWER_FORWARD|CENTER") String position,
            @Min(120) @Max(250) Integer heightCm,
            @Min(35) @Max(180) Integer weightKg,
            @Pattern(regexp = "DEBUTANT|INTERMEDIAIRE|AVANCE|SEMI_PRO|PRO") String level,
            @Pattern(regexp = "U15|U18|U20|SENIOR") String ageCategory,
            @Size(max = 60) String nationality) {}
}
