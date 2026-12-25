package bf.fasohoops.api.players;

import bf.fasohoops.api.auth.AuthService;
import bf.fasohoops.api.auth.ClientIpResolver;
import bf.fasohoops.api.common.pagination.PageResponse;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/players")
public class PlayersDirectoryController {

    private final PlayersDirectoryService directory;
    private final ClientIpResolver ipResolver;

    public PlayersDirectoryController(PlayersDirectoryService directory, ClientIpResolver ipResolver) {
        this.directory = directory;
        this.ipResolver = ipResolver;
    }

    @GetMapping
    @Operation(summary = "Rechercher les profils joueurs publics (adultes) ou autorisés")
    public PageResponse<PlayersDirectoryService.PlayerDirectorySummary> listPlayers(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String position,
            @RequestParam(required = false) String level,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size) {
        return directory.searchPlayers(parseViewer(jwt), q, position, level, city, page, size);
    }

    @GetMapping("/{playerId}")
    @Operation(summary = "Consulter une fiche joueur selon les règles d'autorisation et de protection des mineurs")
    public PlayersDirectoryService.PlayerDirectoryDetail getPlayer(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID playerId,
            HttpServletRequest request) {
        return directory.getPlayerById(playerId, parseViewer(jwt), ipResolver.resolve(request));
    }

    private static PlayersDirectoryService.ViewerPrincipal parseViewer(Jwt jwt) {
        if (jwt == null) {
            return null;
        }
        String roleRaw = jwt.getClaimAsString("role");
        String statusRaw = jwt.getClaimAsString("validation_status");
        AuthService.UserRole role = roleRaw == null ? null : AuthService.UserRole.valueOf(roleRaw);
        AuthService.ValidationStatus status = statusRaw == null
                ? AuthService.ValidationStatus.NOT_APPLICABLE
                : AuthService.ValidationStatus.valueOf(statusRaw);
        return new PlayersDirectoryService.ViewerPrincipal(UUID.fromString(jwt.getSubject()), role, status);
    }
}
