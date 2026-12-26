package bf.fasohoops.api.common.error;

import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.servlet.resource.NoResourceFoundException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.dao.DataIntegrityViolationException;
import jakarta.validation.ConstraintViolationException;
import bf.fasohoops.api.auth.AuthRateLimiter;
import bf.fasohoops.api.auth.AuthService;
import bf.fasohoops.api.players.PlayerProfileService;
import org.springframework.http.HttpHeaders;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;
import java.util.NoSuchElementException;

/**
 * Gestionnaire global des exceptions — traduit toutes les erreurs en RFC 9457.
 *
 * <p>Règles :
 * <ul>
 *   <li>Aucun détail interne (stack trace, SQL) n'est renvoyé au client.</li>
 *   <li>Les erreurs 500 sont journalisées côté serveur.</li>
 *   <li>Le champ {@code code} est stable entre versions pour le frontend.</li>
 * </ul>
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);
    private static final String BASE_TYPE = "https://fasohoops.bf/errors/";
    private static final String PROBLEM_JSON = "application/problem+json";

    @ExceptionHandler(AuthService.AuthFailure.class)
    public ResponseEntity<ApiError> handleAuthFailure(AuthService.AuthFailure ex, HttpServletRequest request) {
        HttpStatus status = HttpStatus.valueOf(ex.status());
        ApiError body = ApiError.builder().type(BASE_TYPE + ex.code().toLowerCase())
                .title(status.getReasonPhrase()).status(status.value()).code(ex.code())
                .detail(ex.getMessage()).instance(request.getRequestURI()).build();
        return problem(status, body);
    }

    @ExceptionHandler(PlayerProfileService.ProfileFailure.class)
    public ResponseEntity<ApiError> handlePlayerProfileFailure(PlayerProfileService.ProfileFailure ex,
                                                                HttpServletRequest request) {
        HttpStatus status = HttpStatus.valueOf(ex.status());
        ApiError body = ApiError.builder().type(BASE_TYPE + ex.code().toLowerCase())
                .title(status.getReasonPhrase()).status(status.value()).code(ex.code())
                .detail(ex.getMessage()).instance(request.getRequestURI()).build();
        return problem(status, body);
    }

    @ExceptionHandler(AuthRateLimiter.RateLimitExceededException.class)
    public ResponseEntity<ApiError> handleRateLimit(AuthRateLimiter.RateLimitExceededException ex, HttpServletRequest request) {
        ApiError body = ApiError.builder().type(BASE_TYPE + "rate_limit_exceeded")
                .title("Trop de requêtes").status(HttpStatus.TOO_MANY_REQUESTS.value()).code("RATE_LIMIT_EXCEEDED")
                .detail(ex.getMessage()).instance(request.getRequestURI()).build();
        return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                .header(HttpHeaders.RETRY_AFTER, String.valueOf(ex.retryAfterSeconds()))
                .contentType(MediaType.parseMediaType(PROBLEM_JSON))
                .body(body);
    }

    // -------------------------------------------------------------------------
    // 400 — Validation Bean Validation
    // -------------------------------------------------------------------------

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiError> handleValidation(
            MethodArgumentNotValidException ex,
            HttpServletRequest request) {

        List<ApiValidationError> violations = ex.getBindingResult().getAllErrors().stream()
                .map(error -> {
                    if (error instanceof FieldError fe) {
                        return ApiValidationError.of(fe.getField(), fe.getDefaultMessage());
                    }
                    return ApiValidationError.of(error.getObjectName(), error.getDefaultMessage());
                })
                .toList();

        ApiError body = ApiError.builder()
                .type(BASE_TYPE + "validation")
                .title("Données invalides")
                .status(HttpStatus.BAD_REQUEST.value())
                .code("VALIDATION_FAILED")
                .detail("Un ou plusieurs champs sont invalides.")
                .instance(request.getRequestURI())
                .violations(violations)
                .build();

        return problem(HttpStatus.BAD_REQUEST, body);
    }

    // -------------------------------------------------------------------------
    // 400 — JSON malformé / illisible
    // -------------------------------------------------------------------------

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ApiError> handleUnreadable(
            HttpMessageNotReadableException ex,
            HttpServletRequest request) {
        log.debug("Malformed request body on {}: {}", request.getRequestURI(), ex.getMessage());
        ApiError body = ApiError.builder()
                .type(BASE_TYPE + "bad-request")
                .title("Requête invalide")
                .status(HttpStatus.BAD_REQUEST.value())
                .code("MALFORMED_REQUEST")
                .detail("Le corps de la requête est invalide ou illisible.")
                .instance(request.getRequestURI())
                .build();
        return problem(HttpStatus.BAD_REQUEST, body);
    }

    // -------------------------------------------------------------------------
    // 400 — Type de paramètre invalide
    // -------------------------------------------------------------------------

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ApiError> handleTypeMismatch(
            MethodArgumentTypeMismatchException ex,
            HttpServletRequest request) {
        ApiError body = ApiError.builder()
                .type(BASE_TYPE + "bad-request")
                .title("Paramètre invalide")
                .status(HttpStatus.BAD_REQUEST.value())
                .code("INVALID_PARAMETER")
                .detail("Un paramètre de requête est invalide.")
                .instance(request.getRequestURI())
                .build();
        return problem(HttpStatus.BAD_REQUEST, body);
    }

    // -------------------------------------------------------------------------
    // 400 — Violation de contrainte (paramètres/path/query)
    // -------------------------------------------------------------------------

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ApiError> handleConstraintViolation(
            ConstraintViolationException ex,
            HttpServletRequest request) {
        List<ApiValidationError> violations = ex.getConstraintViolations().stream()
                .map(v -> ApiValidationError.of(String.valueOf(v.getPropertyPath()), v.getMessage()))
                .toList();
        ApiError body = ApiError.builder()
                .type(BASE_TYPE + "validation")
                .title("Données invalides")
                .status(HttpStatus.BAD_REQUEST.value())
                .code("VALIDATION_FAILED")
                .detail("Un ou plusieurs paramètres sont invalides.")
                .instance(request.getRequestURI())
                .violations(violations)
                .build();
        return problem(HttpStatus.BAD_REQUEST, body);
    }

    // -------------------------------------------------------------------------
    // 409 — Conflit d'intégrité (contrainte BD)
    // -------------------------------------------------------------------------

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ApiError> handleDataIntegrity(
            DataIntegrityViolationException ex,
            HttpServletRequest request) {
        // Ne jamais exposer le détail SQL/contrainte au client.
        log.warn("Data integrity violation on {} {}", request.getMethod(), request.getRequestURI());
        ApiError body = ApiError.builder()
                .type(BASE_TYPE + "conflict")
                .title("Conflit de données")
                .status(HttpStatus.CONFLICT.value())
                .code("DATA_CONFLICT")
                .detail("La requête entre en conflit avec l'état actuel des données.")
                .instance(request.getRequestURI())
                .build();
        return problem(HttpStatus.CONFLICT, body);
    }

    // -------------------------------------------------------------------------
    // 401 — Non authentifié
    // -------------------------------------------------------------------------

    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<ApiError> handleAuthentication(
            AuthenticationException ex,
            HttpServletRequest request) {

        log.debug("Authentication failure on {}: {}", request.getRequestURI(), ex.getMessage());

        ApiError body = ApiError.builder()
                .type(BASE_TYPE + "unauthorized")
                .title("Non authentifié")
                .status(HttpStatus.UNAUTHORIZED.value())
                .code("UNAUTHORIZED")
                .detail("Authentification requise.")
                .instance(request.getRequestURI())
                .build();

        return problem(HttpStatus.UNAUTHORIZED, body);
    }

    // -------------------------------------------------------------------------
    // 403 — Accès refusé
    // -------------------------------------------------------------------------

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApiError> handleAccessDenied(
            AccessDeniedException ex,
            HttpServletRequest request) {

        log.debug("Access denied on {}: {}", request.getRequestURI(), ex.getMessage());

        if (isAdminWithoutVerifiedMfa(request)) {
            ApiError body = ApiError.builder().type(BASE_TYPE + "mfa-required")
                    .title("MFA requis").status(HttpStatus.FORBIDDEN.value()).code("MFA_REQUIRED")
                    .detail("Une session MFA vérifiée est obligatoire pour cette opération.")
                    .instance(request.getRequestURI()).build();
            return problem(HttpStatus.FORBIDDEN, body);
        }

        ApiError body = ApiError.builder()
                .type(BASE_TYPE + "forbidden")
                .title("Accès refusé")
                .status(HttpStatus.FORBIDDEN.value())
                .code("ACCESS_DENIED")
                .detail("Vous n'avez pas les droits pour accéder à cette ressource.")
                .instance(request.getRequestURI())
                .build();

        return problem(HttpStatus.FORBIDDEN, body);
    }

    private static boolean isAdminWithoutVerifiedMfa(HttpServletRequest request) {
        if (!request.getRequestURI().startsWith("/api/v1/admin/")) {
            return false;
        }
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null) {
            return false;
        }
        boolean admin = false;
        boolean mfa = false;
        for (var authority : authentication.getAuthorities()) {
            String value = authority.getAuthority();
            if ("ROLE_ADMIN".equals(value)) admin = true;
            if ("MFA_AUTHENTICATED".equals(value)) mfa = true;
        }
        return admin && !mfa;
    }

    // -------------------------------------------------------------------------
    // 404 — Ressource introuvable
    // -------------------------------------------------------------------------

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ApiError> handleMaxUploadSize(MaxUploadSizeExceededException ex,
                                                        HttpServletRequest request) {
        ApiError body = ApiError.builder()
                .type(BASE_TYPE + "media-too-large")
                .title("Fichier trop volumineux")
                .status(HttpStatus.PAYLOAD_TOO_LARGE.value())
                .code("MEDIA_TOO_LARGE")
                .detail("Le fichier dépasse la limite maximale autorisée (5 Mo par requête).")
                .instance(request.getRequestURI())
                .build();
        return problem(HttpStatus.PAYLOAD_TOO_LARGE, body);
    }

    @ExceptionHandler({NoSuchElementException.class, NoResourceFoundException.class})
    public ResponseEntity<ApiError> handleNotFound(
            Exception ex,
            HttpServletRequest request) {

        ApiError body = ApiError.builder()
                .type(BASE_TYPE + "not-found")
                .title("Ressource introuvable")
                .status(HttpStatus.NOT_FOUND.value())
                .code("NOT_FOUND")
                .detail("La ressource demandée est introuvable.")
                .instance(request.getRequestURI())
                .build();

        return problem(HttpStatus.NOT_FOUND, body);
    }

    // -------------------------------------------------------------------------
    // 500 — Erreur interne (rien de sensible renvoyé au client)
    // -------------------------------------------------------------------------

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiError> handleGeneric(
            Exception ex,
            HttpServletRequest request) {

        // Journaliser côté serveur avec détails complets
        log.error("Unhandled exception on {} {}: {}",
                request.getMethod(), request.getRequestURI(), ex.getMessage(), ex);

        ApiError body = ApiError.builder()
                .type(BASE_TYPE + "internal")
                .title("Erreur interne")
                .status(HttpStatus.INTERNAL_SERVER_ERROR.value())
                .code("INTERNAL_ERROR")
                .detail("Une erreur interne s'est produite. Veuillez réessayer.")
                .instance(request.getRequestURI())
                .build();

        return problem(HttpStatus.INTERNAL_SERVER_ERROR, body);
    }

    // -------------------------------------------------------------------------
    // Helper
    // -------------------------------------------------------------------------

    private ResponseEntity<ApiError> problem(HttpStatus status, ApiError body) {
        return ResponseEntity
                .status(status)
                .contentType(MediaType.parseMediaType(PROBLEM_JSON))
                .body(body);
    }
}
