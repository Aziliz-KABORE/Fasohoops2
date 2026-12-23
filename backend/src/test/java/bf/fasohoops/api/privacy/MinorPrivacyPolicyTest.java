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

    @Test
    void adminWithoutValidationStatusCanAccessMinorProfileButPendingAdminCannot() {
        UUID playerId = UUID.randomUUID();
        var minorWithConsent = new MinorPrivacyPolicy.PlayerPrivacyState(playerId, true, true, true);
        var adminNotApplicable = new MinorPrivacyPolicy.ViewerContext(
                UUID.randomUUID(), AuthService.UserRole.ADMIN, AuthService.ValidationStatus.NOT_APPLICABLE, false);
        var adminApproved = new MinorPrivacyPolicy.ViewerContext(
                UUID.randomUUID(), AuthService.UserRole.ADMIN, AuthService.ValidationStatus.APPROVED, false);
        var adminPending = new MinorPrivacyPolicy.ViewerContext(
                UUID.randomUUID(), AuthService.UserRole.ADMIN, AuthService.ValidationStatus.PENDING, false);

        assertTrue(policy.canViewProfile(adminNotApplicable, minorWithConsent));
        assertTrue(policy.isContactVisible(adminNotApplicable, minorWithConsent));
        assertTrue(policy.canViewProfile(adminApproved, minorWithConsent));
        assertFalse(policy.canViewProfile(adminPending, minorWithConsent));
    }

    @Test
    void masksMinorDisplayNameForRecruitersAndAgentsOnly() {
        UUID playerId = UUID.randomUUID();
        String fullName = "Boukary Compaore";
        var club = new MinorPrivacyPolicy.ViewerContext(
                UUID.randomUUID(), AuthService.UserRole.CLUB, AuthService.ValidationStatus.APPROVED, false);
        var coach = new MinorPrivacyPolicy.ViewerContext(
                UUID.randomUUID(), AuthService.UserRole.COACH, AuthService.ValidationStatus.APPROVED, false);
        var agent = new MinorPrivacyPolicy.ViewerContext(
                UUID.randomUUID(), AuthService.UserRole.AGENT, AuthService.ValidationStatus.APPROVED, false);
        var guardian = new MinorPrivacyPolicy.ViewerContext(
                UUID.randomUUID(), AuthService.UserRole.GUARDIAN, AuthService.ValidationStatus.NOT_APPLICABLE, true);
        var admin = new MinorPrivacyPolicy.ViewerContext(
                UUID.randomUUID(), AuthService.UserRole.ADMIN, AuthService.ValidationStatus.NOT_APPLICABLE, false);
        var owner = new MinorPrivacyPolicy.ViewerContext(
                playerId, AuthService.UserRole.PLAYER, AuthService.ValidationStatus.NOT_APPLICABLE, false);

        assertEquals("Boukary C.", policy.visibleDisplayName(fullName, playerId, club, true));
        assertEquals("Boukary C.", policy.visibleDisplayName(fullName, playerId, coach, true));
        assertEquals("Boukary C.", policy.visibleDisplayName(fullName, playerId, agent, true));
        assertEquals(fullName, policy.visibleDisplayName(fullName, playerId, guardian, true));
        assertEquals(fullName, policy.visibleDisplayName(fullName, playerId, admin, true));
        assertEquals(fullName, policy.visibleDisplayName(fullName, playerId, owner, true));
        assertEquals(fullName, policy.visibleDisplayName(fullName, playerId, club, false));
        assertEquals("Boukary", policy.visibleDisplayName("Boukary", playerId, club, true));
        assertNull(policy.visibleDisplayName(null, playerId, club, true));
    }
}
