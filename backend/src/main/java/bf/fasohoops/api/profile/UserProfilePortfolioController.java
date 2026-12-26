package bf.fasohoops.api.profile;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/profile/me")
@PreAuthorize("isAuthenticated()")
@SecurityRequirement(name = "bearerAuth")
public class UserProfilePortfolioController {

    private final UserProfilePortfolioService service;

    public UserProfilePortfolioController(UserProfilePortfolioService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "Lire son profil complet, ses exploits et son portfolio sportif")
    public UserProfilePortfolioService.FullUserProfileDto getMyProfile(@AuthenticationPrincipal Jwt jwt) {
        return service.getMyProfile(UUID.fromString(jwt.getSubject()));
    }

    @PutMapping
    @Operation(summary = "Mettre à jour ses informations de profil universel (tout rôle)")
    public UserProfilePortfolioService.FullUserProfileDto updateMyProfile(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody UpdateBody body) {
        return service.updateMyProfile(UUID.fromString(jwt.getSubject()),
                new UserProfilePortfolioService.UpdateUserProfileRequest(
                        body.fullName(),
                        body.city(),
                        body.bio(),
                        body.phone(),
                        body.clubName(),
                        body.league(),
                        body.registrationNumber(),
                        body.certificationLevel(),
                        body.experienceYears(),
                        body.specialty(),
                        body.agencyName(),
                        body.licenseNumber()));
    }

    @PostMapping(value = "/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Téléverser sa photo de profil (JPEG/PNG/WebP max 2 Mo, EXIF supprimé)")
    public UserProfilePortfolioService.MediaUploadDto uploadAvatar(
            @AuthenticationPrincipal Jwt jwt,
            @RequestPart("file") MultipartFile file) {
        return service.uploadAvatar(UUID.fromString(jwt.getSubject()), file);
    }

    @PostMapping(value = "/media/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Téléverser une photo ou vidéo sportive dans son portfolio")
    public UserProfilePortfolioService.PortfolioItemDto uploadPortfolioMedia(
            @AuthenticationPrincipal Jwt jwt,
            @RequestPart("file") MultipartFile file,
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String description) {
        return service.uploadPortfolioMedia(UUID.fromString(jwt.getSubject()), file, title, category, description);
    }

    @PostMapping("/media/link")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Ajouter une photo ou vidéo sportive par lien HTTPS (YouTube, Vimeo, MP4)")
    public UserProfilePortfolioService.PortfolioItemDto addPortfolioLink(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody MediaLinkBody body) {
        return service.addPortfolioLink(UUID.fromString(jwt.getSubject()),
                new UserProfilePortfolioService.CreateMediaLinkRequest(
                        body.mediaKind(), body.mediaUrl(), body.title(), body.category(), body.description()));
    }

    @DeleteMapping("/portfolio/{itemId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Supprimer un média du portfolio")
    public void deletePortfolioItem(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID itemId) {
        service.deletePortfolioItem(UUID.fromString(jwt.getSubject()), itemId);
    }

    @PostMapping("/achievements")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Ajouter un exploit, trophée ou record personnel")
    public UserProfilePortfolioService.AchievementDto addAchievement(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody AchievementBody body) {
        return service.addAchievement(UUID.fromString(jwt.getSubject()),
                new UserProfilePortfolioService.CreateAchievementRequest(
                        body.title(), body.season(), body.category(), body.highlightStat(), body.description()));
    }

    @DeleteMapping("/achievements/{achievementId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Supprimer un exploit du profil")
    public void deleteAchievement(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID achievementId) {
        service.deleteAchievement(UUID.fromString(jwt.getSubject()), achievementId);
    }

    public record UpdateBody(
            @Size(max = 100) String fullName,
            @Size(max = 60) String city,
            @Size(max = 1000) String bio,
            @Size(max = 30) String phone,
            @Size(max = 120) String clubName,
            @Size(max = 60) String league,
            @Size(max = 80) String registrationNumber,
            @Size(max = 60) String certificationLevel,
            @Min(0) @Max(70) Integer experienceYears,
            @Size(max = 120) String specialty,
            @Size(max = 120) String agencyName,
            @Size(max = 80) String licenseNumber
    ) {}

    public record MediaLinkBody(
            @NotBlank @Pattern(regexp = "IMAGE|VIDEO") String mediaKind,
            @NotBlank @Size(max = 600) String mediaUrl,
            @NotBlank @Size(max = 140) String title,
            @Size(max = 60) String category,
            @Size(max = 500) String description
    ) {}

    public record AchievementBody(
            @NotBlank @Size(max = 140) String title,
            @Size(max = 40) String season,
            @Size(max = 60) String category,
            @Size(max = 120) String highlightStat,
            @Size(max = 500) String description
    ) {}
}
