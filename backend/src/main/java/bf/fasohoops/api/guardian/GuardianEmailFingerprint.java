package bf.fasohoops.api.guardian;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.text.Normalizer;
import java.util.HexFormat;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/** Versioned HMAC fingerprint for normalized guardian e-mail addresses. */
@Component
public final class GuardianEmailFingerprint {

    private final byte[] key;
    private final String version;

    public GuardianEmailFingerprint(
            @Value("${app.guardian.email-hmac-key:}") String key,
            @Value("${app.guardian.email-hmac-key-version:v1}") String version) {
        if (key == null || key.isBlank()) {
            throw new IllegalArgumentException("GUARDIAN_EMAIL_HMAC_KEY est obligatoire.");
        }
        if (version == null || version.isBlank()) {
            throw new IllegalArgumentException("La version de clé HMAC est obligatoire.");
        }
        this.key = key.getBytes(StandardCharsets.UTF_8);
        this.version = version.trim();
    }

    public String version() {
        return version;
    }

    public String fingerprint(String email) {
        try {
            var mac = javax.crypto.Mac.getInstance("HmacSHA256");
            mac.init(new javax.crypto.spec.SecretKeySpec(key, "HmacSHA256"));
            return HexFormat.of().formatHex(mac.doFinal(normalize(email).getBytes(StandardCharsets.UTF_8)));
        } catch (java.security.InvalidKeyException | NoSuchAlgorithmException ex) {
            throw new IllegalStateException("Impossible de calculer l'empreinte e-mail.", ex);
        }
    }

    public boolean matches(String email, String expectedFingerprint, String expectedVersion) {
        if (expectedFingerprint == null || !version.equals(expectedVersion)) {
            return false;
        }
        return MessageDigest.isEqual(
                fingerprint(email).getBytes(StandardCharsets.US_ASCII),
                expectedFingerprint.trim().getBytes(StandardCharsets.US_ASCII));
    }

    static String normalize(String email) {
        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("L'adresse e-mail est obligatoire.");
        }
        return Normalizer.normalize(email, Normalizer.Form.NFKC).trim().toLowerCase(Locale.ROOT);
    }
}
