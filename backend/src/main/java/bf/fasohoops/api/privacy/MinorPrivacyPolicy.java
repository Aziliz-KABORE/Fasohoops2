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

    public String ageBand(LocalDate birthDate, LocalDate referenceDate) {
        if (birthDate == null) {
            return "MINEUR";
        }
        int years = Period.between(birthDate, referenceDate).getYears();
        if (years < 15) {
            return "U15";
        }
        if (years < 18) {
            return "U18";
        }
        if (years < 20) {
            return "U20";
        }
        return "SENIOR";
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
            // Unvalidated agents are strictly denied access to minor profiles (section 6.4).
            if (viewer.role() == AuthService.UserRole.AGENT
                    && viewer.validationStatus() != AuthService.ValidationStatus.APPROVED) {
                return false;
            }
            return viewer.role() == AuthService.UserRole.CLUB
                    || viewer.role() == AuthService.UserRole.COACH
                    || viewer.role() == AuthService.UserRole.AGENT;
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
