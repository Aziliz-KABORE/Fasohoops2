package bf.fasohoops.api.config;

import bf.fasohoops.api.common.error.ApiError;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Set;

/**
 * Blocks privileged/authenticated API calls when a JWT belongs to an ADMIN/CLUB account
 * that has not yet completed mandatory MFA enrollment/verification.
 */
final class MfaEnforcementFilter extends OncePerRequestFilter {

    private static final Set<String> ALLOWED_PREFIXES = Set.of(
            "/api/v1/auth/mfa/",
            "/api/v1/auth/me",
            "/api/v1/auth/logout",
            "/api/v1/auth/csrf",
            "/actuator/"
    );

    private final ObjectMapper objectMapper;

    MfaEnforcementFilter(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI();
        return ALLOWED_PREFIXES.stream().anyMatch(path::startsWith);
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof Jwt jwt) {
            Boolean mfaRequired = jwt.getClaim("mfa_enrollment_required");
            Boolean mfaVerified = jwt.getClaim("mfa_verified");
            if (Boolean.TRUE.equals(mfaRequired) && !Boolean.TRUE.equals(mfaVerified)) {
                ApiError problem = ApiError.builder()
                        .type("https://fasohoops.bf/errors/mfa-enrollment-required")
                        .title("MFA obligatoire")
                        .status(HttpStatus.FORBIDDEN.value())
                        .code("MFA_ENROLLMENT_REQUIRED")
                        .detail("L'activation de la double authentification (TOTP) est obligatoire pour ce rôle.")
                        .instance(request.getRequestURI())
                        .build();
                response.setStatus(HttpStatus.FORBIDDEN.value());
                response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
                response.setCharacterEncoding("UTF-8");
                objectMapper.writeValue(response.getOutputStream(), problem);
                return;
            }
        }
        filterChain.doFilter(request, response);
    }
}
