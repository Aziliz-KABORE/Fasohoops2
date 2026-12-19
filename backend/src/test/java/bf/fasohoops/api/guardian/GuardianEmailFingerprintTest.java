package bf.fasohoops.api.guardian;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class GuardianEmailFingerprintTest {

    @Test
    void fingerprintNormalizesAddressAndUsesKeyVersion() {
        GuardianEmailFingerprint fingerprint = new GuardianEmailFingerprint("test-key", "v1");

        String first = fingerprint.fingerprint(" Parent@Example.TEST ");
        String second = fingerprint.fingerprint("parent@example.test");

        assertTrue(fingerprint.matches("PARENT@example.test", first, "v1"));
        assertTrue(first.length() == 64);
        assertNotEquals(first, new GuardianEmailFingerprint("other-key", "v1").fingerprint(second));
        assertFalse(fingerprint.matches("parent@example.test", first, "v2"));
    }
}
