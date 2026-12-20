package bf.fasohoops.api.auth;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * In-memory fixed-window rate limiter with separate quotas per auth action.
 * Suitable for the single-instance MVP; bounded cleanup prevents unbounded memory growth.
 */
@Component
public class AuthRateLimiter {

    public enum Action {
        REGISTER,
        LOGIN,
        REFRESH,
        PASSWORD_RESET,
        EMAIL_VERIFY,
        MFA_VERIFY,
        CONSENT_ACCEPT
    }

    private record WindowCounter(Instant windowStart, int count) {}

    private final ConcurrentHashMap<String, WindowCounter> counters = new ConcurrentHashMap<>();
    private final Map<Action, Integer> maxRequests;
    private final Duration windowDuration;
    private final Clock clock;

    @Autowired
    public AuthRateLimiter(
            @Value("${app.security.rate-limit.window:PT1M}") Duration windowDuration,
            @Value("${app.security.rate-limit.register-max:5}") int registerMax,
            @Value("${app.security.rate-limit.login-max:10}") int loginMax,
            @Value("${app.security.rate-limit.refresh-max:30}") int refreshMax,
            @Value("${app.security.rate-limit.password-reset-max:5}") int passwordResetMax,
            @Value("${app.security.rate-limit.email-verify-max:10}") int emailVerifyMax,
            @Value("${app.security.rate-limit.mfa-verify-max:10}") int mfaVerifyMax) {
        this(Clock.systemUTC(), windowDuration, registerMax, loginMax, refreshMax, passwordResetMax, emailVerifyMax, mfaVerifyMax);
    }

    AuthRateLimiter(Clock clock, Duration windowDuration,
                    int registerMax, int loginMax, int refreshMax,
                    int passwordResetMax, int emailVerifyMax, int mfaVerifyMax) {
        this.clock = clock;
        this.windowDuration = windowDuration;
        this.maxRequests = Map.of(
                Action.REGISTER, registerMax,
                Action.LOGIN, loginMax,
                Action.REFRESH, refreshMax,
                Action.PASSWORD_RESET, passwordResetMax,
                Action.EMAIL_VERIFY, emailVerifyMax,
                Action.MFA_VERIFY, mfaVerifyMax,
                Action.CONSENT_ACCEPT, 10
        );
    }

    public void checkOrThrow(Action action, String clientIp) {
        Instant now = clock.instant();
        if (counters.size() > 10_000) {
            counters.entrySet().removeIf(e -> e.getValue().windowStart().plus(windowDuration).isBefore(now));
        }
        String key = action.name() + ":" + (clientIp == null ? "unknown" : clientIp);
        int limit = maxRequests.getOrDefault(action, 10);

        WindowCounter updated = counters.compute(key, (k, current) -> {
            if (current == null || !current.windowStart().plus(windowDuration).isAfter(now)) {
                return new WindowCounter(now, 1);
            }
            return new WindowCounter(current.windowStart(), current.count() + 1);
        });

        if (updated.count() > limit) {
            long retryAfter = Math.max(1L, Duration.between(now, updated.windowStart().plus(windowDuration)).toSeconds() + 1);
            throw new RateLimitExceededException(retryAfter);
        }
    }

    public void reset() {
        counters.clear();
    }

    public static class RateLimitExceededException extends RuntimeException {
        private final long retryAfterSeconds;

        public RateLimitExceededException(long retryAfterSeconds) {
            super("Trop de tentatives. Veuillez réessayer dans quelques instants.");
            this.retryAfterSeconds = retryAfterSeconds;
        }

        public long retryAfterSeconds() {
            return retryAfterSeconds;
        }
    }
}
