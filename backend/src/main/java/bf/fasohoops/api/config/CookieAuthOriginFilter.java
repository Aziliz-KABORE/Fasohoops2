package bf.fasohoops.api.config;

import bf.fasohoops.api.common.error.ApiError;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

/** Rejects cookie-authenticated refresh/logout requests without an exact allowed Origin. */
final class CookieAuthOriginFilter extends OncePerRequestFilter {

    private static final String ERROR_TYPE = "https://fasohoops.bf/errors/origin";

    private final List<PathPatternRequestMatcher> protectedRoutes = List.of(
            PathPatternRequestMatcher.pathPattern(HttpMethod.POST, "/api/v1/auth/refresh"),
            PathPatternRequestMatcher.pathPattern(HttpMethod.POST, "/api/v1/auth/logout"));
    private final List<String> allowedOrigins;
    private final ObjectMapper objectMapper;

    CookieAuthOriginFilter(List<String> allowedOrigins, ObjectMapper objectMapper) {
        this.allowedOrigins = List.copyOf(allowedOrigins);
        this.objectMapper = objectMapper;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return this.protectedRoutes.stream().noneMatch(matcher -> matcher.matches(request));
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        String origin = request.getHeader("Origin");
        if (origin == null || !this.allowedOrigins.contains(origin)) {
            ApiError problem = ApiError.builder()
                    .type(ERROR_TYPE)
                    .title("Origine refusée")
                    .status(HttpStatus.FORBIDDEN.value())
                    .code("ORIGIN_NOT_ALLOWED")
                    .detail("Cette origine n'est pas autorisée.")
                    .instance(request.getRequestURI())
                    .build();

            response.setStatus(HttpStatus.FORBIDDEN.value());
            response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
            response.setCharacterEncoding("UTF-8");
            this.objectMapper.writeValue(response.getOutputStream(), problem);
            return;
        }

        filterChain.doFilter(request, response);
    }
}
