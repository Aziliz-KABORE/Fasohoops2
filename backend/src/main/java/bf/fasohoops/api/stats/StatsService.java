package bf.fasohoops.api.stats;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
public class StatsService {

    private final JdbcTemplate jdbc;

    public StatsService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public PlatformStatsDto getOverview() {
        long totalPlayers = queryCount("SELECT COUNT(*) FROM accounts WHERE role = 'PLAYER'");
        long visiblePlayers = queryCount("""
                SELECT COUNT(*)
                  FROM player_profiles p
                  JOIN accounts a ON a.id = p.account_id
                 WHERE a.role = 'PLAYER'
                   AND a.email_verified = TRUE
                   AND p.visibility_requested = TRUE
                   AND p.moderation_status IN ('PUBLISHED', 'REINSTATED')
                   AND p.is_minor = FALSE
                """);
        long approvedClubs = queryCount("SELECT COUNT(*) FROM accounts WHERE role = 'CLUB' AND validation_status = 'APPROVED'");
        long approvedCoaches = queryCount("SELECT COUNT(*) FROM accounts WHERE role = 'COACH' AND validation_status = 'APPROVED'");
        long approvedAgents = queryCount("SELECT COUNT(*) FROM accounts WHERE role = 'AGENT' AND validation_status = 'APPROVED'");
        long activeOffers = queryCount("SELECT COUNT(*) FROM club_offers");
        long upcomingEvents = queryCount("SELECT COUNT(*) FROM events WHERE is_public = TRUE AND end_at >= NOW()");
        long activeConsents = queryCount("SELECT COUNT(*) FROM guardian_consents WHERE status = 'GRANTED' AND revoked_at IS NULL");
        long activeCitiesCount = queryCount("SELECT COUNT(DISTINCT NULLIF(TRIM(city), '')) FROM accounts");
        long totalRegistrations = queryCount("SELECT COUNT(*) FROM event_registrations");

        List<PlatformStatsDto.CityTalentStat> byCity = jdbc.query("""
                SELECT TRIM(city) AS city_name,
                       COUNT(*) FILTER (WHERE role = 'PLAYER') AS players_count,
                       COUNT(*) FILTER (WHERE role = 'CLUB' AND validation_status = 'APPROVED') AS clubs_count
                  FROM accounts
                 WHERE NULLIF(TRIM(city), '') IS NOT NULL
                 GROUP BY TRIM(city)
                 ORDER BY players_count DESC, clubs_count DESC, city_name ASC
                 LIMIT 8
                """, (rs, rowNum) -> {
            long players = rs.getLong("players_count");
            long clubs = rs.getLong("clubs_count");
            int sharePct = totalPlayers > 0 ? (int) Math.min(100, Math.round((players * 100.0) / totalPlayers)) : 0;
            return new PlatformStatsDto.CityTalentStat(
                    rs.getString("city_name"),
                    players,
                    clubs,
                    sharePct
            );
        });

        List<PlatformStatsDto.CategoryCount> byPosition = jdbc.query("""
                SELECT position AS item_key, COUNT(*) AS item_count
                  FROM player_profiles
                 WHERE position IS NOT NULL
                 GROUP BY position
                 ORDER BY item_count DESC, position ASC
                """, (rs, rowNum) -> new PlatformStatsDto.CategoryCount(
                rs.getString("item_key"),
                rs.getLong("item_count")));

        List<PlatformStatsDto.CategoryCount> byLevel = jdbc.query("""
                SELECT level AS item_key, COUNT(*) AS item_count
                  FROM player_profiles
                 WHERE level IS NOT NULL
                 GROUP BY level
                 ORDER BY item_count DESC, level ASC
                """, (rs, rowNum) -> new PlatformStatsDto.CategoryCount(
                rs.getString("item_key"),
                rs.getLong("item_count")));

        List<PlatformStatsDto.ClubActivityStat> topActiveClubs = jdbc.query("""
                SELECT a.id,
                       COALESCE(NULLIF(TRIM(cp.club_name), ''), a.full_name) AS club_name,
                       a.city,
                       (SELECT COUNT(*) FROM club_offers co WHERE co.club_account_id = a.id) AS offers_count,
                       (SELECT COUNT(*) FROM events e WHERE e.club_account_id = a.id AND e.is_public = TRUE) AS events_count,
                       (SELECT COUNT(*) FROM offer_applications oa
                          JOIN club_offers co2 ON co2.id = oa.offer_id
                         WHERE co2.club_account_id = a.id) AS apps_count
                  FROM accounts a
                  LEFT JOIN club_profiles cp ON cp.account_id = a.id
                 WHERE a.role = 'CLUB' AND a.validation_status = 'APPROVED'
                 ORDER BY offers_count DESC, events_count DESC, club_name ASC
                 LIMIT 8
                """, (rs, rowNum) -> new PlatformStatsDto.ClubActivityStat(
                rs.getString("id"),
                rs.getString("club_name"),
                rs.getString("city"),
                rs.getLong("offers_count"),
                rs.getLong("events_count"),
                rs.getLong("apps_count")));

        return new PlatformStatsDto(
                totalPlayers,
                visiblePlayers,
                approvedClubs,
                approvedCoaches,
                approvedAgents,
                activeOffers,
                upcomingEvents,
                activeConsents,
                activeCitiesCount,
                totalRegistrations,
                byCity,
                byPosition,
                byLevel,
                topActiveClubs,
                Instant.now()
        );
    }

    private long queryCount(String sql) {
        Long value = jdbc.queryForObject(sql, Long.class);
        return value == null ? 0L : value;
    }
}
