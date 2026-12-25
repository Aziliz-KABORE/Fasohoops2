package bf.fasohoops.api.common.model;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.UUID;

public record TutorRelationship(
        UUID id,
        UUID playerAccountId,
        UUID tutorAccountId,
        String token,
        Instant expiresAt,
        boolean consentGiven,
        LocalDateTime consentDate,
        LocalDateTime createdAt,
        LocalDateTime withdrawalDate
) {
    public boolean isAccepted() {
        return consentGiven && consentDate != null;
    }

    public boolean isExpired() {
        return Instant.now().isAfter(expiresAt);
    }

    public String getTutorToken() {
        return token;
    }
}