package bf.fasohoops.api.event;

import bf.fasohoops.api.auth.AuthService;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class EventService {

    private static final String EVENT_NOT_FOUND = "EVENT_NOT_FOUND";
    private static final String CLUB_NOT_APPROVED = "CLUB_NOT_APPROVED";
    private static final String EVENT_FORBIDDEN = "EVENT_FORBIDDEN";

    private final JdbcTemplate jdbc;

    public EventService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    private static final String EVENT_SELECT = """
            SELECT e.id, e.club_account_id, e.title, e.description, e.event_type, e.start_at, e.end_at,
                   e.location, e.city, e.is_public, e.max_participants, e.created_at, e.updated_at,
                   COALESCE(NULLIF(TRIM(cp.club_name), ''), a.full_name) AS organizer_name,
                   (SELECT COUNT(*) FROM event_registrations er WHERE er.event_id = e.id) AS registered_count
              FROM events e
              LEFT JOIN accounts a ON a.id = e.club_account_id
              LEFT JOIN club_profiles cp ON cp.account_id = e.club_account_id
            """;

    private Event mapEvent(java.sql.ResultSet rs) throws java.sql.SQLException {
        return new Event(
                UUID.fromString(rs.getString("id")),
                UUID.fromString(rs.getString("club_account_id")),
                rs.getString("title"),
                rs.getString("description"),
                rs.getString("event_type"),
                rs.getObject("start_at", LocalDateTime.class),
                rs.getObject("end_at", LocalDateTime.class),
                rs.getString("location"),
                rs.getString("city"),
                rs.getBoolean("is_public"),
                rs.getObject("max_participants", Integer.class),
                rs.getObject("created_at", LocalDateTime.class),
                rs.getObject("updated_at", LocalDateTime.class),
                rs.getString("organizer_name"),
                rs.getLong("registered_count")
        );
    }

    @Transactional
    public Event createEvent(UUID clubAccountId, String title, String description, String eventType,
                             LocalDateTime startAt, LocalDateTime endAt, String location, String city,
                             Boolean isPublic, Integer maxParticipants) {
        Integer clubCount = jdbc.queryForObject(
                "SELECT COUNT(*) FROM accounts WHERE id = ? AND role = 'CLUB' AND validation_status = 'APPROVED'",
                Integer.class, clubAccountId);
        if (clubCount == null || clubCount == 0) {
            throw new AuthService.AuthFailure(403, CLUB_NOT_APPROVED,
                    "Le club doit être homologué FEBBA (statut APPROVED) pour publier des événements.");
        }

        if (startAt != null && endAt != null && startAt.isAfter(endAt)) {
            throw new AuthService.AuthFailure(400, "INVALID_DATES",
                    "La date de début doit être antérieure à la date de fin.");
        }

        boolean publicFlag = isPublic == null || isPublic;
        UUID eventId = UUID.randomUUID();
        jdbc.update(
                "INSERT INTO events(id, club_account_id, title, description, event_type, start_at, end_at, location, city, is_public, max_participants, created_at, updated_at) " +
                        "VALUES (?,?,?,?,?,?,?,?,?,?,?,NOW(),NOW())",
                eventId, clubAccountId, title, description, eventType, startAt, endAt, location, city, publicFlag, maxParticipants);

        return new Event(
                eventId, clubAccountId, title, description, eventType,
                startAt, endAt, location, city, publicFlag, maxParticipants,
                LocalDateTime.now(), LocalDateTime.now()
        );
    }

    public List<Event> getEventsByClub(UUID clubAccountId) {
        return jdbc.query(
                EVENT_SELECT + " WHERE e.club_account_id = ? ORDER BY e.start_at DESC",
                (rs, rowNum) -> mapEvent(rs),
                clubAccountId
        );
    }

    public List<Event> searchEvents(String eventType, String city, Boolean isPublic) {
        StringBuilder sql = new StringBuilder(EVENT_SELECT + " WHERE 1=1 ");
        java.util.List<Object> paramList = new java.util.ArrayList<>();
        if (eventType != null && !eventType.isBlank()) {
            sql.append("AND e.event_type = ? ");
            paramList.add(eventType);
        }
        if (city != null && !city.isBlank()) {
            sql.append("AND LOWER(e.city) = LOWER(?) ");
            paramList.add(city.trim());
        }
        if (isPublic != null) {
            sql.append("AND e.is_public = ? ");
            paramList.add(isPublic);
        }
        sql.append("AND e.end_at >= NOW() ORDER BY e.start_at ASC");
        return jdbc.query(sql.toString(),
                (rs, rowNum) -> mapEvent(rs),
                paramList.toArray()
        );
    }

    public Event getEventById(UUID eventId) {
        return jdbc.query(
                        EVENT_SELECT + " WHERE e.id = ?",
                        (rs, rowNum) -> mapEvent(rs),
                        eventId
                )
                .stream()
                .findFirst()
                .orElseThrow(() -> new AuthService.AuthFailure(404, EVENT_NOT_FOUND, "Événement introuvable."));
    }

    @Transactional
    public Event updateEvent(UUID eventId, UUID actorAccountId, String title, String description, String eventType,
                             LocalDateTime startAt, LocalDateTime endAt, String location, String city,
                             Boolean isPublic, Integer maxParticipants) {
        Event existing = getEventById(eventId);
        if (!existing.clubAccountId().equals(actorAccountId)) {
            throw new AuthService.AuthFailure(403, EVENT_FORBIDDEN, "Vous ne pouvez modifier que les événements de votre club.");
        }

        boolean hasChanges = false;
        if (title != null && !title.isBlank()) {
            jdbc.update("UPDATE events SET title = ?, updated_at = NOW() WHERE id = ?", title, eventId);
            hasChanges = true;
        }
        if (description != null && !description.isBlank()) {
            jdbc.update("UPDATE events SET description = ?, updated_at = NOW() WHERE id = ?", description, eventId);
            hasChanges = true;
        }
        if (eventType != null && !eventType.isBlank()) {
            jdbc.update("UPDATE events SET event_type = ?, updated_at = NOW() WHERE id = ?", eventType, eventId);
            hasChanges = true;
        }
        if (startAt != null) {
            jdbc.update("UPDATE events SET start_at = ?, updated_at = NOW() WHERE id = ?", startAt, eventId);
            hasChanges = true;
        }
        if (endAt != null) {
            jdbc.update("UPDATE events SET end_at = ?, updated_at = NOW() WHERE id = ?", endAt, eventId);
            hasChanges = true;
        }
        if (location != null && !location.isBlank()) {
            jdbc.update("UPDATE events SET location = ?, updated_at = NOW() WHERE id = ?", location, eventId);
            hasChanges = true;
        }
        if (city != null && !city.isBlank()) {
            jdbc.update("UPDATE events SET city = ?, updated_at = NOW() WHERE id = ?", city, eventId);
            hasChanges = true;
        }
        if (isPublic != null) {
            jdbc.update("UPDATE events SET is_public = ?, updated_at = NOW() WHERE id = ?", isPublic, eventId);
            hasChanges = true;
        }
        if (maxParticipants != null) {
            jdbc.update("UPDATE events SET max_participants = ?, updated_at = NOW() WHERE id = ?", maxParticipants, eventId);
            hasChanges = true;
        }
        if (!hasChanges) {
            throw new AuthService.AuthFailure(400, "NO_CHANGES", "Aucune modification apportée.");
        }

        return getEventById(eventId);
    }

    @Transactional
    public void deleteEvent(UUID eventId, UUID actorAccountId) {
        Event existing = getEventById(eventId);
        if (!existing.clubAccountId().equals(actorAccountId)) {
            throw new AuthService.AuthFailure(403, EVENT_FORBIDDEN, "Vous ne pouvez supprimer que les événements de votre club.");
        }
        jdbc.update("DELETE FROM events WHERE id = ?", eventId);
    }
}
