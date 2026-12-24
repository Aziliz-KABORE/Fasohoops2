package bf.fasohoops.api.subscription;

import java.time.LocalDateTime;
import java.util.UUID;

public record Subscription(
        UUID id,
        UUID accountId,
        String planId,
        String status,
        LocalDateTime startedAt,
        LocalDateTime expiresAt,
        Boolean autoRenew,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public Subscription {
        if (accountId == null) throw new IllegalArgumentException("accountId must not be null");
        if (planId == null || planId.trim().isEmpty()) throw new IllegalArgumentException("planId must not be empty");
        if (status == null || status.trim().isEmpty()) throw new IllegalArgumentException("status must not be empty");
        if (startedAt == null) throw new IllegalArgumentException("startedAt must not be null");
        if (expiresAt == null) throw new IllegalArgumentException("expiresAt must not be null");
    }
}
