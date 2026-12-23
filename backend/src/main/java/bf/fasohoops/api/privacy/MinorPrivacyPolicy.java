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
        if (viewer.role() == AuthService.UserRole.ADMIN
                && viewer.validationStatus() == AuthService.ValidationStatus.APPROVED) {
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
        if (viewer.role() == AuthService.UserRole.ADMIN
                && viewer.validationStatus() == AuthService.ValidationStatus.APPROVED) {
            return true;
        }
        if (!canViewProfile(viewer, player)) {
            return false;
        }
        return viewer.validationStatus() == AuthService.ValidationStatus.APPROVED;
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
