package bf.fasohoops.api.club;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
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
        LocalDate updatedAt
) {
    public ClubOffer {
        if (clubAccountId == null) throw new IllegalArgumentException("clubAccountId must not be null");
        if (title == null || title.trim().isEmpty()) throw new IllegalArgumentException("title must not be empty");
        if (position == null || position.trim().isEmpty()) throw new IllegalArgumentException("position must not be empty");
        if (level == null || level.trim().isEmpty()) throw new IllegalArgumentException("level must not be empty");
        if (description == null || description.trim().isEmpty()) throw new IllegalArgumentException("description must not be empty");
    }
}
