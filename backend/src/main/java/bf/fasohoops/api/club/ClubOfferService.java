package bf.fasohoops.api.club;

import bf.fasohoops.api.auth.AuthService;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class ClubOfferService {

    private static final String OFFER_NOT_FOUND = "OFFER_NOT_FOUND";
    private static final String CLUB_NOT_APPROVED = "CLUB_NOT_APPROVED";
    private static final String OFFER_FORBIDDEN = "OFFER_FORBIDDEN";

    private final JdbcTemplate jdbc;

    public ClubOfferService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    private static final String OFFER_SELECT = """
            SELECT o.id, o.club_account_id, o.title, o.position, o.level, o.description,
                   o.created_at, o.updated_at,
                   COALESCE(NULLIF(TRIM(cp.club_name), ''), a.full_name) AS club_name,
                   a.city AS club_city,
                   (SELECT COUNT(*) FROM offer_applications oa WHERE oa.offer_id = o.id) AS applicants_count
              FROM club_offers o
              LEFT JOIN accounts a ON a.id = o.club_account_id
              LEFT JOIN club_profiles cp ON cp.account_id = o.club_account_id
            """;

    private ClubOffer mapOffer(java.sql.ResultSet rs) throws java.sql.SQLException {
        return new ClubOffer(
                UUID.fromString(rs.getString("id")),
                UUID.fromString(rs.getString("club_account_id")),
                rs.getString("title"),
                rs.getString("position"),
                rs.getString("level"),
                rs.getString("description"),
                rs.getObject("created_at", LocalDate.class),
                rs.getObject("updated_at", LocalDate.class),
                rs.getString("club_name"),
                rs.getString("club_city"),
                rs.getLong("applicants_count")
        );
    }

    @Transactional
    public ClubOffer createOffer(UUID clubAccountId, String title, String position, String level, String description) {
        Integer clubCount = jdbc.queryForObject(
                "SELECT COUNT(*) FROM accounts WHERE id = ? AND role = 'CLUB' AND validation_status = 'APPROVED'",
                Integer.class, clubAccountId);
        if (clubCount == null || clubCount == 0) {
            throw new AuthService.AuthFailure(403, CLUB_NOT_APPROVED,
                    "Le club doit être homologué FEBBA (statut APPROVED) pour publier des offres.");
        }

        UUID offerId = UUID.randomUUID();
        jdbc.update(
                "INSERT INTO club_offers(id, club_account_id, title, position, level, description, created_at, updated_at) VALUES (?,?,?,?,?,?,NOW(),NOW())",
                offerId, clubAccountId, title, position, level, description);

        return new ClubOffer(
                offerId, clubAccountId, title, position, level, description,
                LocalDate.now(), LocalDate.now()
        );
    }

    public List<ClubOffer> getOffersByClub(UUID clubAccountId) {
        return jdbc.query(
                OFFER_SELECT + " WHERE o.club_account_id = ? ORDER BY o.created_at DESC",
                (rs, rowNum) -> mapOffer(rs),
                clubAccountId
        );
    }

    public ClubOffer getOfferById(UUID offerId) {
        return jdbc.query(
                        OFFER_SELECT + " WHERE o.id = ?",
                        (rs, rowNum) -> mapOffer(rs),
                        offerId
                )
                .stream()
                .findFirst()
                .orElseThrow(() -> new AuthService.AuthFailure(404, OFFER_NOT_FOUND, "Offre de recrutement introuvable."));
    }

    @Transactional
    public ClubOffer updateOffer(UUID offerId, UUID actorAccountId, String title, String position, String level, String description) {
        ClubOffer existing = getOfferById(offerId);
        if (!existing.clubAccountId().equals(actorAccountId)) {
            throw new AuthService.AuthFailure(403, OFFER_FORBIDDEN, "Vous ne pouvez modifier que les offres de votre club.");
        }

        boolean hasChanges = false;
        if (title != null && !title.isBlank()) {
            jdbc.update("UPDATE club_offers SET title = ?, updated_at = NOW() WHERE id = ?", title, offerId);
            hasChanges = true;
        }
        if (position != null && !position.isBlank()) {
            jdbc.update("UPDATE club_offers SET position = ?, updated_at = NOW() WHERE id = ?", position, offerId);
            hasChanges = true;
        }
        if (level != null && !level.isBlank()) {
            jdbc.update("UPDATE club_offers SET level = ?, updated_at = NOW() WHERE id = ?", level, offerId);
            hasChanges = true;
        }
        if (description != null && !description.isBlank()) {
            jdbc.update("UPDATE club_offers SET description = ?, updated_at = NOW() WHERE id = ?", description, offerId);
            hasChanges = true;
        }
        if (!hasChanges) {
            throw new AuthService.AuthFailure(400, "NO_CHANGES", "Aucune modification apportée.");
        }

        return getOfferById(offerId);
    }

    @Transactional
    public void deleteOffer(UUID offerId, UUID actorAccountId) {
        ClubOffer existing = getOfferById(offerId);
        if (!existing.clubAccountId().equals(actorAccountId)) {
            throw new AuthService.AuthFailure(403, OFFER_FORBIDDEN, "Vous ne pouvez supprimer que les offres de votre club.");
        }
        jdbc.update("DELETE FROM club_offers WHERE id = ?", offerId);
    }

    public List<ClubOffer> searchOffers(String position, String level) {
        StringBuilder sql = new StringBuilder(OFFER_SELECT + " WHERE 1=1 ");
        java.util.List<Object> paramList = new java.util.ArrayList<>();
        if (position != null && !position.isBlank()) {
            sql.append("AND o.position = ? ");
            paramList.add(position);
        }
        if (level != null && !level.isBlank()) {
            sql.append("AND o.level = ? ");
            paramList.add(level);
        }
        sql.append("ORDER BY o.created_at DESC");
        return jdbc.query(sql.toString(),
                (rs, rowNum) -> mapOffer(rs),
                paramList.toArray()
        );
    }
}
