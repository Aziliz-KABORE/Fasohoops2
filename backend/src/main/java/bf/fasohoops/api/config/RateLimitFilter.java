package bf.fasohoops.api.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private static final int DEFAULT_LIMIT = 60;
    private static final long DEFAULT_WINDOW_SECONDS = 900; // 15 minutes

    private final ConcurrentHashMap<String, Instant> lastRequestMap = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        String path = request.getRequestURI();
        String ip = request.getRemoteAddr();
        String cacheKey = "rl:" + ip + ":" + path;

        // Vérifier le dernier timestamp pour cette clé
        Instant lastRequest = lastRequestMap.get(cacheKey);

        if (lastRequest != null) {
            // Vérifier si on est dans la fenêtre de 15 minutes
            if (Instant.now().isBefore(lastRequest.plusSeconds(DEFAULT_WINDOW_SECONDS))) {
                // Dans la fenêtre - taux limité
                response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
                response.setHeader("X-RateLimit-Limit", String.valueOf(DEFAULT_LIMIT));
                response.setHeader("X-RateLimit-Remaining", "0");
                response.setHeader("Retry-After", String.valueOf(DEFAULT_WINDOW_SECONDS));
                response.setContentType("application/json");
                try {
                    response.getWriter().write("{\"error\":\"Rate limit exceeded\",\"retry-after\":" + DEFAULT_WINDOW_SECONDS + "}");
                } catch (Exception e) {
                    // ignore
                }
                return;
            }
        }

        // Mise à jour du dernier timestamp
        lastRequestMap.put(cacheKey, Instant.now());

        // Headers de succès
        response.setHeader("X-RateLimit-Limit", String.valueOf(DEFAULT_LIMIT));
        response.setHeader("X-RateLimit-Remaining", "1");
        long resetEpoch = Instant.now().plus(DEFAULT_WINDOW_SECONDS, ChronoUnit.MINUTES).getEpochSecond();
        response.setHeader("X-RateLimit-Reset", Long.toString(resetEpoch));

        filterChain.doFilter(request, response);
    }
}