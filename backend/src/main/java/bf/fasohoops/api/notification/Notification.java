package bf.fasohoops.api.notification;

import java.time.LocalDateTime;
import java.util.UUID;

public record Notification(
        UUID id,
        UUID accountId,
        String title,
        String message,
        String type,
        Boolean isRead,
        String link,
        LocalDateTime createdAt,
        LocalDateTime readAt
) {
    public Notification {
        if (accountId == null) throw new IllegalArgumentException("accountId must not be null");
        if (title == null || title.trim().isEmpty()) throw new IllegalArgumentException("title must not be empty");
        if (message == null || message.trim().isEmpty()) throw new IllegalArgumentException("message must not be empty");
        if (type == null || type.trim().isEmpty()) throw new IllegalArgumentException("type must not be empty");
    }
}
