package bf.fasohoops.api.common.error;

import com.fasterxml.jackson.annotation.JsonInclude;

/**
 * Détail d'une violation de validation dans une erreur 400 RFC 7807.
 *
 * <p>Chaque entrée identifie le champ en erreur et la raison du rejet.
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record ApiValidationError(
        /** Nom du champ en erreur (notation pointée pour les objets imbriqués). */
        String field,
        /** Valeur rejetée (peut être null pour les champs absents). */
        Object rejectedValue,
        /** Message d'erreur lisible destiné à l'utilisateur. */
        String message
) {
    /** Factory method pour simplifier la construction. */
    public static ApiValidationError of(String field, Object rejectedValue, String message) {
        return new ApiValidationError(field, rejectedValue, message);
    }

    public static ApiValidationError of(String field, String message) {
        return new ApiValidationError(field, null, message);
    }
}
