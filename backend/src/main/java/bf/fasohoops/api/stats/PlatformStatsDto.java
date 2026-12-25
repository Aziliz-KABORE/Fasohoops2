package bf.fasohoops.api.stats;

import java.time.Instant;
import java.util.List;

public record PlatformStatsDto(
        long totalPlayers,
        long visiblePlayers,
        long approvedClubs,
        long approvedCoaches,
        long approvedAgents,
        long activeOffers,
        long upcomingEvents,
        long activeConsents,
        long activeCitiesCount,
        long totalRegistrations,
        List<CityTalentStat> byCity,
        List<CategoryCount> byPosition,
        List<CategoryCount> byLevel,
        List<ClubActivityStat> topActiveClubs,
        Instant generatedAt
) {
    public record CityTalentStat(
            String city,
            long players,
            long clubs,
            int sharePct
    ) {}

    public record CategoryCount(
            String key,
            long count
    ) {}

    public record ClubActivityStat(
            String clubId,
            String clubName,
            String city,
            long activeOffers,
            long eventsCount,
            long applicationsReceived
    ) {}
}
