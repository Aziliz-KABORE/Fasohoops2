package bf.fasohoops.api.privacy;

import bf.fasohoops.api.auth.AuthService;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class MinorPrivacyPolicyTest {

    private final MinorPrivacyPolicy policy = new MinorPrivacyPolicy();

    @Test
    void unknownBirthDateIsNeverTreatedAsAdult() {
        LocalDate ref = LocalDate.of(2026, 12, 18);
        assertTrue(policy.isMinor(null, ref));
        assertTrue(policy.isMinor(LocalDate.of(2009, 5, 1), ref));
        assertTrue(policy.isMinor(LocalDate.of(2008, 12, 19), ref));
        assertFalse(policy.isMinor(LocalDate.of(2004, 1, 1), ref));
    }

    @Test
    void enforcesConsentAndValidatedRecruiterForMinorProfiles() {
        UUID playerId = UUID.randomUUID();
        var minorNoConsent = new MinorPrivacyPolicy.PlayerPrivacyState(playerId, true, false, false);
        var minorWithConsent = new MinorPrivacyPolicy.PlayerPrivacyState(playerId, true, true, true);

        var unvalidatedAgent = new MinorPrivacyPolicy.ViewerContext(
                UUID.randomUUID(), AuthService.UserRole.AGENT, AuthService.ValidationStatus.PENDING, false);
        var validatedAgent = new MinorPrivacyPolicy.ViewerContext(
                UUID.randomUUID(), AuthService.UserRole.AGENT, AuthService.ValidationStatus.APPROVED, false);
        var unvalidatedClub = new MinorPrivacyPolicy.ViewerContext(
                UUID.randomUUID(), AuthService.UserRole.CLUB, AuthService.ValidationStatus.PENDING, false);
        var validatedClub = new MinorPrivacyPolicy.ViewerContext(
                UUID.randomUUID(), AuthService.UserRole.CLUB, AuthService.ValidationStatus.APPROVED, false);
        var publicViewer = new MinorPrivacyPolicy.ViewerContext(null, null, null, false);

        assertFalse(policy.canViewProfile(publicViewer, minorWithConsent));
        assertFalse(policy.isContactVisible(publicViewer, minorWithConsent));

        assertFalse(policy.canViewProfile(validatedClub, minorNoConsent));
        assertFalse(policy.canViewProfile(unvalidatedAgent, minorWithConsent));
        assertFalse(policy.canViewProfile(validatedAgent, minorWithConsent));
        assertFalse(policy.canViewProfile(unvalidatedClub, minorWithConsent));
        assertTrue(policy.canViewProfile(validatedClub, minorWithConsent));
        assertTrue(policy.isContactVisible(validatedClub, minorWithConsent));
    }
}
