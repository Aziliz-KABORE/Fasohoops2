package bf.fasohoops.api.common.error;

import com.fasterxml.jackson.annotation.JsonInclude;

/**
 * Détail d'une violation de validation dans une réponse Problem Details.
 *
 * <p>Chaque entrée identifie le champ en erreur et la raison du rejet.
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record ApiValidationError(
        /** Nom du champ en erreur (notation pointée pour les objets imbriqués). */
        String field,
        /** Message d'erreur lisible destiné à l'utilisateur. */
        String message
) {
    public static ApiValidationError of(String field, String message) {
        return new ApiValidationError(field, message);
    }
}
