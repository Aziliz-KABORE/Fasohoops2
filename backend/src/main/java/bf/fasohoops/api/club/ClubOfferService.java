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

    private final JdbcTemplate jdbc;

    public ClubOfferService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Transactional
    public ClubOffer createOffer(UUID clubAccountId, String title, String position, String level, String description) {
        int clubCount = jdbc.queryForObject(
                "SELECT COUNT(*) FROM accounts WHERE id = ? AND role = 'CLUB' AND validation_status = 'APPROVED'",
                Integer.class, clubAccountId);
        if (clubCount == 0) {
            throw new AuthService.AuthFailure(403, CLUB_NOT_APPROVED, "Le club doit être homologué FEBBA (statut APPROVED) pour publier des offres.");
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
                "SELECT id, club_account_id, title, position, level, description, created_at, updated_at FROM club_offers WHERE club_account_id = ? ORDER BY created_at DESC",
                new Object[]{clubAccountId},
                (rs, rowNum) -> new ClubOffer(
                        UUID.fromString(rs.getString("id")),
                        UUID.fromString(rs.getString("club_account_id")),
                        rs.getString("title"),
                        rs.getString("position"),
                        rs.getString("level"),
                        rs.getString("description"),
                        rs.getObject("created_at", LocalDate.class),
                        rs.getObject("updated_at", LocalDate.class)
                )
        );
    }

    public ClubOffer getOfferById(UUID offerId) {
        ClubOffer offer = jdbc.queryForObject(
                "SELECT id, club_account_id, title, position, level, description, created_at, updated_at FROM club_offers WHERE id = ?",
                new Object[]{offerId},
                (rs, rowNum) -> new ClubOffer(
                        UUID.fromString(rs.getString("id")),
                        UUID.fromString(rs.getString("club_account_id")),
                        rs.getString("title"),
                        rs.getString("position"),
                        rs.getString("level"),
                        rs.getString("description"),
                        rs.getObject("created_at", LocalDate.class),
                        rs.getObject("updated_at", LocalDate.class)
                )
        );
        if (offer == null) {
            throw new AuthService.AuthFailure(404, OFFER_NOT_FOUND, "Offre de recrutement introuvable.");
        }
        return offer;
    }

    @Transactional
    public ClubOffer updateOffer(UUID offerId, String title, String position, String level, String description) {
        ClubOffer existing = getOfferById(offerId);

        boolean hasChanges = false;
        if (title != null && !title.isBlank()) {
            jdbc.update(
                    "UPDATE club_offers SET title = ?, updated_at = NOW() WHERE id = ?",
                    title, offerId);
            hasChanges = true;
        }
        if (position != null && !position.isBlank()) {
            jdbc.update(
                    "UPDATE club_offers SET position = ?, updated_at = NOW() WHERE id = ?",
                    position, offerId);
            hasChanges = true;
        }
        if (level != null && !level.isBlank()) {
            jdbc.update(
                    "UPDATE club_offers SET level = ?, updated_at = NOW() WHERE id = ?",
                    level, offerId);
            hasChanges = true;
        }
        if (description != null && !description.isBlank()) {
            jdbc.update(
                    "UPDATE club_offers SET description = ?, updated_at = NOW() WHERE id = ?",
                    description, offerId);
            hasChanges = true;
        }
        if (!hasChanges) {
            throw new AuthService.AuthFailure(400, "NO_CHANGES", "Aucune modification apportée.");
        }

        return getOfferById(offerId);
    }

    @Transactional
    public void deleteOffer(UUID offerId) {
        jdbc.update("DELETE FROM club_offers WHERE id = ?", offerId);
    }

    public List<ClubOffer> searchOffers(String position, String level) {
        String sql = "SELECT id, club_account_id, title, position, level, description, created_at, updated_at FROM club_offers WHERE 1=1 ";
        java.util.List<Object> paramList = new java.util.ArrayList<>();
        if (position != null && !position.isBlank()) {
            sql += "AND position = ? ";
            paramList.add(position);
        }
        if (level != null && !level.isBlank()) {
            sql += "AND level = ? ";
            paramList.add(level);
        }
        return jdbc.query(sql + "ORDER BY created_at DESC",
                paramList.toArray(new String[0]),
                (rs, rowNum) -> new ClubOffer(
                        UUID.fromString(rs.getString("id")),
                        UUID.fromString(rs.getString("club_account_id")),
                        rs.getString("title"),
                        rs.getString("position"),
                        rs.getString("level"),
                        rs.getString("description"),
                        rs.getObject("created_at", LocalDate.class),
                        rs.getObject("updated_at", LocalDate.class)
                )
        );
    }
}
