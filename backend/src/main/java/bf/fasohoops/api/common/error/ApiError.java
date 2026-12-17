package bf.fasohoops.api.common.error;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.time.Instant;
import java.util.List;

/**
 * Réponse RFC 9457 (Problem Details for HTTP APIs) et extensions métier stables.
 *
 * <p>Format de réponse : {@code application/problem+json}
 *
 * <p>Exemple :
 * <pre>{@code
 * {
 *   "type": "https://fasohoops.bf/errors/validation",
 *   "title": "Données invalides",
 *   "status": 400,
 *   "code": "VALIDATION_FAILED",
 *   "detail": "Un ou plusieurs champs sont invalides.",
 *   "instance": "/api/v1/auth/register",
 *   "timestamp": "2026-01-01T00:00:00Z",
 *   "violations": [
 *     { "field": "password", "message": "Taille minimale : 10 caractères" }
 *   ]
 * }
 * }</pre>
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApiError {

    private final String type;
    private final String title;
    private final int status;
    private final String code;
    private final String detail;
    private final String instance;
    private final Instant timestamp;
    private final List<ApiValidationError> violations;

    private ApiError(Builder builder) {
        this.type = builder.type;
        this.title = builder.title;
        this.status = builder.status;
        this.code = builder.code;
        this.detail = builder.detail;
        this.instance = builder.instance;
        this.timestamp = builder.timestamp != null ? builder.timestamp : Instant.now();
        this.violations = builder.violations;
    }

    // Getters
    public String getType()       { return type; }
    public String getTitle()      { return title; }
    public int    getStatus()     { return status; }
    public String getCode()       { return code; }
    public String getDetail()     { return detail; }
    public String getInstance()   { return instance; }
    public Instant getTimestamp() { return timestamp; }
    public List<ApiValidationError> getViolations() { return violations; }

    public static Builder builder() { return new Builder(); }

    public static final class Builder {
        private String type;
        private String title;
        private int status;
        private String code;
        private String detail;
        private String instance;
        private Instant timestamp;
        private List<ApiValidationError> violations;

        private Builder() {}

        public Builder type(String type)             { this.type = type;           return this; }
        public Builder title(String title)           { this.title = title;         return this; }
        public Builder status(int status)            { this.status = status;       return this; }
        public Builder code(String code)             { this.code = code;           return this; }
        public Builder detail(String detail)         { this.detail = detail;       return this; }
        public Builder instance(String instance)     { this.instance = instance;   return this; }
        public Builder timestamp(Instant timestamp)  { this.timestamp = timestamp; return this; }
        public Builder violations(List<ApiValidationError> v) { this.violations = v; return this; }

        public ApiError build() { return new ApiError(this); }
    }
}
