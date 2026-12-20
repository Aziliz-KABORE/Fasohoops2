package bf.fasohoops.api.config;

import bf.fasohoops.api.common.error.ApiError;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Duration;
import java.util.Arrays;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;

/** Per-instance fixed-window limits for the public authentication endpoints. */
final class AuthRateLimitFilter extends OncePerRequestFilter {
    private static final Duration WINDOW = Duration.ofMinutes(15);
    private static final String PROBLEM_TYPE = "https://fasohoops.bf/errors/rate-limit";

    private final ObjectMapper objectMapper;
    private final List<String> trustedProxies;
    private final ConcurrentHashMap<String, WindowCounter> counters = new ConcurrentHashMap<>();

    AuthRateLimitFilter(ObjectMapper objectMapper, List<String> trustedProxies) {
        this.objectMapper = objectMapper;
        this.trustedProxies = List.copyOf(trustedProxies);
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !HttpMethod.POST.matches(request.getMethod()) || policy(request.getRequestURI()) == null;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        Policy policy = policy(request.getRequestURI());
        long now = System.currentTimeMillis();
        long windowStart = now - now % WINDOW.toMillis();
        String key = policy.route() + ':' + resolveClientAddress(request) + ':' + windowStart;
        WindowCounter counter = counters.compute(key, (ignored, current) ->
                current == null ? new WindowCounter(1) : current.increment());

        if (counters.size() > 10_000) {
            counters.entrySet().removeIf(entry -> entry.getValue().windowStart() < windowStart - WINDOW.toMillis());
        }
        if (counter.count() > policy.limit()) {
            long retryAfter = Math.max(1, (windowStart + WINDOW.toMillis() - now + 999) / 1000);
            ApiError problem = ApiError.builder().type(PROBLEM_TYPE).title("Trop de requêtes")
                    .status(429).code("RATE_LIMITED")
                    .detail("Trop de tentatives. Réessayez plus tard.")
                    .instance(request.getRequestURI()).build();
            response.setStatus(429);
            response.setHeader("Retry-After", Long.toString(retryAfter));
            response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
            response.setCharacterEncoding("UTF-8");
            objectMapper.writeValue(response.getOutputStream(), problem);
            return;
        }
        filterChain.doFilter(request, response);
    }

    private String resolveClientAddress(HttpServletRequest request) {
        String remoteAddress = request.getRemoteAddr();
        if (!trustedProxies.contains(remoteAddress)) return remoteAddress;

        String forwardedFor = request.getHeader("X-Forwarded-For");
        if (forwardedFor == null || forwardedFor.isBlank()) return remoteAddress;
        String[] chain = Arrays.stream(forwardedFor.split(","))
                .map(String::trim).filter(value -> !value.isEmpty()).toArray(String[]::new);
        String current = remoteAddress;
        for (int index = chain.length - 1; index >= 0 && trustedProxies.contains(current); index--) {
            current = chain[index];
        }
        return current;
    }

    private Policy policy(String path) {
        return switch (path) {
            case "/api/v1/auth/login" -> new Policy("login", 10);
            case "/api/v1/auth/register" -> new Policy("register", 5);
            case "/api/v1/auth/refresh" -> new Policy("refresh", 30);
            default -> null;
        };
    }

    private record Policy(String route, int limit) {}

    private record WindowCounter(long count, long windowStart) {
        WindowCounter(long count) { this(count, System.currentTimeMillis() - System.currentTimeMillis() % WINDOW.toMillis()); }
        WindowCounter increment() { return new WindowCounter(count + 1, windowStart); }
    }
}
