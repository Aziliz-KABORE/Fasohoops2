package bf.fasohoops.api.club;

import bf.fasohoops.api.auth.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/clubs/offers")
@SecurityRequirement(name = "bearerAuth")
public class ClubOfferApplicationController {

    private final JdbcTemplate jdbc;

    public ClubOfferApplicationController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @PostMapping("/{offerId}/apply")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    @Operation(summary = "Postuler à une offre de recrutement")
    public OfferApplicationDto apply(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID offerId,
            @Valid @RequestBody ApplyBody body) {
        UUID applicantId = UUID.fromString(jwt.getSubject());
        var offers = jdbc.query(
                "SELECT id, club_account_id, title FROM club_offers WHERE id = ?",
                (rs, n) -> new Object[]{
                        UUID.fromString(rs.getString("id")),
                        UUID.fromString(rs.getString("club_account_id")),
                        rs.getString("title")
                }, offerId);
        if (offers.isEmpty()) {
            throw new AuthService.AuthFailure(404, "OFFER_NOT_FOUND", "Offre de recrutement introuvable.");
        }
        UUID clubAccountId = (UUID) offers.get(0)[1];
        String offerTitle = (String) offers.get(0)[2];
        if (clubAccountId.equals(applicantId)) {
            throw new AuthService.AuthFailure(400, "SELF_APPLICATION_NOT_ALLOWED", "Un club ne peut pas postuler à sa propre offre.");
        }

        UUID applicationId = UUID.randomUUID();
        try {
            jdbc.update("""
                    INSERT INTO offer_applications(id, offer_id, applicant_account_id, motivation, stage, created_at, updated_at)
                    VALUES (?, ?, ?, ?, 'NEW', NOW(), NOW())
                    """, applicationId, offerId, applicantId, body.motivation().trim());
        } catch (DuplicateKeyException ex) {
            throw new AuthService.AuthFailure(409, "ALREADY_APPLIED", "Vous avez déjà postulé à cette offre.");
        }

        jdbc.update("""
                INSERT INTO notifications(id, account_id, title, message, type, is_read, link, created_at)
                VALUES (?, ?, ?, ?, 'OFFER', FALSE, '/club/offres', NOW())
                """, UUID.randomUUID(), clubAccountId,
                "Nouvelle candidature reçue",
                "Un candidat a répondu à l'offre « " + offerTitle + " ».");

        return findById(applicationId);
    }

    @GetMapping("/my-applications")
    @Operation(summary = "Lister mes candidatures envoyées")
    public List<OfferApplicationDto> myApplications(@AuthenticationPrincipal Jwt jwt) {
        UUID applicantId = UUID.fromString(jwt.getSubject());
        return jdbc.query("""
                SELECT oa.id, oa.offer_id, co.title AS offer_title, oa.applicant_account_id,
                       a.full_name AS applicant_name, a.city AS applicant_city,
                       oa.motivation, oa.stage, oa.created_at
                  FROM offer_applications oa
                  JOIN club_offers co ON co.id = oa.offer_id
                  JOIN accounts a ON a.id = oa.applicant_account_id
                 WHERE oa.applicant_account_id = ?
                 ORDER BY oa.created_at DESC
                """, (rs, n) -> mapRow(rs), applicantId);
    }

    @GetMapping("/applications")
    @Operation(summary = "Lister les candidatures reçues par le club connecté")
    public List<OfferApplicationDto> clubApplications(@AuthenticationPrincipal Jwt jwt) {
        UUID clubId = UUID.fromString(jwt.getSubject());
        return jdbc.query("""
                SELECT oa.id, oa.offer_id, co.title AS offer_title, oa.applicant_account_id,
                       a.full_name AS applicant_name, a.city AS applicant_city,
                       oa.motivation, oa.stage, oa.created_at
                  FROM offer_applications oa
                  JOIN club_offers co ON co.id = oa.offer_id
                  JOIN accounts a ON a.id = oa.applicant_account_id
                 WHERE co.club_account_id = ?
                 ORDER BY oa.created_at DESC
                """, (rs, n) -> mapRow(rs), clubId);
    }

