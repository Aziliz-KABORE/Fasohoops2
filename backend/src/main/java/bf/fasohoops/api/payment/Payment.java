package bf.fasohoops.api.payment;

import java.time.LocalDateTime;
import java.util.UUID;

public record Payment(
        UUID id,
        UUID accountId,
        UUID subscriptionId,
        String provider,
        String transactionId,
        Integer amountFcfa,
        String status,
        String phoneNumber,
        String redirectUrl,
        String receiptNumber,
        String idempotencyKey,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public Payment {
        if (accountId == null) throw new IllegalArgumentException("accountId must not be null");
        if (provider == null || provider.trim().isEmpty()) throw new IllegalArgumentException("provider must not be empty");
        if (transactionId == null || transactionId.trim().isEmpty()) throw new IllegalArgumentException("transactionId must not be empty");
        if (amountFcfa == null || amountFcfa <= 0) throw new IllegalArgumentException("amountFcfa must be positive");
        if (status == null || status.trim().isEmpty()) throw new IllegalArgumentException("status must not be empty");
    }
}
