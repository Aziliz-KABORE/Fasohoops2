package bf.fasohoops.api.config;

import bf.fasohoops.api.common.error.ApiError;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.access.AccessDeniedHandler;

import java.io.IOException;

final class SecurityProblemResponses {

    private static final String ERROR_BASE = "https://fasohoops.bf/errors/";

    private SecurityProblemResponses() {}

    static AuthenticationEntryPoint authenticationEntryPoint(ObjectMapper objectMapper) {
        return (request, response, exception) -> write(
                objectMapper, request, response,
                HttpStatus.UNAUTHORIZED, "unauthorized", "Non authentifié",
                "UNAUTHORIZED", "Authentification requise.");
    }

    static AccessDeniedHandler accessDeniedHandler(ObjectMapper objectMapper) {
        return (request, response, exception) -> {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            boolean adminWithoutMfa = request.getRequestURI().startsWith("/api/v1/admin/")
                    && authentication != null
                    && authentication.getAuthorities().stream()
                            .anyMatch(authority -> "ROLE_ADMIN".equals(authority.getAuthority()))
                    && authentication.getAuthorities().stream()
                            .noneMatch(authority -> "MFA_AUTHENTICATED".equals(authority.getAuthority()));
            if (adminWithoutMfa) {
                write(objectMapper, request, response,
                        HttpStatus.FORBIDDEN, "mfa-required", "MFA requis",
                        "MFA_REQUIRED", "Une session MFA vérifiée est obligatoire pour cette opération.");
                return;
            }
            write(objectMapper, request, response,
                    HttpStatus.FORBIDDEN, "forbidden", "Accès refusé",
                    "ACCESS_DENIED", "Vous n'avez pas les droits pour accéder à cette ressource.");
        };
    }

    private static void write(ObjectMapper objectMapper,
                              HttpServletRequest request,
                              HttpServletResponse response,
                              HttpStatus status,
                              String type,
                              String title,
                              String code,
                              String detail) throws IOException {
        if (response.isCommitted()) {
            return;
        }

        ApiError problem = ApiError.builder()
                .type(ERROR_BASE + type)
                .title(title)
                .status(status.value())
                .code(code)
                .detail(detail)
                .instance(request.getRequestURI())
                .build();

        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        objectMapper.writeValue(response.getOutputStream(), problem);
    }
}
