package bf.fasohoops.api.config;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertThrows;

class ProdSecurityConfigValidatorTest {

    @Test
    void productionRefusesMissingGuardianEmailHmacKey() {
        ProdSecurityConfigValidator validator = new ProdSecurityConfigValidator(
                "a-real-production-jwt-secret", true, "");
        assertThrows(IllegalStateException.class, validator::validate);
    }
}
