package bf.fasohoops.api.common.model.offer;

import java.time.LocalDateTime;
import java.util.UUID;

public record Offer(
        UUID id,
        UUID clubId,
        String title,
        String position,
        String description,
        String city,
        OfferStatus status,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public boolean isPublished() {
        return status == OfferStatus.PUBLISHED;
    }

    public boolean isDraft() {
        return status == OfferStatus.DRAFT;
    }

    public boolean isClosed() {
        return status == OfferStatus.CLOSED;
    }

    public boolean isExpired() {
        return status == OfferStatus.EXPIRED;
    }
}