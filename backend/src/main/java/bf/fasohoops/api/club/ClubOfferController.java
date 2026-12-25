package bf.fasohoops.api.club;

import bf.fasohoops.api.common.pagination.BoundedPageRequest;
import bf.fasohoops.api.common.pagination.PageResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/clubs/offers")
@SecurityRequirement(name = "bearerAuth")
public class ClubOfferController {

    private final ClubOfferService offerService;

    public ClubOfferController(ClubOfferService offerService) {
        this.offerService = offerService;
    }

    @PostMapping
    @Operation(summary = "Publier une offre de recrutement (club APPROVED uniquement)")
    @ResponseStatus(HttpStatus.CREATED)
    public ClubOffer createOffer(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody ClubOfferCreateRequest body) {

        UUID clubId = UUID.fromString(jwt.getSubject());
        return offerService.createOffer(clubId, body.title(), body.position(), body.level(), body.description());
    }

    @GetMapping
    @Operation(summary = "Lister les offres de recrutement d'un club ou rechercher des offres")
    public ResponseEntity<PageResponse<ClubOffer>> getOffers(
            @RequestParam(required = false) UUID clubId,
            @RequestParam(required = false) String position,
            @RequestParam(required = false) String level,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = BoundedPageRequest.of(
                page, size, null, Map.of("createdAt", "created_at", "title", "title"), "created_at");
        List<ClubOffer> offers = clubId != null
                ? offerService.getOffersByClub(clubId)
                : offerService.searchOffers(position, level);
        int start = (int) Math.min(pageable.getOffset(), offers.size());
        int end = Math.min(start + pageable.getPageSize(), offers.size());
        Page<ClubOffer> pageResult = new PageImpl<>(offers.subList(start, end), pageable, offers.size());
        return ResponseEntity.ok(PageResponse.of(pageResult));
    }

    @GetMapping("/{offerId}")
    @Operation(summary = "Récupérer une offre par ID")
    public ClubOffer getOffer(@PathVariable UUID offerId) {
        return offerService.getOfferById(offerId);
    }

    @PutMapping("/{offerId}")
    @Operation(summary = "Mettre à jour une offre de recrutement")
    public ClubOffer updateOffer(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID offerId,
            @Valid @RequestBody ClubOfferUpdateRequest body) {
        UUID clubId = UUID.fromString(jwt.getSubject());
        return offerService.updateOffer(offerId, clubId, body.title(), body.position(), body.level(), body.description());
    }

    @DeleteMapping("/{offerId}")
    @Operation(summary = "Supprimer une offre de recrutement")
    public ResponseEntity<Void> deleteOffer(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID offerId) {
        UUID clubId = UUID.fromString(jwt.getSubject());
        offerService.deleteOffer(offerId, clubId);
        return ResponseEntity.noContent().build();
    }

    // --- Request/Response DTOs ---

    public record ClubOfferCreateRequest(
            @NotBlank @Size(min = 4, max = 120) String title,
            @NotBlank @Size(min = 1, max = 30) String position,
            @NotBlank @Size(min = 1, max = 20) String level,
            @NotBlank @Size(min = 10, max = 1000) String description
    ) {}

    public record ClubOfferUpdateRequest(
            @Size(max = 120) String title,
            @Size(max = 30) String position,
            @Size(max = 20) String level,
            @Size(max = 1000) String description
    ) {}

    public record ClubOfferResponse(
            UUID id,
            UUID clubAccountId,
            String title,
            String position,
            String level,
            String description,
            LocalDate createdAt,
            LocalDate updatedAt
    ) {
        public static ClubOfferResponse from(ClubOffer offer) {
            return new ClubOfferResponse(
                    offer.id(),
                    offer.clubAccountId(),
                    offer.title(),
                    offer.position(),
                    offer.level(),
                    offer.description(),
                    offer.createdAt(),
                    offer.updatedAt()
            );
        }
    }
}
