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
import bf.fasohoops.api.auth.AuthService;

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

    // -------------------------------------------------------------------------
    // 404 — Ressource introuvable
    // -------------------------------------------------------------------------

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
