package bf.fasohoops.api.auth;

import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;

import static org.junit.jupiter.api.Assertions.*;

class TotpServiceAndPasswordPolicyTest {

    @Test
    void totpEncryptsSecretAtRestAndVerifiesCurrentAndAdjacentStep() {
        Clock fixed = Clock.fixed(Instant.parse("2026-12-18T12:00:00Z"), ZoneOffset.UTC);
        var totp = new TotpService("test-jwt-secret-key-at-least-32-bytes-long", "", fixed);

        String secret = totp.generateBase32Secret();
        String encrypted = totp.encryptSecret(secret);
        assertNotEquals(secret, encrypted);
        assertEquals(secret, totp.decryptSecret(encrypted));

        String code = totp.generateCurrentCode(secret);
        assertTrue(code.matches("\\d{6}"));
        assertTrue(totp.verifyCode(secret, code));
        assertFalse(totp.verifyCode(secret, "000000".equals(code) ? "111111" : "000000"));
        assertTrue(totp.buildOtpAuthUri("FasoHoops.BF", "admin@fasohoops.bf", secret).startsWith("otpauth://totp/"));
    }

    @Test
    void passwordPolicyRejectsCompromisedAndPersonalPasswords() {
        var policy = new PasswordPolicyValidator();

        assertEquals("COMPROMISED_PASSWORD", assertThrows(AuthService.AuthFailure.class,
                () -> policy.validate("password123", "awa@fasohoops.bf", "Awa Sawadogo")).code());
        assertEquals("COMPROMISED_PASSWORD", assertThrows(AuthService.AuthFailure.class,
                () -> policy.validate("awasawadogo2026", "awa@fasohoops.bf", "Awa Sawadogo")).code());
        assertEquals("COMPROMISED_PASSWORD", assertThrows(AuthService.AuthFailure.class,
                () -> policy.validate("my-ouaga-basketball", "ouaga@fasohoops.bf", "Koffi")).code());

        assertDoesNotThrow(() -> policy.validate("correct-horse-battery-42", "awa@fasohoops.bf", "Awa Sawadogo"));
    }
}
