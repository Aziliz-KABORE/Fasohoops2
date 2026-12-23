package bf.fasohoops.api.players;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class PlayerModerationService {
    private final JdbcTemplate jdbc;

    public PlayerModerationService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Transactional
    public ModerationResult hide(UUID playerId, UUID adminId, String reason) {
        return moderate(playerId, adminId, reason, "HIDDEN", "HIDE");
    }

    @Transactional
    public ModerationResult reject(UUID playerId, UUID adminId, String reason) {
        return moderate(playerId, adminId, reason, "REJECTED", "REJECT");
    }

    private ModerationResult moderate(UUID playerId, UUID adminId, String reason, String next, String action) {
        int changed = jdbc.update("""
                UPDATE player_profiles
                   SET moderation_status=?, rejection_reason=?, moderated_by=?, moderated_at=NOW(),
                       appeal_requested_at=NULL, appeal_reviewed_by=NULL, appeal_reviewed_at=NULL, updated_at=NOW()
                 WHERE account_id=? AND moderation_status IN ('PUBLISHED','REINSTATED')
                """, next, reason.trim(), adminId, playerId);
        if (changed != 1) {
            throw conflict("PLAYER_MODERATION_STATE_CONFLICT",
                    "Le profil ne peut pas être masqué ou rejeté dans son état actuel.");
        }
        audit(playerId, adminId, action, reason);
        return new ModerationResult(next);
    }

    @Transactional
    public ModerationResult requestAppeal(UUID playerId, UUID playerAccountId, String message) {
        int changed = jdbc.update("""
                UPDATE player_profiles
                   SET moderation_status='APPEAL_REQUESTED', appeal_requested_at=NOW(), updated_at=NOW()
                 WHERE account_id=? AND moderation_status IN ('HIDDEN','REJECTED') AND appeal_requested_at IS NULL
                """, playerId);
        if (changed != 1) {
            throw conflict("PLAYER_APPEAL_NOT_ALLOWED", "Aucun appel n'est possible dans l'état actuel.");
        }
        audit(playerId, playerAccountId, "APPEAL_REQUEST", message);
        return new ModerationResult("APPEAL_REQUESTED");
    }

    @Transactional
    public ModerationResult beginAppealReview(UUID playerId, UUID adminId, String reason) {
        int changed = jdbc.update("""
                UPDATE player_profiles
                   SET moderation_status='UNDER_REVIEW', appeal_reviewed_by=?, appeal_reviewed_at=NOW(), updated_at=NOW()
                 WHERE account_id=? AND moderation_status='APPEAL_REQUESTED' AND moderated_by IS DISTINCT FROM ?
                """, adminId, playerId, adminId);
        if (changed != 1) {
            throw conflict("APPEAL_REVIEWER_MUST_DIFFER",
                    "L'appel doit être traité par un ADMIN différent de l'auteur de la décision initiale.");
        }
        audit(playerId, adminId, "APPEAL_REVIEW", reason);
        return new ModerationResult("UNDER_REVIEW");
    }

    @Transactional
    public ModerationResult decideAppeal(UUID playerId, UUID adminId, AppealDecision decision, String reason) {
        String next = decision == AppealDecision.REINSTATE ? "REINSTATED" : "REJECTION_CONFIRMED";
        String storedReason = decision == AppealDecision.REINSTATE ? null : reason.trim();
        int changed = jdbc.update("""
                UPDATE player_profiles
                   SET moderation_status=?, rejection_reason=?, updated_at=NOW()
                 WHERE account_id=? AND moderation_status='UNDER_REVIEW' AND appeal_reviewed_by=?
                """, next, storedReason, playerId, adminId);
        if (changed != 1) {
            throw conflict("APPEAL_DECISION_NOT_ALLOWED",
                    "Seul l'ADMIN chargé de cet appel peut le conclure.");
        }
        audit(playerId, adminId,
                decision == AppealDecision.REINSTATE ? "REINSTATE" : "CONFIRM_REJECTION", reason);
        return new ModerationResult(next);
    }

    private void audit(UUID playerId, UUID actorId, String action, String reason) {
        jdbc.update("INSERT INTO player_moderation_audit(player_account_id,actor_account_id,action,reason) VALUES (?,?,?,?)",
                playerId, actorId, action, reason.trim());
    }

    private PlayerProfileService.ProfileFailure conflict(String code, String detail) {
        return new PlayerProfileService.ProfileFailure(409, code, detail);
    }

    public enum AppealDecision { REINSTATE, CONFIRM_REJECTION }
    public record ModerationResult(String moderationStatus) {}
}
