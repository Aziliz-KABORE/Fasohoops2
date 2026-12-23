package bf.fasohoops.api.privacy;

import bf.fasohoops.api.auth.AuthService;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.Period;
import java.util.UUID;

/**
 * Server-side minor protection and visibility rules (sections 6.3 & 6.4).
 * Unknown birth dates are NEVER treated as adult.
 */
@Component
public class MinorPrivacyPolicy {

    public boolean isMinor(LocalDate birthDate, LocalDate referenceDate) {
        if (birthDate == null) {
            return true;
        }
        return Period.between(birthDate, referenceDate).getYears() < 18;
    }

    public boolean canViewProfile(ViewerContext viewer, PlayerPrivacyState player) {
        if (viewer == null || viewer.accountId() == null) {
            return !player.minor() && player.discoverable();
        }
        if (viewer.accountId().equals(player.accountId())) {
            return true;
        }
        if (isAdmin(viewer)) {
            return true;
        }
        if (viewer.linkedActiveGuardian()) {
            return true;
        }
        if (player.minor()) {
            if (!player.hasActiveConsent() || !player.discoverable()) {
                return false;
            }
            // Aucun accès aux mineurs par défaut pour les agents : un mandat
            // accepté par le tuteur n'existe pas encore. Les clubs et
            // entraîneurs doivent être validés FEBBA (statut APPROVED).
            if (viewer.validationStatus() != AuthService.ValidationStatus.APPROVED) {
                return false;
            }
            return viewer.role() == AuthService.UserRole.CLUB
                    || viewer.role() == AuthService.UserRole.COACH;
        }
        return player.discoverable();
    }

    public boolean isContactVisible(ViewerContext viewer, PlayerPrivacyState player) {
        if (viewer == null || viewer.accountId() == null) {
            return false;
        }
        if (viewer.accountId().equals(player.accountId()) || viewer.linkedActiveGuardian()) {
            return true;
        }
        if (isAdmin(viewer)) {
            return true;
        }
        if (!canViewProfile(viewer, player)) {
            return false;
        }
        return viewer.validationStatus() == AuthService.ValidationStatus.APPROVED;
    }

    /**
     * Nom affiché selon la matrice de la décision 25 : pour un mineur, seul le
     * propriétaire, un tuteur lié ou un ADMIN FEBBA voient le nom complet ; les
     * autres (recruteurs validés) reçoivent prénom + initiale.
     */
    public String visibleDisplayName(String fullName, UUID playerAccountId, ViewerContext viewer, boolean minor) {
        if (fullName == null || !minor) {
            return fullName;
        }
        boolean self = viewer != null && viewer.accountId() != null
                && viewer.accountId().equals(playerAccountId);
        boolean privileged = self || (viewer != null && viewer.linkedActiveGuardian()) || isAdmin(viewer);
        return privileged ? fullName : firstNameWithInitial(fullName);
    }

    private static boolean isAdmin(ViewerContext viewer) {
        return viewer != null
                && viewer.role() == AuthService.UserRole.ADMIN
                && (viewer.validationStatus() == AuthService.ValidationStatus.NOT_APPLICABLE
                || viewer.validationStatus() == AuthService.ValidationStatus.APPROVED);
    }

    static String firstNameWithInitial(String fullName) {
        String trimmed = fullName == null ? "" : fullName.trim();
        if (trimmed.isEmpty()) {
            return trimmed;
        }
        String[] parts = trimmed.split("\\s+");
        if (parts.length == 1) {
            return parts[0];
        }
        String initial = parts[parts.length - 1].substring(0, 1).toUpperCase(java.util.Locale.ROOT);
        return parts[0] + " " + initial + ".";
    }

    public record ViewerContext(UUID accountId,
                                AuthService.UserRole role,
                                AuthService.ValidationStatus validationStatus,
                                boolean linkedActiveGuardian) {}

    public record PlayerPrivacyState(UUID accountId,
                                     boolean minor,
                                     boolean discoverable,
                                     boolean hasActiveConsent) {}
}
