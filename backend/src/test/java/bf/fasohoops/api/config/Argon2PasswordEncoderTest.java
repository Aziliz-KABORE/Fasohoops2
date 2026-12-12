package bf.fasohoops.api.config;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.assertj.core.api.Assertions.assertThat;

@DisplayName("Tranche 0 : Vérification Argon2id (section 6.2)")
class Argon2PasswordEncoderTest {

    private final SecurityConfig securityConfig = new SecurityConfig();
    private final PasswordEncoder encoder = securityConfig.passwordEncoder();

    @Test
    @DisplayName("Le mot de passe doit être encodé en Argon2id par défaut et vérifiable")
    void shouldEncodeWithArgon2idByDefault() {
        long startNs = System.nanoTime();
        String hash = encoder.encode("FasoHoops#2026!");
        long elapsedMs = (System.nanoTime() - startNs) / 1_000_000;

        assertThat(hash)
                .as("Le hash doit utiliser le préfixe {argon2}")
                .startsWith("{argon2}$argon2id$");
        assertThat(encoder.matches("FasoHoops#2026!", hash)).isTrue();
        assertThat(encoder.matches("WrongPassword!", hash)).isFalse();
        assertThat(elapsedMs).isGreaterThanOrEqualTo(0L);
    }
}
