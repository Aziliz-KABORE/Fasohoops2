package bf.fasohoops.api.event;

import java.time.LocalDateTime;
import java.util.UUID;

public record Event(
        UUID id,
        UUID clubAccountId,
        String title,
        String description,
        String eventType,
        LocalDateTime startAt,
        LocalDateTime endAt,
        String location,
        String city,
        Boolean isPublic,
        Integer maxParticipants,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        String organizerName,
        long registeredCount
) {
    public Event(
            UUID id,
            UUID clubAccountId,
            String title,
            String description,
            String eventType,
            LocalDateTime startAt,
            LocalDateTime endAt,
            String location,
            String city,
            Boolean isPublic,
            Integer maxParticipants,
            LocalDateTime createdAt,
            LocalDateTime updatedAt) {
        this(id, clubAccountId, title, description, eventType, startAt, endAt, location, city,
                isPublic, maxParticipants, createdAt, updatedAt, null, 0L);
    }
    public Event {
        if (clubAccountId == null) throw new IllegalArgumentException("clubAccountId must not be null");
        if (title == null || title.trim().isEmpty()) throw new IllegalArgumentException("title must not be empty");
        if (description == null || description.trim().isEmpty()) throw new IllegalArgumentException("description must not be empty");
        if (eventType == null || eventType.trim().isEmpty()) throw new IllegalArgumentException("eventType must not be empty");
        if (startAt == null) throw new IllegalArgumentException("startAt must not be null");
        if (endAt == null) throw new IllegalArgumentException("endAt must not be null");
        if (location == null || location.trim().isEmpty()) throw new IllegalArgumentException("location must not be empty");
        if (city == null || city.trim().isEmpty()) throw new IllegalArgumentException("city must not be empty");
    }
}