    @PatchMapping("/applications/{applicationId}/stage")
    @Transactional
    @Operation(summary = "Faire avancer le statut d'une candidature")
    public OfferApplicationDto updateStage(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID applicationId,
            @Valid @RequestBody StageBody body) {
        UUID clubId = UUID.fromString(jwt.getSubject());
        var existing = jdbc.query("""
                SELECT oa.id, oa.applicant_account_id, co.club_account_id, co.title
                  FROM offer_applications oa
                  JOIN club_offers co ON co.id = oa.offer_id
                 WHERE oa.id = ?
                """, (rs, n) -> new Object[]{
                UUID.fromString(rs.getString("applicant_account_id")),
                UUID.fromString(rs.getString("club_account_id")),
                rs.getString("title")
        }, applicationId);
        if (existing.isEmpty()) {
            throw new AuthService.AuthFailure(404, "APPLICATION_NOT_FOUND", "Candidature introuvable.");
        }
        UUID applicantId = (UUID) existing.get(0)[0];
        UUID ownerId = (UUID) existing.get(0)[1];
        String offerTitle = (String) existing.get(0)[2];
        if (!ownerId.equals(clubId)) {
            throw new AuthService.AuthFailure(403, "APPLICATION_FORBIDDEN", "Accès réservé au club propriétaire de l'offre.");
        }
        jdbc.update("UPDATE offer_applications SET stage = ?, updated_at = NOW() WHERE id = ?", body.stage(), applicationId);
        jdbc.update("""
                INSERT INTO notifications(id, account_id, title, message, type, is_read, link, created_at)
                VALUES (?, ?, ?, ?, 'OFFER', FALSE, '/recrutement', NOW())
                """, UUID.randomUUID(), applicantId,
                "Mise à jour de votre candidature",
                "Statut mis à jour (" + body.stage() + ") pour l'offre « " + offerTitle + " ».");
        return findById(applicationId);
    }

    private OfferApplicationDto findById(UUID applicationId) {
        return jdbc.query("""
                SELECT oa.id, oa.offer_id, co.title AS offer_title, oa.applicant_account_id,
                       a.full_name AS applicant_name, a.city AS applicant_city,
                       oa.motivation, oa.stage, oa.created_at
                  FROM offer_applications oa
                  JOIN club_offers co ON co.id = oa.offer_id
                  JOIN accounts a ON a.id = oa.applicant_account_id
                 WHERE oa.id = ?
                """, (rs, n) -> mapRow(rs), applicationId).stream().findFirst()
                .orElseThrow(() -> new AuthService.AuthFailure(404, "APPLICATION_NOT_FOUND", "Candidature introuvable."));
    }

    private static OfferApplicationDto mapRow(java.sql.ResultSet rs) throws java.sql.SQLException {
        return new OfferApplicationDto(
                rs.getString("id"),
                rs.getString("offer_id"),
                rs.getString("offer_title"),
                rs.getString("applicant_account_id"),
                rs.getString("applicant_name"),
                rs.getString("applicant_city"),
                rs.getString("motivation"),
                rs.getString("stage"),
                rs.getTimestamp("created_at").toInstant()
        );
    }

    public record ApplyBody(@NotBlank @Size(min = 10, max = 1000) String motivation) {}

    public record StageBody(@NotBlank @Pattern(regexp = "NEW|SHORTLISTED|TRIAL_INVITED|REJECTED") String stage) {}

    public record OfferApplicationDto(
            String id,
            String offerId,
            String offerTitle,
            String applicantAccountId,
            String applicantName,
            String applicantCity,
            String motivation,
            String stage,
            Instant createdAt
    ) {}
}
