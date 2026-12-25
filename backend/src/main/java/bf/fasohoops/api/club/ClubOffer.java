package bf.fasohoops.api.club;

import java.time.LocalDate;
import java.util.UUID;

public record ClubOffer(
        UUID id,
        UUID clubAccountId,
        String title,
        String position,
        String level,
        String description,
        LocalDate createdAt,
        LocalDate updatedAt,
        String clubName,
        String city,
        long applicantsCount
) {
    public ClubOffer(
            UUID id,
            UUID clubAccountId,
            String title,
            String position,
            String level,
            String description,
            LocalDate createdAt,
            LocalDate updatedAt) {
        this(id, clubAccountId, title, position, level, description, createdAt, updatedAt, null, null, 0L);
    }

    public ClubOffer {
        if (clubAccountId == null) throw new IllegalArgumentException("clubAccountId must not be null");
        if (title == null || title.trim().isEmpty()) throw new IllegalArgumentException("title must not be empty");
        if (position == null || position.trim().isEmpty()) throw new IllegalArgumentException("position must not be empty");
        if (level == null || level.trim().isEmpty()) throw new IllegalArgumentException("level must not be empty");
        if (description == null || description.trim().isEmpty()) throw new IllegalArgumentException("description must not be empty");
    }
}
