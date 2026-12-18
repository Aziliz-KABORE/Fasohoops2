package bf.fasohoops.api.auth;

import org.springframework.stereotype.Component;

import java.util.Locale;
import java.util.Set;

/**
 * Validates passwords against minimum complexity and a curated set of breached/trivial passwords
 * as required by section 6.2 of the specification.
 */
@Component
public class PasswordPolicyValidator {

    private static final Set<String> COMPROMISED_PASSWORDS = Set.of(
            "password", "password123", "password1234", "1234567890", "123456789012",
            "qwertyuiop", "azertyuiop", "azerty1234", "qwerty1234", "admin12345",
            "welcome123", "letmein123", "basketball", "basketball1", "fasohoops",
            "fasohoops123", "burkinafaso", "ouagadougou", "changeme123", "iloveyou123",
            "0000000000", "1111111111", "aaaaaaaaaa", "passw0rd123", "motdepasse",
            "motdepasse123"
    );

    public void validate(String password, String email, String fullName) {
        if (password == null || password.length() < 10 || password.length() > 128) {
            throw new AuthService.AuthFailure(400, "WEAK_PASSWORD",
                    "Le mot de passe doit contenir entre 10 et 128 caractères.");
        }
        String lower = password.toLowerCase(Locale.ROOT);
        if (COMPROMISED_PASSWORDS.contains(lower)) {
            throw new AuthService.AuthFailure(400, "COMPROMISED_PASSWORD",
                    "Ce mot de passe est trop courant ou compromis. Choisissez-en un autre.");
        }
        if (hasOnlyRepeatedCharacters(lower)) {
            throw new AuthService.AuthFailure(400, "COMPROMISED_PASSWORD",
                    "Ce mot de passe est trop prévisible. Choisissez-en un autre.");
        }
        if (email != null) {
            int at = email.indexOf('@');
            String localPart = (at > 0 ? email.substring(0, at) : email).trim().toLowerCase(Locale.ROOT);
            if (localPart.length() >= 4 && lower.contains(localPart)) {
                throw new AuthService.AuthFailure(400, "COMPROMISED_PASSWORD",
                        "Le mot de passe ne doit pas contenir votre adresse e-mail.");
            }
        }
        if (fullName != null) {
            String compactName = fullName.trim().toLowerCase(Locale.ROOT).replaceAll("\\s+", "");
            if (compactName.length() >= 4 && lower.contains(compactName)) {
                throw new AuthService.AuthFailure(400, "COMPROMISED_PASSWORD",
                        "Le mot de passe ne doit pas contenir votre nom.");
            }
        }
    }

    private boolean hasOnlyRepeatedCharacters(String value) {
        return value.chars().distinct().count() <= 2;
    }
}
