package bf.fasohoops.api.club;

import bf.fasohoops.api.auth.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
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
@RequestMapping("/api/v1/clubs/teams")
@SecurityRequirement(name = "bearerAuth")
public class ClubTeamController {

    private final JdbcTemplate jdbc;

    public ClubTeamController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @GetMapping
    @Operation(summary = "Lister les membres de l'effectif du club connecté")
    public List<ClubTeamMemberDto> listMembers(@AuthenticationPrincipal Jwt jwt) {
        UUID clubId = UUID.fromString(jwt.getSubject());
        boolean approvedClub = "CLUB".equals(jwt.getClaimAsString("role"))
                && "APPROVED".equals(jwt.getClaimAsString("validation_status"));

        String sql = approvedClub
                ? """
                SELECT id, club_account_id, player_account_id, full_name, position, squad, height_cm, jersey_number, febba_licensed, created_at
                  FROM club_team_members WHERE club_account_id = ? ORDER BY squad ASC, full_name ASC
                """
                : """
                SELECT id, club_account_id, player_account_id, full_name, position, squad, height_cm, jersey_number, febba_licensed, created_at
                  FROM club_team_members WHERE club_account_id = ? AND squad <> 'U18_ESPOIRS' ORDER BY full_name ASC
                """;
        return jdbc.query(sql, (rs, n) -> mapMember(rs), clubId);
    }

    @PostMapping("/members")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    @Operation(summary = "Ajouter un membre à l'effectif d'un club APPROVED")
    public ClubTeamMemberDto addMember(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody AddMemberBody body) {
        UUID clubId = UUID.fromString(jwt.getSubject());
        Integer clubCount = jdbc.queryForObject(
                "SELECT COUNT(*) FROM accounts WHERE id = ? AND role = 'CLUB' AND validation_status = 'APPROVED'",
                Integer.class, clubId);
        if (clubCount == null || clubCount == 0) {
            throw new AuthService.AuthFailure(403, "CLUB_NOT_APPROVED",
                    "Le club doit être homologué FEBBA (statut APPROVED) pour modifier son effectif.");
        }
        UUID id = UUID.randomUUID();
        jdbc.update("""
                INSERT INTO club_team_members(id, club_account_id, player_account_id, full_name, position, squad, height_cm, jersey_number, febba_licensed, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
                """, id, clubId, body.playerAccountId(), body.fullName().trim(),
                body.position(), body.squad(), body.heightCm(), body.jerseyNumber(),
                Boolean.TRUE.equals(body.febbaLicensed()));

        return jdbc.query("""
                SELECT id, club_account_id, player_account_id, full_name, position, squad, height_cm, jersey_number, febba_licensed, created_at
                  FROM club_team_members WHERE id = ?
                """, (rs, n) -> mapMember(rs), id).stream().findFirst().orElseThrow();
    }

    @DeleteMapping("/members/{memberId}")
    @Transactional
    @Operation(summary = "Retirer un membre de l'effectif du club")
    public ResponseEntity<Void> removeMember(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID memberId) {
        UUID clubId = UUID.fromString(jwt.getSubject());
        int deleted = jdbc.update("DELETE FROM club_team_members WHERE id = ? AND club_account_id = ?", memberId, clubId);
        if (deleted == 0) {
            throw new AuthService.AuthFailure(404, "MEMBER_NOT_FOUND", "Membre d'effectif introuvable.");
        }
        return ResponseEntity.noContent().build();
    }

    private static ClubTeamMemberDto mapMember(java.sql.ResultSet rs) throws java.sql.SQLException {
        return new ClubTeamMemberDto(
                rs.getString("id"),
                rs.getString("player_account_id"),
                rs.getString("full_name"),
                rs.getString("position"),
                rs.getString("squad"),
                (Integer) rs.getObject("height_cm"),
                (Integer) rs.getObject("jersey_number"),
                rs.getBoolean("febba_licensed"),
                rs.getTimestamp("created_at").toInstant()
        );
    }

    public record AddMemberBody(
            UUID playerAccountId,
            @NotBlank @Size(min = 2, max = 120) String fullName,
            @NotBlank @Pattern(regexp = "POINT_GUARD|SHOOTING_GUARD|SMALL_FORWARD|POWER_FORWARD|CENTER") String position,
            @NotBlank @Pattern(regexp = "SENIOR_ELITE|U18_ESPOIRS") String squad,
            @Min(80) @Max(260) Integer heightCm,
            @Min(0) @Max(99) Integer jerseyNumber,
            Boolean febbaLicensed
    ) {}

    public record ClubTeamMemberDto(
            String id,
            String playerAccountId,
            String fullName,
            String position,
            String squad,
            Integer heightCm,
            Integer jerseyNumber,
            boolean febbaLicensed,
            Instant createdAt
    ) {}
}
