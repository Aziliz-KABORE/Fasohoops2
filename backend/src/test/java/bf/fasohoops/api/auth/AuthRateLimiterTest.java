package bf.fasohoops.api.auth;

import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.*;

class AuthRateLimiterTest {

    @Test
    void enforcesQuotaPerActionAndResetsAfterWindowExpires() {
        AtomicReference<Instant> now = new AtomicReference<>(Instant.parse("2026-12-18T10:00:00Z"));
        Clock mutableClock = new Clock() {
            @Override public ZoneOffset getZone() { return ZoneOffset.UTC; }
            @Override public Clock withZone(java.time.ZoneId zone) { return this; }
            @Override public Instant instant() { return now.get(); }
        };

        var limiter = new AuthRateLimiter(mutableClock, Duration.ofSeconds(60), 2, 3, 5, 2, 3, 3);

        // Under & at threshold for LOGIN (3)
        limiter.checkOrThrow(AuthRateLimiter.Action.LOGIN, "198.51.100.1");
        limiter.checkOrThrow(AuthRateLimiter.Action.LOGIN, "198.51.100.1");
        limiter.checkOrThrow(AuthRateLimiter.Action.LOGIN, "198.51.100.1");

        var ex = assertThrows(AuthRateLimiter.RateLimitExceededException.class,
                () -> limiter.checkOrThrow(AuthRateLimiter.Action.LOGIN, "198.51.100.1"));
        assertTrue(ex.retryAfterSeconds() >= 1);

        // Separate bucket for REGISTER still works
        assertDoesNotThrow(() -> limiter.checkOrThrow(AuthRateLimiter.Action.REGISTER, "198.51.100.1"));

        // After window expires, LOGIN is allowed again
        now.set(now.get().plusSeconds(61));
        assertDoesNotThrow(() -> limiter.checkOrThrow(AuthRateLimiter.Action.LOGIN, "198.51.100.1"));
    }
}
